import React from 'react'
import { Check, Flame, X } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, QuickCreate, StatusBadge } from '../components'
import { LatexText } from '../LatexText'
import { DrillItem } from '@shared/types'

export default function Drills() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<DrillItem>('drill_items'), [])
  const due = useAsyncData(() => api.drills.morningKillTest() as Promise<DrillItem[]>, [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Proof Layer" title="Morning Kill Test and drill bank">
        <QuickCreate
          title="New Drill"
          fields={[
            { name: 'prompt', label: 'Prompt', type: 'textarea' },
            { name: 'answer', label: 'Answer', type: 'textarea' },
            { name: 'drill_type', label: 'Type', type: 'select', options: ['flash', 'formula_recall', 'derivation_step', 'classify_question', 'fbd_setup'] },
            { name: 'target_seconds', label: 'Target seconds', type: 'number' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('drill_items', values)
            await reload()
            await due.reload()
          }}
        />
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
        <div className="panel p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <Flame size={16} className="text-amber-300" />
            Next 5 due
          </div>
          <div className="space-y-2">
            {due.data?.map((item) => (
              <div key={item.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
                <div className="text-sm font-medium text-ghost-100">
                  <LatexText>{item.prompt}</LatexText>
                </div>
                {item.answer ? (
                  <div className="mt-2 text-[12px] leading-5 text-ghost-500">
                    <LatexText>{item.answer}</LatexText>
                  </div>
                ) : null}
                <div className="mt-3 flex gap-2">
                  <button className="button-primary" onClick={() => api.drills.submitResult(item.id, 'pass').then(due.reload).then(reload)}>
                    <Check size={14} /> Pass
                  </button>
                  <button className="button" onClick={() => api.drills.submitResult(item.id, 'shaky').then(due.reload).then(reload)}>
                    Shaky
                  </button>
                  <button className="button-danger" onClick={() => api.drills.submitResult(item.id, 'fail').then(due.reload).then(reload)}>
                    <X size={14} /> Fail
                  </button>
                </div>
              </div>
            ))}
            {!due.data?.length ? <div className="text-sm text-ghost-500">No due drills. Import drill_items.csv.</div> : null}
          </div>
        </div>

        <div className="panel overflow-hidden">
          <table className="dense-table">
            <thead>
              <tr>
                <th>Prompt</th>
                <th>Type</th>
                <th>Next due</th>
                <th>Streak</th>
                <th>Last</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data ?? []).map((item) => (
                <tr key={item.id}>
                  <td className="max-w-[520px] font-medium text-ghost-100">
                    <LatexText>{item.prompt}</LatexText>
                  </td>
                  <td>{item.drill_type}</td>
                  <td>{item.next_due_at ?? '-'}</td>
                  <td>{item.streak ?? 0}</td>
                  <td>{item.last_result ?? '-'}</td>
                  <td><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
