import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Play,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  Upload
} from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { EXTRACTION_PLAN_SEED } from '../extractionPlanSeed'
import type { LinkedType, PaperTree, PlanBlock, VaultTopic } from '@shared/types'

const HOUR_START = 6
const HOUR_END = 23
const SLOT_HEIGHT = 52

type PlanLevel = 'arc' | 'reset' | 'week' | 'day' | 'block'
type CalendarBlock = PlanBlock & {
  plan_level?: PlanLevel | string
  block_type?: string
  target_output?: string
  target_hours?: number | string
  paper_focus?: string
}

type Draft = {
  plan_level: PlanLevel
  block_type: string
  title: string
  date: string
  start: string
  end: string
  linked_type: string
  linked_id: string
  target_output: string
  target_hours: string
  paper_focus: string
  notes: string
}

const BLOCK_TYPES = [
  'recall_rebuild',
  'targeted_questions',
  'error_repair',
  'drills',
  'exam_simulation',
  'materials_ingest',
  'weekly_audit',
  'salvage',
  'sf_sync'
]

const TEMPLATES: Array<{
  label: string
  block_type: string
  title: string
  start: string
  end: string
  target_output: string
  target_hours: string
}> = [
  {
    label: 'Recall',
    block_type: 'recall_rebuild',
    title: 'Recall / rebuild',
    start: '09:00',
    end: '10:30',
    target_output: 'One blank-page proof or formula sheet rebuilt cleanly.',
    target_hours: '1.5'
  },
  {
    label: 'Questions',
    block_type: 'targeted_questions',
    title: 'Timed question block',
    start: '10:45',
    end: '12:45',
    target_output: 'Two timed attempts, marked, with errors logged.',
    target_hours: '2'
  },
  {
    label: 'Repair',
    block_type: 'error_repair',
    title: 'Error repair',
    start: '17:00',
    end: '18:00',
    target_output: 'Resolve one open error and schedule retest.',
    target_hours: '1'
  },
  {
    label: 'Sim',
    block_type: 'exam_simulation',
    title: '126-minute paper simulation',
    start: '09:00',
    end: '11:06',
    target_output: 'Timed paper pass with floor verdict and repair list.',
    target_hours: '2.1'
  },
  {
    label: 'Salvage',
    block_type: 'salvage',
    title: 'Salvage block',
    start: '20:00',
    end: '20:25',
    target_output: 'Ten flash drills and one tiny repair.',
    target_hours: '0.4'
  }
]

