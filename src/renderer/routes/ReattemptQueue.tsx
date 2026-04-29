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
      <PageHeader eyebrow="Reattempts" title="Questions that earned another pass" />
      <div className="grid gap-3">
        {items.map((item) => (
          <div key={item.question.id} className="panel flex flex-wrap items-center gap-4 p-4">
            <div className="grid h-12 w-12 place-items-center rounded-md border border-ghost-800 bg-ghost-950 font-mono text-sm text-ghost-100">
              Q{item.question.question_number}{item.question.subquestion ?? ''}
            </div>
            <div className="min-w-[260px] flex-1">
              <div className="text-sm font-semibold text-ghost-100">{item.question.source_ref ?? `Paper ${item.question.paper_number}`}</div>
              <div className="mt-1 text-[12px] text-ghost-500">{item.reason}</div>
              <div className="mt-1 text-[12px] text-ghost-600">Error tally {item.error_count} / Last result {item.last_result ?? 'none'} / Due {item.due_at ?? 'now'}</div>
            </div>
            <Link className="button" to={`/questions/${item.question.id}`}>Open Question</Link>
            <button
              className="button-primary"
              onClick={async () => {
                await api.activeWork.startQuestion({ question_id: item.question.id })
                window.dispatchEvent(new Event('schols-active-work-changed'))
              }}
            >
              <Play size={14} />
              Start Timer
            </button>
            <button
              className="button"
              disabled={!item.error_id}
              onClick={() => api.reattempts.snooze({ error_id: item.error_id, reattempt_due_at: tomorrow() }).then(queue.reload)}
            >
              <Clock size={14} />
              Snooze
            </button>
          </div>
        ))}
        {!items.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Nothing is due. Failed, shaky, abandoned attempts and due error tallies will appear here.
          </div>
        ) : null}
      </div>
    </section>
  )
}

function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toISOString().slice(0, 10)
}
