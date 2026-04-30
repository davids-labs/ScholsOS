import React from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Square, Upload, XCircle } from 'lucide-react'
import { api, useAsyncData } from '../../api'
import { readClipboardImageDataUrl } from '../../clipboardImage'
import type { ActiveWork, ErrorType, PlanBlock, ReattemptItem } from '@shared/types'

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

export function RightActionPanel({
  collapsed,
  onToggle
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const active = useAsyncData(() => api.activeWork.get(), [])
  const plan = useAsyncData(() => api.plan.listBlocks(todayRange()), [])
  const reattempts = useAsyncData(() => api.reattempts.list(), [])
  const [nowMs, setNowMs] = React.useState(Date.now())
  const activeWork = active.data as ActiveWork | null
  const session = activeWork?.session ?? null
  const question = activeWork?.question ?? null
  const elapsedSeconds = React.useMemo(() => {
    const base = session?.elapsed_seconds ?? 0
    if (!session?.started_at) return base
    if (session.status === 'paused') return base
    return base + Math.max(0, Math.floor((nowMs - new Date(session.started_at).getTime()) / 1000))
  }, [nowMs, session?.elapsed_seconds, session?.started_at, session?.status])
  const blocks = (plan.data as PlanBlock[] | null) ?? []
  const currentBlock = blocks.find((block) => isNow(block, nowMs))
  const feed = (reattempts.data as ReattemptItem[] | null) ?? []
  const accent = subjectAccent(question?.subject_id)

  React.useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  React.useEffect(() => {
    const reload = () => {
      active.reload().catch(() => undefined)
      plan.reload().catch(() => undefined)
      reattempts.reload().catch(() => undefined)
    }
    window.addEventListener('schols-active-work-changed', reload)
    return () => window.removeEventListener('schols-active-work-changed', reload)
  }, [active, plan, reattempts])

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

  return (
    <aside
      className="action-panel"
      style={session ? { borderLeftColor: accent, boxShadow: `inset 1px 0 0 ${accent}` } : undefined}
    >
      <div className="flex h-14 items-center justify-between border-b border-ghost-800 px-4">
        <div className="chrome-label">Work Tray</div>
        <button className="icon-button" onClick={onToggle} aria-label="Collapse action panel">
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="space-y-5 overflow-auto p-4">
        <section className="border-b border-ghost-800 pb-5">
          <div className="chrome-label">Now Playing</div>
          <div className="mt-2 text-[12px] text-ghost-500">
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
        </section>

        <section>
          <div className="chrome-label">Today&apos;s Mission</div>
          <div className="mt-3 space-y-2">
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
            {!blocks.length ? <div className="rounded-md border border-ghost-800 bg-ghost-900 p-3 text-[12px] text-ghost-500">No blocks</div> : null}
          </div>
        </section>

        <section>
          <div className="chrome-label">Quick Tally</div>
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
            disabled={!question || !session}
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
        </section>

        <section>
          <div className="chrome-label">Tally Feed</div>
          <div className="mt-3 space-y-2">
            {feed.slice(0, 6).map((item) => (
              <div key={`${item.question.id}-${item.error_id ?? item.reason}`} className="rounded-md border border-ghost-800 bg-ghost-900 px-3 py-2">
                <div className="truncate text-[12px] font-medium text-ghost-200">{item.reason}</div>
                <div className="mt-1 text-[11px] text-ghost-500">
                  Q{item.question.question_number}{item.question.subquestion ?? ''} / x{item.error_count} / {item.due_at ?? 'due'}
                </div>
              </div>
            ))}
            {!feed.length ? <div className="rounded-md border border-ghost-800 bg-ghost-900 p-3 text-[12px] text-ghost-500">No recent tallies</div> : null}
          </div>
        </section>
      </div>
    </aside>
  )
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
