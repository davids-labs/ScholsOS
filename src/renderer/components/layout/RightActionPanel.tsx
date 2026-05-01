import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Dice5,
  ExternalLink,
  FileText,
  Link2,
  ListChecks,
  NotebookText,
  Pause,
  Play,
  Plus,
  Search,
  Square,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react'
import { api, useAsyncData } from '../../api'
import { readClipboardImageDataUrl } from '../../clipboardImage'
import {
  readWorkTraySettings,
  writeWorkTraySettings,
  WORK_TRAY_SETTINGS_EVENT,
  type WorkTraySettings,
  type WorkTrayWidgetId
} from '../../workTraySettings'
import type { ActiveWork, ErrorType, PaperTree, PlanBlock, ReattemptItem, VaultMaterial, VaultTopic } from '@shared/types'

const ERROR_SHORTCUTS: Record<string, ErrorType> = {
  c: 'concept_gap',
  s: 'setup_failure',
  a: 'algebra_slip',
  m: 'formula_recall_failure',
  t: 'time_overrun',
  r: 'misread_prompt',
  u: 'units_dimensions',
  b: 'blank_panic',
  f: 'fbd_error',
  d: 'diagram_error'
}

const CHECKLIST_DONE_KEY = 'schols.workTrayChecklistDone'

