import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Clock, Play, Wrench } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ReattemptItem } from '@shared/types'

export default function ReattemptQueue() {
  const navigate = useNavigate()
  const queue = useAsyncData(() => api.reattempts.list(), [])
  const [expanded, setExpanded] = React.useState<string | null>(null)

  if (queue.loading) return <LoadingState />
  if (queue.error) return <div className="page"><ErrorState message={queue.error} /></div>

  const items = (queue.data as ReattemptItem[] | null) ?? []
  const todayKey = today()
  const critical = items.filter((item) => item.due_at && item.due_at < todayKey)
  const dueToday = items.filter((item) => !item.due_at || item.due_at === todayKey)
  const upcoming = items.filter((item) => item.due_at && item.due_at > todayKey)

  async function start(item: ReattemptItem) {
    await api.activeWork.startQuestion({ question_id: item.question.id })
    window.dispatchEvent(new Event('schols-active-work-changed'))
    navigate(`/questions/${item.question.id}`)
  }

  async function snooze(item: ReattemptItem, days: number) {
    if (!item.error_id) return
    await api.reattempts.snooze({ error_id: item.error_id, reattempt_due_at: addDays(days) })
    await queue.reload()
  }

  async function clearUpcoming() {
    const targets = upcoming.filter((item) => item.error_id)
    await Promise.all(targets.map((item) => api.reattempts.snooze({ error_id: item.error_id, reattempt_due_at: item.due_at })))
    await queue.reload()
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Reattempt Queue" title="Repair and retest" />

      <QueueSection
        title="Critical — Overdue"
        items={critical}
        expanded={expanded}
        onToggle={setExpanded}
        onStart={start}
        onSnooze={(item) => snooze(item, 2)}
      />

      <QueueSection
        title="Due Today"
        items={dueToday}
        expanded={expanded}
        onToggle={setExpanded}
        onStart={start}
        onSnooze={(item) => snooze(item, 2)}
      />

      <QueueSection
        title="Upcoming"
        items={upcoming}
        expanded={expanded}
        onToggle={setExpanded}
        onStart={start}
        onSnooze={(item) => snooze(item, 2)}
        actionLabel="Clear upcoming"
        onAction={clearUpcoming}
      />
    </section>
  )
}

function QueueSection({
  title,
  items,
  expanded,
  onToggle,
  onStart,
  onSnooze,
  actionLabel,
  onAction
}: {
  title: string
  items: ReattemptItem[]
  expanded: string | null
  onToggle: (id: string | null) => void
  onStart: (item: ReattemptItem) => void
  onSnooze: (item: ReattemptItem) => void
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <section className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <div className="chrome-label">{title} ({items.length})</div>
        {actionLabel && onAction ? (
          <button className="button" onClick={onAction}>{actionLabel}</button>
        ) : null}
      </div>
      <div className="rounded-md border border-ghost-800 bg-ghost-900">
        <div className="min-w-[980px]">
          <div className="grid grid-cols-[78px_minmax(220px,1fr)_minmax(240px,1.2fr)_110px_260px] gap-3 border-b border-ghost-800 px-4 py-2 text-[11px] font-semibold uppercase text-ghost-500">
            <div>Priority</div>
            <div>Question</div>
            <div>Reason</div>
            <div>Due</div>
            <div>Action</div>
          </div>
          {items.map((item) => {
            const isOpen = expanded === item.question.id
            return (
              <React.Fragment key={item.question.id}>
                <div className="grid grid-cols-[78px_minmax(220px,1fr)_minmax(240px,1.2fr)_110px_260px] items-center gap-3 border-b border-ghost-800 px-4 py-3 last:border-b-0 hover:bg-ghost-850">
                  <div className={priorityClass(item)}>{priorityLabel(item)}</div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ghost-100">
                      {item.question.source_ref ?? `Paper ${item.question.paper_number}`} / Q{item.question.question_number}{item.question.subquestion ?? ''}
                    </div>
                    <div className="mt-1 truncate text-[12px] text-ghost-500">{item.last_result ?? 'unmarked'} · tally x{item.error_count}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] text-ghost-200">Reason: {item.reason}</div>
                    <div className="mt-1 truncate text-[12px] text-ghost-500">{item.question.topic_id ?? 'untagged topic'}</div>
                  </div>
                  <div className={daysOverdue(item.due_at) > 0 ? 'font-mono text-[12px] text-red-200' : 'font-mono text-[12px] text-ghost-500'}>
                    {item.due_at ?? 'today'}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button className="button" onClick={() => onToggle(isOpen ? null : item.question.id)}>
                      <ChevronDown size={14} />
                    </button>
                    <Link className="button" to={`/questions/${item.question.id}`}>Open <kbd>Enter</kbd></Link>
                    <button className="button-primary" onClick={() => onStart(item)}>
                      <Play size={14} />
                      Start <kbd>S</kbd>
                    </button>
                    <button className="button" disabled={!item.error_id} onClick={() => onSnooze(item)}>
                      <Clock size={14} />
                      Snooze
                    </button>
                  </div>
                </div>
                {isOpen ? (
                  <div className="border-b border-ghost-800 bg-ghost-950 px-4 py-4 text-[13px] text-ghost-200">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
                      <Wrench size={14} /> Repair Context
                    </div>
                    <div className="text-[12px] text-ghost-400">Error type: {item.error_type ?? 'unknown'}</div>
                    <div className="mt-2 text-[12px] text-ghost-500">{item.error_comment ?? 'No repair note logged yet.'}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link className="button" to={`/drills?topic=${item.question.topic_id ?? ''}`}>Run Repair Drills First</Link>
                      <Link className="button-primary" to={`/questions/${item.question.id}`}>Attempt Question Directly</Link>
                    </div>
                  </div>
                ) : null}
              </React.Fragment>
            )
          })}
          {!items.length ? (
            <div className="grid min-h-[160px] place-items-center text-center text-sm text-ghost-500">
              Nothing due here.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function priorityLabel(item: ReattemptItem) {
  if (daysOverdue(item.due_at) > 0 || item.error_count >= 3) return 'P0'
  if (item.error_count >= 2) return 'P1'
  return 'P2'
}

function priorityClass(item: ReattemptItem) {
  const priority = priorityLabel(item)
  if (priority === 'P0') return 'badge badge-p0 w-fit'
  if (priority === 'P1') return 'badge badge-p1 w-fit'
  return 'badge badge-muted w-fit'
}

function daysOverdue(value?: string) {
  if (!value) return 0
  const due = new Date(`${value}T00:00:00`).getTime()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((today.getTime() - due) / 86_400_000))
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function addDays(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}
