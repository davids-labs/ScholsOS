import React from 'react'
import { BarChart3 } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'

type Analytics = {
  byPaper: Array<{ paperNumber: number; questions: number; attempts: number; errors: number; latestScore: number | null }>
  errorTypes: Record<string, number>
  weakPaper?: { label: string; health: number; reason: string }
}

export default function Progress() {
  const { data, loading, error } = useAsyncData(() => api.analytics.progress() as Promise<Analytics>, [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Analytics" title="Progress that leads back to action" />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <BarChart3 size={16} />
              Paper floor monitor
            </div>
          </div>
          <table className="dense-table">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Questions</th>
                <th>Attempts</th>
                <th>Open errors</th>
                <th>Latest score</th>
              </tr>
            </thead>
            <tbody>
              {data?.byPaper.map((paper) => (
                <tr key={paper.paperNumber}>
                  <td>Paper {paper.paperNumber}</td>
                  <td>{paper.questions}</td>
                  <td>{paper.attempts}</td>
                  <td>{paper.errors}</td>
                  <td>{paper.latestScore ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel p-5">
          <div className="text-sm font-semibold text-ghost-100">Error concentration</div>
          <div className="mt-4 space-y-2">
            {Object.entries(data?.errorTypes ?? {}).map(([type, count]) => (
              <div key={type}>
                <div className="mb-1 flex justify-between text-[12px] text-ghost-400">
                  <span>{type}</span>
                  <span>{count}</span>
                </div>
                <div className="h-2 rounded bg-ghost-800">
                  <div className="h-2 rounded bg-red-300" style={{ width: `${Math.min(100, count * 12)}%` }} />
                </div>
              </div>
            ))}
            {!Object.keys(data?.errorTypes ?? {}).length ? <div className="text-sm text-ghost-500">No errors logged yet.</div> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
