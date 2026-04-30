import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ErrorTally } from '@shared/types'

export default function Errors() {
  const errors = useAsyncData(() => api.errors.listTallies(), [])
  const [range, setRange] = React.useState<'today' | 'week' | 'all'>('week')

  const visible = React.useMemo(() => {
    const rows = (errors.data as ErrorTally[] | null) ?? []
    if (range === 'all') return rows
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - (range === 'today' ? 1 : 7))
    return rows.filter((item) => new Date(item.created_at).getTime() >= cutoff.getTime())
  }, [errors.data, range])

  if (errors.loading) return <LoadingState />
  if (errors.error) return <div className="page"><ErrorState message={errors.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Errors" title="Universal error tally">
        <select className="select" value={range} onChange={(event) => setRange(event.target.value as 'today' | 'week' | 'all')}>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="all">All</option>
        </select>
      </PageHeader>

      <div className="panel overflow-x-auto">
        <table className="dense-table min-w-[880px]">
          <thead>
            <tr>
              <th>Date</th>
              <th>Question</th>
              <th>Type</th>
              <th>Comment</th>
              <th>Count</th>
              <th>Reattempt</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>{item.created_at.slice(0, 10)}</td>
                <td><Link className="text-ghost-100 hover:underline" to={`/questions/${item.question_id}`}>{item.question_id}</Link></td>
                <td>{item.error_type}</td>
                <td>{item.comment}</td>
                <td>{item.count}</td>
                <td>{item.reattempt_due_at ?? '-'}</td>
                <td>
                  {!item.resolved_at ? (
                    <button className="button" onClick={() => api.errors.resolve(item.id).then(errors.reload)}>
                      <CheckCircle2 size={14} />
                      Clear
                    </button>
                  ) : (
                    <button className="button" onClick={() => api.errors.reopen(item.id).then(errors.reload)}>
                      Reopen
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length ? <div className="p-8 text-center text-sm text-ghost-500">No error tallies in this range.</div> : null}
      </div>
    </section>
  )
}
