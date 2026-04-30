import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, Play } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ReattemptItem } from '@shared/types'

export default function ReattemptQueue() {
  const queue = useAsyncData(() => api.reattempts.list(), [])

  if (queue.loading) return <LoadingState />
  if (queue.error) return <div className="page"><ErrorState message={queue.error} /></div>

  const items = (queue.data as ReattemptItem[] | null) ?? []

  return (
    <section className="page">
      <PageHeader eyebrow="Reattempt Queue" title="The Kill List" />
      <div className="overflow-hidden rounded-md border border-ghost-800 bg-ghost-900">
        <div className="grid grid-cols-[78px_minmax(220px,1fr)_minmax(240px,1.2fr)_110px_260px] gap-3 border-b border-ghost-800 px-4 py-2 text-[11px] font-semibold uppercase text-ghost-500">
          <div>Priority</div>
          <div>Question</div>
          <div>Reason</div>
          <div>Overdue</div>
          <div>Action</div>
        </div>
        {items.map((item) => (
          <div key={item.question.id} className="grid grid-cols-[78px_minmax(220px,1fr)_minmax(240px,1.2fr)_110px_260px] items-center gap-3 border-b border-ghost-800 px-4 py-3 last:border-b-0 hover:bg-ghost-850">
            <div className={priorityClass(item)}>
              {priorityLabel(item)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-ghost-100">
                {item.question.source_ref ?? `Paper ${item.question.paper_number}`} / Q{item.question.question_number}{item.question.subquestion ?? ''}
              </div>
              <div className="mt-1 truncate text-[12px] text-ghost-500">{item.last_result ?? 'unmarked'} / tally x{item.error_count}</div>
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] text-ghost-200">Reason: {item.reason}</div>
              <div className="mt-1 truncate text-[12px] text-ghost-500">{item.question.topic_id ?? 'untagged topic'}</div>
            </div>
            <div className={daysOverdue(item.due_at) > 0 ? 'font-mono text-[12px] text-red-200' : 'font-mono text-[12px] text-ghost-500'}>
              {daysOverdue(item.due_at) > 0 ? `${daysOverdue(item.due_at)}d` : 'now'}
            </div>
            <div className="flex justify-end gap-2">
              <Link className="button" to={`/questions/${item.question.id}`}>Open <kbd>Enter</kbd></Link>
              <button
                className="button-primary"
                onClick={async () => {
                  await api.activeWork.startQuestion({ question_id: item.question.id })
                  window.dispatchEvent(new Event('schols-active-work-changed'))
                }}
              >
                <Play size={14} />
                Start <kbd>S</kbd>
              </button>
              <button
                className="button"
                disabled={!item.error_id}
                onClick={() => api.reattempts.snooze({ error_id: item.error_id, reattempt_due_at: tomorrow() }).then(queue.reload)}
              >
                <Clock size={14} />
                <kbd>Z</kbd>
              </button>
            </div>
          </div>
        ))}
        {!items.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Queue zero.
          </div>
        ) : null}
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

function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toISOString().slice(0, 10)
}