export function RightActionPanel({
  collapsed,
  onToggle
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const settings = useWorkTraySettings()
  const routeQuestionId = questionIdFromPath(location.pathname)
  const active = useAsyncData(() => api.activeWork.get(), [])
  const routeQuestion = useAsyncData(
    () => routeQuestionId ? api.vault.questionDetail(routeQuestionId) : Promise.resolve(null),
    [routeQuestionId]
  )
  const plan = useAsyncData(() => api.plan.listBlocks(todayRange()), [])
  const reattempts = useAsyncData(() => api.reattempts.list(), [])
  const materials = useAsyncData(() => api.entities.list<VaultMaterial>('materials', {}), [])
  const tree = useAsyncData(() => api.vault.paperTree({}), [])
  const topics = useAsyncData(() => api.vault.topics(), [])
  const [nowMs, setNowMs] = React.useState(Date.now())
  const activeWork = active.data as ActiveWork | null
  const session = activeWork?.session ?? null
  const question = activeWork?.question ?? routeQuestion.data?.question ?? null
  const elapsedSeconds = React.useMemo(() => {
    const base = session?.elapsed_seconds ?? 0
    if (!session?.started_at) return base
    if (session.status === 'paused') return base
    return base + Math.max(0, Math.floor((nowMs - new Date(session.started_at).getTime()) / 1000))
  }, [nowMs, session?.elapsed_seconds, session?.started_at, session?.status])
  const blocks = (plan.data as PlanBlock[] | null) ?? []
  const currentBlock = blocks.find((block) => isNow(block, nowMs))
  const feed = (reattempts.data as ReattemptItem[] | null) ?? []
  const recentMaterials = ((materials.data as VaultMaterial[] | null) ?? [])
    .sort((a, b) => String(b.updated_at ?? b.created_at).localeCompare(String(a.updated_at ?? a.created_at)))
  const paperTree = tree.data as PaperTree | null
  const topicRows = (topics.data as VaultTopic[] | null) ?? []
  const accent = subjectAccent(question?.subject_id)

  React.useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  React.useEffect(() => {
    const reload = () => {
      active.reload().catch(() => undefined)
      routeQuestion.reload().catch(() => undefined)
      plan.reload().catch(() => undefined)
      reattempts.reload().catch(() => undefined)
      materials.reload().catch(() => undefined)
      tree.reload().catch(() => undefined)
      topics.reload().catch(() => undefined)
    }
    window.addEventListener('schols-active-work-changed', reload)
    return () => window.removeEventListener('schols-active-work-changed', reload)
  }, [active, materials, plan, reattempts, routeQuestion, topics, tree])

  if (collapsed) {
    return (
      <aside className="action-panel action-panel-collapsed">
        <button className="icon-button mt-3" onClick={onToggle} aria-label="Expand action panel">
          <ChevronLeft size={15} />
        </button>
        <CompactPill title="Now" value={session ? formatSeconds(elapsedSeconds) : '--'} />
        <CompactPill title="Plan" value={String(blocks.length)} />
        <CompactPill title="Queue" value={String(feed.length)} />
      </aside>
    )
  }

  const context = {
    active,
    blocks,
    currentBlock,
    elapsedSeconds,
    feed,
    materials: recentMaterials,
    navigate,
    nowMs,
    paperTree,
    plan,
    question,
    reattempts,
    session,
    settings,
    topics: topicRows
  }

  return (
    <aside
      className={settings.dense ? 'action-panel action-panel-dense' : 'action-panel'}
      style={session ? { borderLeftColor: accent, boxShadow: `inset 1px 0 0 ${accent}` } : undefined}
    >
      <div className="flex h-14 items-center justify-between border-b border-ghost-800 px-4">
        <div className="chrome-label">Work Tray</div>
        <button className="icon-button" onClick={onToggle} aria-label="Collapse action panel">
          <ChevronRight size={15} />
        </button>
      </div>

      <div className={settings.dense ? 'space-y-3 overflow-auto p-3' : 'space-y-5 overflow-auto p-4'}>
        {settings.widgets.filter((widget) => widget.enabled).map((widget) => (
          <TrayWidget key={widget.id} id={widget.id} context={context} />
        ))}
      </div>
    </aside>
  )
}

function TrayWidget({
  id,
  context
}: {
  id: WorkTrayWidgetId
  context: TrayContext
}) {
  if (id === 'now') return <NowWidget context={context} />
  if (id === 'mission') return <MissionWidget context={context} />
  if (id === 'quickTally') return <QuickTallyWidget context={context} />
  if (id === 'checklist') return <ChecklistWidget settings={context.settings} />
  if (id === 'notes') return <NotesWidget settings={context.settings} />
  if (id === 'quickLinks') return <QuickLinksWidget settings={context.settings} />
  if (id === 'recentFiles') return <RecentFilesWidget materials={context.materials} />
  if (id === 'command') return <CommandWidget context={context} />
  if (id === 'countdowns') return <CountdownWidget settings={context.settings} nowMs={context.nowMs} />
  if (id === 'randomizer') return <RandomizerWidget context={context} />
  if (id === 'feed') return <FeedWidget feed={context.feed} />
  return null
}

type TrayContext = {
  active: AsyncData<ActiveWork>
  blocks: PlanBlock[]
  currentBlock?: PlanBlock
  elapsedSeconds: number
  feed: ReattemptItem[]
  materials: VaultMaterial[]
  navigate: ReturnType<typeof useNavigate>
  nowMs: number
  paperTree: PaperTree | null
  plan: AsyncData<PlanBlock[]>
  question?: ActiveWork['question']
  reattempts: AsyncData<ReattemptItem[]>
  session?: ActiveWork['session']
  settings: WorkTraySettings
  topics: VaultTopic[]
}

type AsyncData<T> = {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

function NowWidget({ context }: { context: TrayContext }) {
  const { active, elapsedSeconds, nowMs, question, session } = context
  return (
    <TraySection label="Now Playing">
      <div className="text-[12px] text-ghost-500">
        {question ? breadcrumb(question) : session?.title || 'Idle'}
      </div>
      <div className="monospace-clock mt-3 text-[46px] leading-none">
        {session ? formatSeconds(elapsedSeconds) : clockTime(nowMs)}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {session?.status === 'paused' ? (
          <button className="button-primary" onClick={() => api.activeWork.resume().then(active.reload)}>
            <Play size={14} />
            Resume <kbd>S</kbd>
          </button>
        ) : session ? (
          <button className="button" onClick={() => api.activeWork.pause().then(active.reload)}>
            <Pause size={14} />
            Pause <kbd>S</kbd>
          </button>
        ) : null}
        {session ? (
          <>
            <button
              className="button"
              onClick={() => api.activeWork.complete().then(() => {
                window.dispatchEvent(new Event('schols-active-work-changed'))
                return active.reload()
              })}
            >
              <Square size={14} />
              Complete <kbd>M</kbd>
            </button>
            <button className="button-danger" onClick={() => api.activeWork.abandon().then(active.reload)}>
              <XCircle size={14} />
              Drop <kbd>X</kbd>
            </button>
          </>
        ) : null}
      </div>
    </TraySection>
  )
}

function MissionWidget({ context }: { context: TrayContext }) {
  const { blocks, currentBlock } = context
  return (
    <TraySection label="Today's Mission">
      <div className="space-y-2">
        {blocks.slice(0, 6).map((block) => {
          const activeBlock = currentBlock?.id === block.id
          return (
            <div
              key={block.id}
              className={[
                'rounded-md border px-3 py-2',
                activeBlock
                  ? 'border-linear-blue bg-linear-blue/20 text-ghost-100'
                  : 'border-ghost-800 bg-ghost-900 text-ghost-300'
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-3 text-[12px] font-medium">
                <span>{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</span>
                {activeBlock ? <span className="text-linear-blue">LIVE</span> : null}
              </div>
              <div className="mt-1 truncate text-[12px] text-ghost-500">{block.title}</div>
            </div>
          )
        })}
        {!blocks.length ? <EmptyTrayLine text="No blocks" /> : null}
      </div>
    </TraySection>
  )
}

function QuickTallyWidget({ context }: { context: TrayContext }) {
  const { active, elapsedSeconds, question, reattempts } = context
  return (
    <TraySection label="Quick Tally">
      <QuickErrorLine
        disabled={!question}
        onSave={async (payload) => {
          if (!question) return
          await api.errors.tally({ ...payload, question_id: question.id, topic_id: question.topic_id })
          await Promise.all([reattempts.reload(), active.reload()])
        }}
      />
      <button
        className="button mt-2 w-full"
        disabled={!question}
        onClick={async () => {
          const attempt = await api.attempts.create({
            question_id: question?.id,
            result: 'shaky',
            duration_seconds: elapsedSeconds,
            comment: 'Attempt screenshot artifact'
          }) as { id?: string }
          const dataUrl = await readClipboardImageDataUrl().catch(() => null)
          await api.attempts.attachScreenshot({ attempt_id: attempt.id, question_id: question?.id, dataUrl })
        }}
      >
        <Upload size={14} />
        Artifact <kbd>U</kbd>
      </button>
    </TraySection>
  )
}

function ChecklistWidget({ settings }: { settings: WorkTraySettings }) {
  const todayKey = new Date().toISOString().slice(0, 10)
  const [done, setDone] = React.useState<Record<string, boolean>>(() => readChecklistDone(todayKey))
  const [newItem, setNewItem] = React.useState('')

  function saveDone(next: Record<string, boolean>) {
    setDone(next)
    window.localStorage.setItem(`${CHECKLIST_DONE_KEY}.${todayKey}`, JSON.stringify(next))
  }

  function updateChecklist(next: string[]) {
    writeWorkTraySettings({ ...settings, checklist: next })
  }

  return (
    <TraySection label="Today Checklist">
      <div className="space-y-2">
        {settings.checklist.map((item) => (
          <label key={item} className="flex items-center gap-2 rounded-md border border-ghost-800 bg-ghost-900 px-3 py-2 text-[12px] text-ghost-300">
            <input
              type="checkbox"
              checked={done[item] === true}
              onChange={(event) => saveDone({ ...done, [item]: event.target.checked })}
            />
            <span className={done[item] ? 'line-through text-ghost-500' : ''}>{item}</span>
            <button
              className="ml-auto text-ghost-500 hover:text-red-200"
              type="button"
              onClick={() => updateChecklist(settings.checklist.filter((entry) => entry !== item))}
              aria-label={`Remove ${item}`}
            >
              <Trash2 size={13} />
            </button>
          </label>
        ))}
      </div>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          const item = newItem.trim()
          if (!item) return
          updateChecklist([...settings.checklist, item])
          setNewItem('')
        }}
      >
        <input className="input min-w-0 flex-1" placeholder="minimum task" value={newItem} onChange={(event) => setNewItem(event.target.value)} />
        <button className="button" type="submit"><Plus size={14} /></button>
      </form>
    </TraySection>
  )
}

function NotesWidget({ settings }: { settings: WorkTraySettings }) {
  const [value, setValue] = React.useState(settings.notes)
  React.useEffect(() => setValue(settings.notes), [settings.notes])
  return (
    <TraySection label="Notes / Reminders">
      <textarea
        className="textarea min-h-[96px] w-full"
        placeholder="remember what matters today"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => writeWorkTraySettings({ ...settings, notes: value })}
      />
    </TraySection>
  )
}

function QuickLinksWidget({ settings }: { settings: WorkTraySettings }) {
  return (
    <TraySection label="Quick Links">
      <div className="grid gap-2">
        {settings.quickLinks.slice(0, 8).map((link) => (
          <button key={`${link.label}-${link.url}`} className="button justify-start" onClick={() => window.open(link.url, '_blank', 'noopener,noreferrer')}>
            <ExternalLink size={13} />
            <span className="truncate">{link.label}</span>
          </button>
        ))}
      </div>
    </TraySection>
  )
}

function RecentFilesWidget({ materials }: { materials: VaultMaterial[] }) {
  return (
    <TraySection label="Recent Files">
      <div className="space-y-2">
        {materials.slice(0, 5).map((material) => (
          <button key={material.id} className="button w-full justify-start" onClick={() => api.materials.openPath(material.id)}>
            <FileText size={13} />
            <span className="truncate">{material.title}</span>
          </button>
        ))}
        {!materials.length ? <EmptyTrayLine text="No recent files" /> : null}
      </div>
    </TraySection>
  )
}

function CommandWidget({ context }: { context: TrayContext }) {
  const [value, setValue] = React.useState('')
  const commands = ['start timer', 'open papers', 'open question bank', 'open materials', 'open calendar', 'import csv', 'settings', 'random question']

  async function runCommand(raw: string) {
    const command = raw.trim().toLowerCase()
    if (!command) return
    if (command.includes('paper')) context.navigate('/papers')
    else if (command.includes('question bank') || command === 'questions') context.navigate('/questions')
    else if (command.includes('material')) context.navigate('/materials')
    else if (command.includes('calendar') || command.includes('plan')) context.navigate('/calendar')
    else if (command.includes('import') || command.includes('csv') || command.includes('settings')) context.navigate('/settings')
    else if (command.includes('random')) openRandomQuestion(context)
    else if (command.includes('start') && context.question) {
      await api.activeWork.startQuestion({ question_id: context.question.id })
      window.dispatchEvent(new Event('schols-active-work-changed'))
    }
    setValue('')
  }

  return (
    <TraySection label="Command">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          void runCommand(value)
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3">
          <Search size={13} className="text-ghost-500" />
          <input className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] outline-none" placeholder="start timer" value={value} onChange={(event) => setValue(event.target.value)} />
        </div>
      </form>
      <div className="mt-2 flex flex-wrap gap-1">
        {commands.slice(0, 5).map((command) => (
          <button key={command} className="button-ghost" onClick={() => runCommand(command)}>{command}</button>
        ))}
      </div>
    </TraySection>
  )
}

function CountdownWidget({ settings, nowMs }: { settings: WorkTraySettings; nowMs: number }) {
  return (
    <TraySection label="Countdowns">
      <div className="space-y-2">
        {settings.countdowns.map((item) => (
          <div key={`${item.label}-${item.date}`} className="flex items-center justify-between rounded-md border border-ghost-800 bg-ghost-900 px-3 py-2 text-[12px]">
            <span className="text-ghost-300">{item.label}</span>
            <span className="font-mono text-ghost-100">{daysUntil(item.date, nowMs)}d</span>
          </div>
        ))}
      </div>
    </TraySection>
  )
}

function RandomizerWidget({ context }: { context: TrayContext }) {
  return (
    <TraySection label="Random Pick">
      <div className="grid grid-cols-2 gap-2">
        <button className="button justify-start" onClick={() => openRandomQuestion(context)}><Dice5 size={13} /> Question</button>
        <button className="button justify-start" onClick={() => openRandomTopic(context)}><Dice5 size={13} /> Topic</button>
        <button className="button justify-start" onClick={() => openRandomPaper(context)}><Dice5 size={13} /> Paper</button>
        <button className="button justify-start" onClick={() => context.navigate('/drills')}><Dice5 size={13} /> Drill</button>
      </div>
    </TraySection>
  )
}

function FeedWidget({ feed }: { feed: ReattemptItem[] }) {
  return (
    <TraySection label="Tally Feed">
      <div className="space-y-2">
        {feed.slice(0, 6).map((item) => (
          <div key={`${item.question.id}-${item.error_id ?? item.reason}`} className="rounded-md border border-ghost-800 bg-ghost-900 px-3 py-2">
            <div className="truncate text-[12px] font-medium text-ghost-200">{item.reason}</div>
            <div className="mt-1 text-[11px] text-ghost-500">
              Q{item.question.question_number}{item.question.subquestion ?? ''} / x{item.error_count} / {item.due_at ?? 'due'}
            </div>
          </div>
        ))}
        {!feed.length ? <EmptyTrayLine text="No recent tallies" /> : null}
      </div>
    </TraySection>
  )
}

function TraySection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-ghost-800 pb-5 last:border-b-0">
      <div className="mb-3 flex items-center gap-2">
        <WidgetIcon label={label} />
        <div className="chrome-label">{label}</div>
      </div>
      {children}
    </section>
  )
}

