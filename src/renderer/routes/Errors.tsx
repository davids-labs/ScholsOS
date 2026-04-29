import React from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, QuickCreate, StatusBadge } from '../components'
import { LatexText } from '../LatexText'
import { ERROR_TYPES, ErrorRecord } from '@shared/types'

export default function Errors() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<ErrorRecord>('errors'), [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Review" title="Error ledger">
        <QuickCreate
          title="Log Error"
          fields={[
            { name: 'question_id', label: 'Linked question ID' },
            { name: 'error_type', label: 'Error type', type: 'select', options: [...ERROR_TYPES] },
            { name: 'severity', label: 'Severity', type: 'select', options: ['low', 'medium', 'high', 'award_killer'] },
            { name: 'root_cause', label: 'Root cause', type: 'textarea' },
            { name: 'fix_action', label: 'Fix action', type: 'textarea' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('errors', values)
            await reload()
          }}
        />
      </PageHeader>

      <div className="panel overflow-hidden">
        <table className="dense-table">
          <thead>
            <tr>
              <th>Error</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Retest due</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="font-medium text-ghost-100">{item.error_type}</div>
                  <div className="mt-1 max-w-xl text-[12px] text-ghost-500">
                    <LatexText>{item.root_cause}</LatexText>
                  </div>
                </td>
                <td><PriorityBadge priority={item.priority} /></td>
                <td><StatusBadge status={item.status} /></td>
                <td>{item.retest_due_at ?? '-'}</td>
                <td>
                  {item.status === 'Resolved' ? (
                    <button className="button" onClick={() => api.errors.reopen(item.id).then(reload)}>
                      <RotateCcw size={14} /> Reopen
                    </button>
                  ) : (
                    <button
                      className="button"
                      onClick={async () => {
                        const reason = window.prompt('Resolution requires a linked retest attempt or an explicit override reason. What closed this error?')
                        if (!reason) return
                        await api.errors.resolve(item.id, undefined, reason)
                        await reload()
                      }}
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length ? <div className="p-8 text-center text-sm text-ghost-500">No errors yet. That only means no evidence has been logged.</div> : null}
      </div>
    </section>
  )
}
