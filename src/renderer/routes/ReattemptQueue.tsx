import React from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, StatusBadge } from '../components'
import { Question } from '@shared/types'

const priorityRank: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3, P4: 4 }

export default function ReattemptQueue() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<Question>('questions'), [])

  const queue = React.useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return (data ?? [])
      .filter((question) => question.status === 'Reattempt Due' || (question.retest_due_at && question.retest_due_at <= today))
      .sort(
        (a, b) =>
          (priorityRank[a.priority ?? 'P2'] ?? 2) - (priorityRank[b.priority ?? 'P2'] ?? 2) ||
          String(a.retest_due_at ?? '').localeCompare(String(b.retest_due_at ?? ''))
      )
  }, [data])

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Views" title="Reattempt queue">
        <button className="button" onClick={reload}>
          <RotateCcw size={14} />
          Refresh
        </button>
      </PageHeader>

      <div className="panel overflow-hidden">
        <table className="dense-table">
          <thead>
            <tr>
              <th>Priority</th>
              <th>Question</th>
              <th>Paper</th>
              <th>Topic</th>
              <th>Due</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((question) => (
              <tr key={question.id}>
                <td><PriorityBadge priority={question.priority} /></td>
                <td className="font-medium text-ghost-100">{question.title}</td>
                <td>P{question.paper_number} {question.year ?? ''}</td>
                <td>{question.topic_tags?.join(', ') || question.topic_family || 'Needs tag'}</td>
                <td>{question.retest_due_at ?? 'now'}</td>
                <td><StatusBadge status={question.status} /></td>
                <td>
                  <button
                    className="button-primary"
                    onClick={async () => {
                      const sessionBundle = await api.sessions.start({
                        title: `Reattempt ${question.title}`,
                        session_type: 'Reattempt',
                        planned_duration_minutes: question.estimated_minutes ?? 25,
                        question_id: question.id,
                        timer_mode: 'countdown',
                        focus_strictness: 'strict'
                      }) as { session?: { id: string } }
                      await api.attempts.start({
                        question_id: question.id,
                        session_id: sessionBundle.session?.id,
                        mode: 'reattempt'
                      })
                      await reload()
                    }}
                  >
                    <Play size={14} />
                    Start
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!queue.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            No retests are due. The queue wakes up automatically when errors are logged or marks fall below the floor.
          </div>
        ) : null}
      </div>
    </section>
  )
}