function WidgetIcon({ label }: { label: string }) {
  if (label.includes('Checklist')) return <ListChecks size={14} className="text-ghost-500" />
  if (label.includes('Notes')) return <NotebookText size={14} className="text-ghost-500" />
  if (label.includes('Links')) return <Link2 size={14} className="text-ghost-500" />
  if (label.includes('Command')) return <Search size={14} className="text-ghost-500" />
  if (label.includes('Random')) return <Dice5 size={14} className="text-ghost-500" />
  return <CheckSquare size={14} className="text-ghost-500" />
}

function QuickErrorLine({
  disabled,
  onSave
}: {
  disabled?: boolean
  onSave: (payload: { error_type: ErrorType; comment: string; reattempt_due_at?: string }) => Promise<void>
}) {
  const [value, setValue] = React.useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = parseTally(value)
    if (!parsed.comment) return
    await onSave({ ...parsed, reattempt_due_at: dueDate('tomorrow') })
    setValue('')
  }

  return (
    <form onSubmit={submit} className="mt-3 flex gap-2">
      <input
        className="input min-w-0 flex-1"
        placeholder={disabled ? 'open question' : 'u forgot Kelvin'}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
      />
      <button className="button" type="submit" disabled={disabled}>
        Log <kbd>L</kbd>
      </button>
    </form>
  )
}