export default function Calendar() {
  const navigate = useNavigate()
  const [weekStart, setWeekStart] = React.useState(() => startOfWeek(new Date()))
  const [selectedDate, setSelectedDate] = React.useState(() => today())
  const [editing, setEditing] = React.useState<CalendarBlock | null>(null)
  const [draft, setDraft] = React.useState<Draft>(() => defaultDraft(today()))
  const [importOpen, setImportOpen] = React.useState(false)
  const weekKey = dateOnly(weekStart)
  const days = React.useMemo(() => weekDays(weekStart), [weekKey])
  const blocks = useAsyncData(() => api.plan.listBlocks(weekRange(weekStart)), [weekKey])
  const allBlocks = useAsyncData(() => api.plan.listBlocks({}), [])
  const topics = useAsyncData(() => api.vault.topics(), [])
  const tree = useAsyncData(() => api.vault.paperTree({}), [])

  React.useEffect(() => {
    if (editing) return
    setDraft((value) => ({ ...value, date: selectedDate }))
  }, [editing, selectedDate])

  if (blocks.loading || allBlocks.loading || topics.loading || tree.loading) return <LoadingState />
  if (blocks.error) return <div className="page"><ErrorState message={blocks.error} /></div>
  if (allBlocks.error) return <div className="page"><ErrorState message={allBlocks.error} /></div>

  const weekBlocks = ((blocks.data as CalendarBlock[] | null) ?? []).filter(isExecutableBlock)
  const allPlanBlocks = (allBlocks.data as CalendarBlock[] | null) ?? []
  const selectedDay = parseDay(selectedDate)
  const selectedBlocks = weekBlocks
    .filter((block) => blockIntersectsDay(block, selectedDay))
    .sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)))
  const currentArc = highLevelFor(allPlanBlocks, selectedDay, 'arc')
  const currentWeek = highLevelFor(allPlanBlocks, selectedDay, 'week')
  const mission = missionMetrics(weekBlocks, allPlanBlocks, selectedDay)
  const nextBlock = findNextBlock(weekBlocks)

  async function saveBlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = draftToPayload(draft)
    if (editing) {
      await api.plan.updateBlock(editing.id, payload)
    } else {
      await api.plan.createBlock(payload)
    }
    setEditing(null)
    setDraft(defaultDraft(selectedDate))
    await Promise.all([blocks.reload(), allBlocks.reload()])
  }

  function beginEdit(block: CalendarBlock) {
    setEditing(block)
    setSelectedDate(dateOnly(block.start_at))
    setDraft(draftFromBlock(block))
  }

  function draftFromSlot(day: Date, hour: number) {
    const date = dateOnly(day)
    setSelectedDate(date)
    setEditing(null)
    setDraft({
      ...defaultDraft(date),
      start: `${String(hour).padStart(2, '0')}:00`,
      end: `${String(Math.min(hour + 1, HOUR_END)).padStart(2, '0')}:00`
    })
  }

  async function startBlock(block: CalendarBlock) {
    await api.plan.updateBlock(block.id, { status: 'active' })
    if (block.linked_type === 'question' && block.linked_id) {
      await api.activeWork.startQuestion({ question_id: block.linked_id, plan_block_id: block.id })
      window.dispatchEvent(new Event('schols-active-work-changed'))
      navigate(`/questions/${block.linked_id}`)
    } else {
      await api.sessions.start({
        title: block.title,
        block_title: block.target_output || block.title,
        planned_duration_minutes: Math.max(1, Math.round(durationMinutes(block))),
        block_type: block.block_type ?? 'kill_zone',
        paper_id: block.paper_focus ?? undefined
      })
      window.dispatchEvent(new Event('schols-active-work-changed'))
    }
    await Promise.all([blocks.reload(), allBlocks.reload()])
  }

  async function seedExtractionPlan() {
    const existing = (allBlocks.data as CalendarBlock[] | null) ?? []
    for (const block of EXTRACTION_PLAN_SEED) {
      if (existing.some((item) => item.title === block.title && item.start_at === block.start_at)) continue
      await api.plan.createBlock({ ...block, status: 'planned' })
    }
    await Promise.all([blocks.reload(), allBlocks.reload()])
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Calendar" title="Execution Plan">
        <div className="flex flex-wrap gap-2">
          <button className="button" onClick={() => setWeekStart((value) => addDays(value, -7))}>
            <ChevronLeft size={14} />
            Week <kbd>[</kbd>
          </button>
          <button
            className="button"
            onClick={() => {
              const now = new Date()
              setWeekStart(startOfWeek(now))
              setSelectedDate(today())
            }}
          >
            Today <kbd>T</kbd>
          </button>
          <button className="button" onClick={() => setWeekStart((value) => addDays(value, 7))}>
            Week <kbd>]</kbd>
            <ChevronRight size={14} />
          </button>
          <button className="button" onClick={seedExtractionPlan}>
            <RotateCcw size={14} />
            Seed <kbd>S</kbd>
          </button>
          <button className="button" onClick={() => setImportOpen(true)}>
            <Upload size={14} />
            CSV <kbd>I</kbd>
          </button>
          <button className="button-primary" disabled={!nextBlock} onClick={() => nextBlock && startBlock(nextBlock)}>
            <Play size={14} />
            Start Next <kbd>N</kbd>
          </button>
        </div>
      </PageHeader>

      <MissionControl
        currentArc={currentArc}
        currentWeek={currentWeek}
        nextBlock={nextBlock}
        mission={mission}
        selectedDate={selectedDate}
        onStartNext={() => nextBlock && startBlock(nextBlock)}
      />

      <div className="mb-4 grid gap-4 2xl:grid-cols-[minmax(0,1fr)_420px]">
        <BlockComposer
          draft={draft}
          editing={editing}
          topics={(topics.data as VaultTopic[] | null) ?? []}
          tree={tree.data as PaperTree | null}
          onDraft={setDraft}
          onSave={saveBlock}
          onCancel={() => {
            setEditing(null)
            setDraft(defaultDraft(selectedDate))
          }}
        />
        <TodayStack
          date={selectedDate}
          blocks={selectedBlocks}
          onEdit={beginEdit}
          onStart={startBlock}
          onDone={(block) => api.plan.updateBlock(block.id, { status: 'done' }).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
          onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
        />
      </div>

      <PlanOverview
        blocks={allPlanBlocks}
        selectedDate={selectedDate}
        onEdit={beginEdit}
        onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
      />

      <section className="mb-4 rounded-md border border-ghost-800 bg-ghost-950 lg:hidden">
        <div className="flex gap-2 overflow-x-auto border-b border-ghost-800 p-2">
          {days.map((day) => {
            const date = dateOnly(day)
            const dayBlocks = weekBlocks.filter((block) => blockIntersectsDay(block, day))
            const active = date === selectedDate
            return (
              <button
                key={day.toISOString()}
                className={active ? 'min-w-[92px] rounded-md border border-linear-blue bg-linear-blue/10 p-2 text-left' : 'min-w-[92px] rounded-md border border-ghost-800 p-2 text-left'}
                onClick={() => setSelectedDate(date)}
              >
                <div className="chrome-label">{day.toLocaleDateString([], { weekday: 'short' })}</div>
                <div className="mt-1 font-mono text-[12px] text-ghost-100">{day.toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                <div className="mt-1 text-[11px] text-ghost-500">{formatHours(sumHours(dayBlocks))}</div>
              </button>
            )
          })}
        </div>
        <div className="grid grid-cols-[64px_minmax(0,1fr)]">
          <div className="border-r border-ghost-800">
            {hours().map((hour) => (
              <div key={hour} className="h-[52px] border-b border-ghost-800 px-3 py-2 font-mono text-[11px] text-ghost-500">
                {String(hour).padStart(2, '0')}:00
              </div>
            ))}
          </div>
          <DayColumn
            day={selectedDay}
            selected
            blocks={selectedBlocks}
            onCreate={draftFromSlot}
            onEdit={beginEdit}
            onStart={startBlock}
            onDone={(block) => api.plan.updateBlock(block.id, { status: 'done' }).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
            onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
          />
        </div>
      </section>

      <section className="hidden overflow-x-auto rounded-md border border-ghost-800 bg-ghost-950 lg:block">
        <div className="min-w-[1080px]">
          <div className="grid grid-cols-[64px_repeat(7,minmax(132px,1fr))] border-b border-ghost-800">
            <div className="border-r border-ghost-800 p-3" />
            {days.map((day) => {
              const date = dateOnly(day)
              const dayBlocks = weekBlocks.filter((block) => blockIntersectsDay(block, day))
              const active = date === selectedDate
              return (
                <button
                  key={day.toISOString()}
                  className={active ? 'border-r border-linear-blue bg-linear-blue/10 p-3 text-left last:border-r-0' : 'border-r border-ghost-800 p-3 text-left last:border-r-0 hover:bg-ghost-900'}
                  onClick={() => setSelectedDate(date)}
                >
                  <div className="chrome-label">{day.toLocaleDateString([], { weekday: 'short' })}</div>
                  <div className="mt-1 font-mono text-[12px] text-ghost-100">{day.toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                  <div className="mt-1 text-[11px] text-ghost-500">{formatHours(sumHours(dayBlocks))} planned</div>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-[64px_repeat(7,minmax(132px,1fr))]">
            <div className="border-r border-ghost-800">
              {hours().map((hour) => (
                <div key={hour} className="h-[52px] border-b border-ghost-800 px-3 py-2 font-mono text-[11px] text-ghost-500">
                  {String(hour).padStart(2, '0')}:00
                </div>
              ))}
            </div>
            {days.map((day) => (
              <DayColumn
                key={day.toISOString()}
                day={day}
                selected={dateOnly(day) === selectedDate}
                blocks={weekBlocks.filter((block) => blockIntersectsDay(block, day))}
                onCreate={draftFromSlot}
                onEdit={beginEdit}
                onStart={startBlock}
                onDone={(block) => api.plan.updateBlock(block.id, { status: 'done' }).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
                onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
              />
            ))}
          </div>
        </div>
      </section>

      {importOpen ? (
        <PlanCsvImport
          onClose={() => setImportOpen(false)}
          onImported={async () => {
            setImportOpen(false)
            await Promise.all([blocks.reload(), allBlocks.reload()])
          }}
        />
      ) : null}
    </section>
  )
}

function MissionControl({
  currentArc,
  currentWeek,
  nextBlock,
  mission,
  selectedDate,
  onStartNext
}: {
  currentArc?: CalendarBlock
  currentWeek?: CalendarBlock
  nextBlock?: CalendarBlock
  mission: ReturnType<typeof missionMetrics>
  selectedDate: string
  onStartNext: () => void
}) {
  return (
    <section className="mb-4 grid gap-3 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="linear-card p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="chrome-label">Mission Control</div>
          <div className="font-mono text-[11px] text-ghost-500">{selectedDate}</div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <MissionMetric label="Planned" value={formatHours(mission.plannedHours)} />
          <MissionMetric label="Done" value={formatHours(mission.doneHours)} />
          <MissionMetric label="Outputs" value={String(mission.outputs)} />
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          <MissionLine label="Arc" value={currentArc?.title ?? 'No active arc'} />
          <MissionLine label="Week" value={currentWeek?.title ?? 'No weekly target'} />
        </div>
      </div>
      <div className="linear-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Target size={15} className="text-ghost-500" />
          <div className="chrome-label">Next Executable Block</div>
        </div>
        {nextBlock ? (
          <div>
            <div className="text-base font-semibold text-ghost-100">{nextBlock.title}</div>
            <div className="mt-1 font-mono text-[12px] text-ghost-500">
              {dateOnly(nextBlock.start_at)} / {timeOnly(nextBlock.start_at)} - {timeOnly(nextBlock.end_at)}
            </div>
            <div className="mt-3 line-clamp-2 text-[13px] leading-5 text-ghost-400">
              {nextBlock.target_output || nextBlock.notes || 'No output recorded yet.'}
            </div>
            <button className="button-primary mt-4" onClick={onStartNext}>
              <Play size={14} />
              Start Now <kbd>N</kbd>
            </button>
          </div>
        ) : (
          <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">
            No executable blocks in this week.
          </div>
        )}
      </div>
    </section>
  )
}

function MissionMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="chrome-label">{label}</div>
      <div className="mt-2 font-mono text-2xl font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function MissionLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="chrome-label">{label}</div>
      <div className="mt-2 truncate text-sm font-medium text-ghost-100">{value}</div>
    </div>
  )
}

function BlockComposer({
  draft,
  editing,
  topics,
  tree,
  onDraft,
  onSave,
  onCancel
}: {
  draft: Draft
  editing: CalendarBlock | null
  topics: VaultTopic[]
  tree: PaperTree | null
  onDraft: React.Dispatch<React.SetStateAction<Draft>>
  onSave: (event: React.FormEvent<HTMLFormElement>) => Promise<void>
  onCancel: () => void
}) {
  return (
    <form className="linear-card p-4" onSubmit={onSave}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="chrome-label">{editing ? 'Edit Block' : 'Plan Output'}</div>
        <div className="flex flex-wrap gap-1">
          {TEMPLATES.map((template) => (
            <button
              key={template.label}
              className="button-ghost"
              type="button"
              onClick={() => onDraft((value) => ({ ...value, ...template }))}
            >
              {template.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2 lg:grid-cols-[120px_150px_1fr]">
        <select className="select w-full" value={draft.plan_level} onChange={(event) => onDraft((value) => ({ ...value, plan_level: event.target.value as PlanLevel }))}>
          <option value="arc">Arc</option>
          <option value="reset">Reset</option>
          <option value="week">Week</option>
          <option value="day">Day</option>
          <option value="block">Block</option>
        </select>
        <select className="select w-full" value={draft.block_type} onChange={(event) => onDraft((value) => ({ ...value, block_type: event.target.value }))}>
          {BLOCK_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
        <input className="input w-full" value={draft.title} onChange={(event) => onDraft((value) => ({ ...value, title: event.target.value }))} placeholder="Attempt 2022 P2 Q3b, timed" />
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-[150px_110px_110px_120px_1fr]">
        <input className="input w-full" type="date" value={draft.date} onChange={(event) => onDraft((value) => ({ ...value, date: event.target.value }))} />
        <input className="input w-full" type="time" value={draft.start} onChange={(event) => onDraft((value) => ({ ...value, start: event.target.value }))} />
        <input className="input w-full" type="time" value={draft.end} onChange={(event) => onDraft((value) => ({ ...value, end: event.target.value }))} />
        <input className="input w-full" value={draft.target_hours} onChange={(event) => onDraft((value) => ({ ...value, target_hours: event.target.value }))} placeholder="hours" />
        <input className="input w-full" value={draft.paper_focus} onChange={(event) => onDraft((value) => ({ ...value, paper_focus: event.target.value }))} placeholder="paper focus e.g. P2 / XSCH3102" />
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-[150px_1fr]">
        <select className="select w-full" value={draft.linked_type} onChange={(event) => onDraft((value) => ({ ...value, linked_type: event.target.value, linked_id: '' }))}>
          <option value="">No link</option>
          <option value="paper">Paper</option>
          <option value="topic">Topic</option>
          <option value="question">Question</option>
          <option value="drill">Drill</option>
          <option value="material">Material</option>
        </select>
        <LinkTargetInput draft={draft} topics={topics} tree={tree} onDraft={onDraft} />
      </div>

      <textarea
        className="textarea mt-2 min-h-[72px] w-full"
        value={draft.target_output}
        onChange={(event) => onDraft((value) => ({ ...value, target_output: event.target.value }))}
        placeholder="output: exact proof, timed attempt, resolved error, simulation verdict"
      />
      <input
        className="input mt-2 w-full"
        value={draft.notes}
        onChange={(event) => onDraft((value) => ({ ...value, notes: event.target.value }))}
        placeholder="notes / tomorrow's first task / AI planning context"
      />

      <div className="mt-3 flex justify-end gap-2">
        {editing ? <button className="button" type="button" onClick={onCancel}>Cancel</button> : null}
        <button className="button-primary" type="submit">
          <Plus size={14} />
          {editing ? 'Update' : 'Commit'} <kbd>Enter</kbd>
        </button>
      </div>
    </form>
  )
}

function LinkTargetInput({
  draft,
  topics,
  tree,
  onDraft
}: {
  draft: Draft
  topics: VaultTopic[]
  tree: PaperTree | null
  onDraft: React.Dispatch<React.SetStateAction<Draft>>
}) {
  if (draft.linked_type === 'topic') {
    return (
      <select className="select w-full" value={draft.linked_id} onChange={(event) => onDraft((value) => ({ ...value, linked_id: event.target.value }))}>
        <option value="">choose topic</option>
        {topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.topic_name}</option>)}
      </select>
    )
  }

  if (draft.linked_type === 'question') {
    return (
      <select className="select w-full" value={draft.linked_id} onChange={(event) => onDraft((value) => ({ ...value, linked_id: event.target.value }))}>
        <option value="">choose question</option>
        {(tree?.questions ?? []).map((question) => (
          <option key={question.id} value={question.id}>
            P{question.paper_number} / {question.year ?? question.collection_name ?? question.source_type} / Q{question.question_number}{question.subquestion ?? ''}
          </option>
        ))}
      </select>
    )
  }

  if (draft.linked_type === 'paper') {
    return (
      <select className="select w-full" value={draft.linked_id} onChange={(event) => onDraft((value) => ({ ...value, linked_id: event.target.value }))}>
        <option value="">choose paper</option>
        {(tree?.papers ?? []).map((paper) => <option key={paper.id} value={String(paper.paper_number)}>{paper.paper_name}</option>)}
        {[1, 2, 3].map((paper) => <option key={`fallback-${paper}`} value={String(paper)}>Paper {paper}</option>)}
      </select>
    )
  }

  return <input className="input w-full" value={draft.linked_id} onChange={(event) => onDraft((value) => ({ ...value, linked_id: event.target.value }))} placeholder="optional linked id" />
}

function TodayStack({
  date,
  blocks,
  onEdit,
  onStart,
  onDone,
  onDelete
}: {
  date: string
  blocks: CalendarBlock[]
  onEdit: (block: CalendarBlock) => void
  onStart: (block: CalendarBlock) => Promise<void>
  onDone: (block: CalendarBlock) => Promise<unknown>
  onDelete: (block: CalendarBlock) => Promise<unknown>
}) {
  return (
    <section className="linear-card p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="chrome-label">Day Stack</div>
        <div className="font-mono text-[11px] text-ghost-500">{date}</div>
      </div>
      <div className="space-y-2">
        {blocks.map((block) => (
          <div key={block.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ghost-100">{block.title}</div>
                <div className="mt-1 font-mono text-[11px] text-ghost-500">{timeOnly(block.start_at)} - {timeOnly(block.end_at)} / {block.block_type ?? 'block'}</div>
                <div className="mt-2 line-clamp-2 text-[12px] leading-5 text-ghost-400">{block.target_output || block.notes || 'No output target.'}</div>
              </div>
              <StatusPill status={block.status} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="button-primary" onClick={() => onStart(block)}>
                <Play size={13} />
                Start
              </button>
              <button className="button" onClick={() => onEdit(block)}>
                <Edit3 size={13} />
                Edit
              </button>
              <button className="button" onClick={() => onDone(block)}>
                <CheckCircle2 size={13} />
                Done
              </button>
              <button className="button-danger" onClick={() => onDelete(block)}>
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          </div>
        ))}
        {!blocks.length ? <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">Click an empty grid slot to create the first block.</div> : null}
      </div>
    </section>
  )
}

function PlanOverview({
  blocks,
  selectedDate,
  onEdit,
  onDelete
}: {
  blocks: CalendarBlock[]
  selectedDate: string
  onEdit: (block: CalendarBlock) => void
  onDelete: (block: CalendarBlock) => Promise<unknown>
}) {
  const highLevel = blocks
    .filter((block) => ['arc', 'reset', 'week'].includes(String(block.plan_level ?? '')))
    .sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)))

  return (
    <section className="linear-card mb-4 p-4">
      <div className="mb-3 flex items-center gap-2">
        <CalendarDays size={15} className="text-ghost-500" />
        <div className="chrome-label">Roadmap</div>
      </div>
      <div className="grid gap-2 md:grid-cols-2 2xl:grid-cols-4">
        {highLevel.slice(0, 12).map((block) => {
          const active = dateWithin(selectedDate, block.start_at, block.end_at)
          return (
            <div key={block.id} className={active ? 'rounded-md border border-linear-blue bg-linear-blue/10 p-3' : 'rounded-md border border-ghost-800 bg-ghost-950 p-3'}>
              <div className="flex items-center justify-between gap-3">
                <div className="truncate text-sm font-semibold text-ghost-100">{block.title}</div>
                <div className="rounded border border-ghost-800 px-1.5 py-0.5 text-[10px] uppercase text-ghost-500">{block.plan_level}</div>
              </div>
              <div className="mt-2 font-mono text-[11px] text-ghost-500">{dateOnly(block.start_at)} - {dateOnly(block.end_at)}</div>
              {block.notes ? <div className="mt-2 line-clamp-2 text-[12px] text-ghost-500">{block.notes}</div> : null}
              <div className="mt-3 flex gap-2">
                <button className="button" onClick={() => onEdit(block)}>Edit</button>
                <button className="button-danger" onClick={() => onDelete(block)}>Delete</button>
              </div>
            </div>
          )
        })}
        {!highLevel.length ? <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">Seed or import the extraction plan.</div> : null}
      </div>
    </section>
  )
}

function DayColumn({
  day,
  selected,
  blocks,
  onCreate,
  onEdit,
  onStart,
  onDone,
  onDelete
}: {
  day: Date
  selected: boolean
  blocks: CalendarBlock[]
  onCreate: (day: Date, hour: number) => void
  onEdit: (block: CalendarBlock) => void
  onStart: (block: CalendarBlock) => Promise<void>
  onDone: (block: CalendarBlock) => Promise<unknown>
  onDelete: (block: CalendarBlock) => Promise<unknown>
}) {
  const isToday = sameDay(day, new Date())
  return (
    <div className={selected ? 'relative border-r border-linear-blue/60 last:border-r-0' : 'relative border-r border-ghost-800 last:border-r-0'} style={{ height: `${(HOUR_END - HOUR_START) * SLOT_HEIGHT}px` }}>
      {hours().map((hour) => (
        <button
          key={`${day.toISOString()}-${hour}`}
          className="block h-[52px] w-full border-b border-ghost-800 text-left hover:bg-ghost-900/80"
          style={hour >= 8 && hour < 18 ? syncPattern() : undefined}
          onClick={() => onCreate(day, hour)}
          aria-label={`Create block ${dateOnly(day)} ${hour}:00`}
        />
      ))}
      {isToday ? <div className="pointer-events-none absolute left-0 right-0 z-20 h-px bg-linear-red" style={{ top: `${nowTop()}px` }} /> : null}
      {blocks.map((block) => (
        <TimelineBlock key={block.id} block={block} day={day} onEdit={onEdit} onStart={onStart} onDone={onDone} onDelete={onDelete} />
      ))}
    </div>
  )
}

function TimelineBlock({
  block,
  day,
  onEdit,
  onStart,
  onDone,
  onDelete
}: {
  block: CalendarBlock
  day: Date
  onEdit: (block: CalendarBlock) => void
  onStart: (block: CalendarBlock) => Promise<void>
  onDone: (block: CalendarBlock) => Promise<unknown>
  onDelete: (block: CalendarBlock) => Promise<unknown>
}) {
  return (
    <div
      className="absolute left-1.5 right-1.5 z-10 cursor-pointer overflow-hidden rounded-md border p-2"
      style={{ top: `${blockTop(block, day)}px`, height: `${blockHeight(block, day)}px`, ...blockColor(block) }}
      onClick={() => onEdit(block)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onEdit(block)
      }}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-semibold text-ghost-100">{block.title}</div>
          <div className="mt-1 font-mono text-[10px] text-ghost-100/75">{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</div>
        </div>
        <StatusDot status={block.status} />
      </div>
      <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-ghost-100/75">{block.target_output || block.block_type || block.notes}</div>
      <div className="mt-2 flex gap-1">
        <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/90" onClick={(event) => { event.stopPropagation(); onStart(block) }}>Start</button>
        <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={(event) => { event.stopPropagation(); onEdit(block) }}>Edit</button>
        <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={(event) => { event.stopPropagation(); onDone(block) }}>Done</button>
        <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={(event) => { event.stopPropagation(); onDelete(block) }}>Del</button>
      </div>
    </div>
  )
}

function PlanCsvImport({ onClose, onImported }: { onClose: () => void; onImported: () => Promise<void> }) {
  const [csvText, setCsvText] = React.useState('')
  const [loadedName, setLoadedName] = React.useState('')
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const rows = React.useMemo(() => parsePlanCsv(csvText), [csvText])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    for (const row of rows) {
      if (!row.date || !row.title) continue
      await api.plan.createBlock({
        title: row.title,
        start_at: new Date(`${row.date}T${row.start || '09:00'}:00`).toISOString(),
        end_at: new Date(`${row.date}T${row.end || '10:00'}:00`).toISOString(),
        plan_level: row.plan_level || 'block',
        block_type: row.block_type || 'targeted_questions',
        target_output: row.target_output || undefined,
        target_hours: row.target_hours ? Number(row.target_hours) : undefined,
        paper_focus: row.paper_focus || undefined,
        linked_type: row.linked_type || undefined,
        linked_id: row.linked_id || undefined,
        notes: row.notes || undefined,
        status: 'planned'
      })
    }
    await onImported()
  }

  async function loadFile(file: File) {
    setCsvText(await file.text())
    setLoadedName(file.name)
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/70 px-4 pt-[8vh]" onMouseDown={onClose}>
      <form className="mx-auto w-full max-w-3xl rounded-md border border-ghost-800 bg-ghost-950 p-4" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="chrome-label">Import Plan CSV</div>
          <div className="font-mono text-[11px] text-ghost-500">{rows.length} rows {loadedName ? `/ ${loadedName}` : ''}</div>
        </div>
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept=".csv,text/csv"
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0]
            if (file) await loadFile(file)
          }}
        />
        <textarea
          className="textarea min-h-[300px] w-full font-mono"
          value={csvText}
          onChange={(event) => setCsvText(event.target.value)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={async (event) => {
            event.preventDefault()
            const file = event.dataTransfer.files.item(0)
            if (file) await loadFile(file)
          }}
          placeholder="title,date,start,end,plan_level,block_type,target_output,target_hours,paper_focus,linked_type,linked_id,notes"
        />
        <pre className="mt-3 overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[11px] leading-5 text-ghost-500">
          {`title,date,start,end,plan_level,block_type,target_output,target_hours,paper_focus,linked_type,linked_id,notes
Attempt P2 thermo,2026-05-12,09:00,10:30,block,targeted_questions,"2022 P2 Q3b timed and marked",1.5,P2,topic,TOP-P2-THERMO,"Hardest block first"`}
        </pre>
        <div className="mt-4 flex justify-end gap-2">
          <button className="button" type="button" onClick={() => inputRef.current?.click()}>File</button>
          <button className="button" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">Import <kbd>Enter</kbd></button>
        </div>
      </form>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  if (status === 'done') return <span className="badge badge-good">done</span>
  if (status === 'active') return <span className="badge badge-p1">active</span>
  if (status === 'skipped') return <span className="badge badge-muted">skipped</span>
  return <span className="badge badge-muted">planned</span>
}

function StatusDot({ status }: { status: string }) {
  const className =
    status === 'done'
      ? 'mt-1 h-2 w-2 rounded-full bg-linear-green'
      : status === 'active'
        ? 'mt-1 h-2 w-2 rounded-full bg-linear-amber'
        : status === 'skipped'
          ? 'mt-1 h-2 w-2 rounded-full bg-ghost-500'
          : 'mt-1 h-2 w-2 rounded-full bg-ghost-100'
  return <span className={className} />
}

function defaultDraft(date: string): Draft {
  return {
    plan_level: 'block',
    block_type: 'targeted_questions',
    title: '',
    date,
    start: '09:00',
    end: '10:00',
    linked_type: '',
    linked_id: '',
    target_output: '',
    target_hours: '1',
    paper_focus: '',
    notes: ''
  }
}

function draftFromBlock(block: CalendarBlock): Draft {
  return {
    plan_level: (String(block.plan_level ?? 'block') as PlanLevel) || 'block',
    block_type: String(block.block_type ?? 'targeted_questions'),
    title: block.title,
    date: dateOnly(block.start_at),
    start: inputTime(block.start_at),
    end: inputTime(block.end_at),
    linked_type: block.linked_type ?? '',
    linked_id: block.linked_id ?? '',
    target_output: String(block.target_output ?? ''),
    target_hours: block.target_hours ? String(block.target_hours) : String(Math.round(durationHours(block) * 10) / 10),
    paper_focus: String(block.paper_focus ?? ''),
    notes: block.notes ?? ''
  }
}

function draftToPayload(draft: Draft) {
  const startAt = new Date(`${draft.date}T${draft.start || '09:00'}:00`)
  let endAt = new Date(`${draft.date}T${draft.end || '10:00'}:00`)
  if (endAt.getTime() <= startAt.getTime()) {
    endAt = new Date(startAt)
    endAt.setHours(startAt.getHours() + 1)
  }
  return {
    title: draft.title || outputTitle(draft),
    start_at: startAt.toISOString(),
    end_at: endAt.toISOString(),
    plan_level: draft.plan_level,
    block_type: draft.block_type,
    linked_type: (draft.linked_type || undefined) as LinkedType | undefined,
    linked_id: draft.linked_id || undefined,
    target_output: draft.target_output || undefined,
    target_hours: draft.target_hours ? Number(draft.target_hours) : undefined,
    paper_focus: draft.paper_focus || undefined,
    notes: draft.notes || undefined,
    status: 'planned'
  }
}

function outputTitle(draft: Draft) {
  if (draft.block_type === 'error_repair') return 'Error repair'
  if (draft.block_type === 'exam_simulation') return 'Exam simulation'
  if (draft.block_type === 'recall_rebuild') return 'Recall rebuild'
  return 'Study block'
}

function isExecutableBlock(block: CalendarBlock) {
  const level = String(block.plan_level ?? 'block')
  return !['arc', 'reset', 'week'].includes(level)
}

function missionMetrics(weekBlocks: CalendarBlock[], allBlocks: CalendarBlock[], selectedDay: Date) {
  const dayBlocks = weekBlocks.filter((block) => blockIntersectsDay(block, selectedDay))
  const plannedHours = sumHours(dayBlocks)
  const doneHours = sumHours(dayBlocks.filter((block) => block.status === 'done'))
  const outputs = dayBlocks.filter((block) => block.target_output || block.notes).length
  return {
    plannedHours,
    doneHours,
    outputs,
    totalHighLevel: allBlocks.filter((block) => ['arc', 'week'].includes(String(block.plan_level ?? ''))).length
  }
}

function highLevelFor(blocks: CalendarBlock[], day: Date, level: PlanLevel) {
  const key = dateOnly(day)
  return blocks
    .filter((block) => String(block.plan_level ?? '') === level)
    .find((block) => dateWithin(key, block.start_at, block.end_at))
}

function findNextBlock(blocks: CalendarBlock[]) {
  const now = Date.now()
  return blocks
    .filter((block) => !['done', 'skipped'].includes(block.status))
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
    .find((block) => new Date(block.end_at).getTime() >= now)
}

function startOfWeek(date: Date) {
  const copy = new Date(date)
  const day = copy.getDay()
  const offset = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + offset)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function weekDays(start: Date) {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

function weekRange(start: Date) {
  const end = addDays(start, 7)
  return { start_at: start.toISOString(), end_at: end.toISOString() }
}

function addDays(date: Date, days: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

function hours() {
  return Array.from({ length: HOUR_END - HOUR_START }, (_, index) => HOUR_START + index)
}

function blockIntersectsDay(block: CalendarBlock, day: Date) {
  const start = new Date(block.start_at).getTime()
  const end = new Date(block.end_at).getTime()
  const dayStart = parseDay(dateOnly(day)).getTime()
  const dayEnd = dayStart + 86_400_000
  return start < dayEnd && end > dayStart
}

function blockTop(block: CalendarBlock, day: Date) {
  const dayStart = parseDay(dateOnly(day))
  dayStart.setHours(HOUR_START, 0, 0, 0)
  const start = new Date(Math.max(new Date(block.start_at).getTime(), dayStart.getTime()))
  const minutes = (start.getHours() - HOUR_START) * 60 + start.getMinutes()
  return Math.max(0, (minutes / 60) * SLOT_HEIGHT)
}

function blockHeight(block: CalendarBlock, day: Date) {
  const dayStart = parseDay(dateOnly(day))
  dayStart.setHours(HOUR_START, 0, 0, 0)
  const dayEnd = parseDay(dateOnly(day))
  dayEnd.setHours(HOUR_END, 0, 0, 0)
  const start = Math.max(new Date(block.start_at).getTime(), dayStart.getTime())
  const end = Math.min(new Date(block.end_at).getTime(), dayEnd.getTime())
  const minutes = Math.max(30, (end - start) / 60_000)
  return Math.max(40, (minutes / 60) * SLOT_HEIGHT)
}

function durationMinutes(block: CalendarBlock) {
  return Math.max(1, (new Date(block.end_at).getTime() - new Date(block.start_at).getTime()) / 60_000)
}

function durationHours(block: CalendarBlock) {
  return durationMinutes(block) / 60
}

function sumHours(blocks: CalendarBlock[]) {
  return blocks.reduce((sum, block) => sum + durationHours(block), 0)
}

function blockColor(block: CalendarBlock): React.CSSProperties {
  const value = `${block.title} ${block.block_type ?? ''} ${block.paper_focus ?? ''} ${block.linked_id ?? ''}`.toLowerCase()
  if (value.includes('3101') || value.includes('math') || value.includes('p1')) return { background: 'rgba(124,140,255,0.34)', borderColor: '#7c8cff' }
  if (value.includes('3102') || value.includes('mechan') || value.includes('material') || value.includes('p2')) return { background: 'rgba(246,184,75,0.32)', borderColor: '#f6b84b' }
  if (value.includes('3103') || value.includes('elect') || value.includes('instrument') || value.includes('p3')) return { background: 'rgba(74,222,128,0.24)', borderColor: '#4ade80' }
  if (value.includes('error') || value.includes('repair')) return { background: 'rgba(255,100,103,0.22)', borderColor: '#ff6467' }
  if (value.includes('sim')) return { background: 'rgba(255,138,61,0.22)', borderColor: '#ff8a3d' }
  return { background: 'rgba(94,106,210,0.28)', borderColor: '#5e6ad2' }
}

function syncPattern(): React.CSSProperties {
  return {
    backgroundImage:
      'linear-gradient(135deg, rgba(255,255,255,0.035) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.035) 50%, rgba(255,255,255,0.035) 75%, transparent 75%, transparent)',
    backgroundSize: '12px 12px'
  }
}

function nowTop() {
  const now = new Date()
  const minutes = (now.getHours() - HOUR_START) * 60 + now.getMinutes()
  return Math.max(0, Math.min((HOUR_END - HOUR_START) * SLOT_HEIGHT, (minutes / 60) * SLOT_HEIGHT))
}

function today() {
  return dateOnly(new Date())
}

function dateOnly(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function parseDay(value: string) {
  return new Date(`${value}T00:00:00`)
}

function inputTime(value: string) {
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatHours(value: number) {
  return `${Math.round(value * 10) / 10}h`
}

function sameDay(a: Date, b: Date) {
  return dateOnly(a) === dateOnly(b)
}

function dateWithin(day: string, startAt: string, endAt: string) {
  const current = parseDay(day).getTime()
  const start = parseDay(dateOnly(startAt)).getTime()
  const end = parseDay(dateOnly(endAt)).getTime()
  return current >= start && current <= end
}

function parsePlanCsv(csvText: string) {
  const rows = csvText
    .split(/\r?\n/)
    .map((line) => splitCsvLine(line))
    .filter((row) => row.some((cell) => cell.trim()))
  if (!rows.length) return []
  const headers = rows[0].map((header) => header.trim())
  return rows.slice(1).map((row) =>
    headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = row[index]?.trim() ?? ''
      return acc
    }, {})
  )
}

function splitCsvLine(line: string) {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const next = line[index + 1]
    if (char === '"' && quoted && next === '"') {
      current += '"'
      index += 1
      continue
    }
    if (char === '"') {
      quoted = !quoted
      continue
    }
    if (char === ',' && !quoted) {
      cells.push(current)
      current = ''
      continue
    }
    current += char
  }
  cells.push(current)
  return cells
}