function useWorkTraySettings() {
  const [settings, setSettings] = React.useState(() => readWorkTraySettings())
  React.useEffect(() => {
    const reload = () => setSettings(readWorkTraySettings())
    window.addEventListener(WORK_TRAY_SETTINGS_EVENT, reload)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener(WORK_TRAY_SETTINGS_EVENT, reload)
      window.removeEventListener('storage', reload)
    }
  }, [])
  return settings
}

function parseTally(raw: string): { error_type: ErrorType; comment: string } {
  const trimmed = raw.trim()
  const [first, ...rest] = trimmed.split(/\s+/)
  const shortcut = first?.toLowerCase() ?? ''
  if (ERROR_SHORTCUTS[shortcut]) {
    return { error_type: ERROR_SHORTCUTS[shortcut], comment: rest.join(' ').trim() }
  }
  return { error_type: 'concept_gap', comment: trimmed }
}

function CompactPill({ title, value }: { title: string; value: string }) {
  return (
    <div className="mt-3 grid min-h-12 place-items-center rounded-md border border-ghost-800 bg-ghost-950 px-1 text-center">
      <div className="text-[10px] text-ghost-500">{title}</div>
      <div className="text-[11px] font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function EmptyTrayLine({ text }: { text: string }) {
  return <div className="rounded-md border border-ghost-800 bg-ghost-900 p-3 text-[12px] text-ghost-500">{text}</div>
}

function readChecklistDone(todayKey: string) {
  try {
    return JSON.parse(window.localStorage.getItem(`${CHECKLIST_DONE_KEY}.${todayKey}`) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

function openRandomQuestion(context: TrayContext) {
  const questions = context.paperTree?.questions ?? []
  const question = pickOne(questions)
  if (question) context.navigate(`/questions/${question.id}`)
}

function openRandomTopic(context: TrayContext) {
  const topic = pickOne(context.topics)
  if (topic) context.navigate(`/topics/${topic.id}`)
}

function openRandomPaper(context: TrayContext) {
  const paper = pickOne(context.paperTree?.papers ?? [])
  if (paper) context.navigate(`/questions?paper=${paper.paper_number}`)
}

function pickOne<T>(items: T[]) {
  if (!items.length) return null
  return items[Math.floor(Math.random() * items.length)]
}

function todayRange() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start_at: start.toISOString(), end_at: end.toISOString() }
}

function dueDate(value: string) {
  const date = new Date()
  if (value === 'tomorrow') date.setDate(date.getDate() + 1)
  return date.toISOString().slice(0, 10)
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function clockTime(nowMs: number) {
  return new Date(nowMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function daysUntil(date: string, nowMs: number) {
  const target = new Date(`${date}T00:00:00`).getTime()
  if (Number.isNaN(target)) return '--'
  return String(Math.ceil((target - nowMs) / 86_400_000))
}

function isNow(block: PlanBlock, nowMs: number) {
  const start = new Date(block.start_at).getTime()
  const end = new Date(block.end_at).getTime()
  return nowMs >= start && nowMs <= end
}

function breadcrumb(question: NonNullable<ActiveWork['question']>) {
  return `PAPER ${question.paper_number} / ${question.subject_id} / ${question.year ?? question.collection_name ?? question.source_type} / Q${question.question_number}${question.subquestion ?? ''}`
}

function subjectAccent(subjectId?: string) {
  const value = (subjectId ?? '').toLowerCase()
  if (value.includes('3101') || value.includes('math')) return '#7c8cff'
  if (value.includes('3102') || value.includes('mechan') || value.includes('material')) return '#f6b84b'
  if (value.includes('3103') || value.includes('elect') || value.includes('instrument')) return '#4ade80'
  return '#5e6ad2'
}

function questionIdFromPath(pathname: string) {
  const match = pathname.match(/^\/questions\/([^/]+)/)
  return match?.[1] ? decodeURIComponent(match[1]) : ''
}
