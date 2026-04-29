import React from 'react'
import { Check, Merge, Tag } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, StatusBadge } from '../components'
import { Question } from '@shared/types'

export default function Triage() {
  const { data, loading, error, reload } = useAsyncData(
    () => api.entities.list<Question>('questions', { status: 'Triage' }),
    []
  )

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Inbox" title="Triage imported work">
        <button className="button" onClick={reload}>Refresh</button>
      </PageHeader>
      <div className="panel overflow-hidden">
        <table className="dense-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Missing</th>
              <th>Source</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((question) => {
              const missing = [
                !question.topic_tags?.length && 'topic',
                !question.technique_tags?.length && 'technique',
                !question.difficulty && 'difficulty',
                !question.estimated_minutes && 'time'
              ].filter(Boolean)
              return (
                <tr key={question.id}>
                  <td className="font-medium text-ghost-100">{question.title}</td>
                  <td>{missing.join(', ') || 'Ready'}</td>
                  <td>{question.source_document_id ?? '-'}</td>
                  <td><StatusBadge status={question.status} /></td>
                  <td>
                    <button
                      className="button"
                      onClick={() =>
                        api.entities
                          .update('questions', question.id, { status: 'Ready', priority: question.priority ?? 'P2' })
                          .then(reload)
                      }
                    >
                      <Check size={14} />
                      Mark Ready
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!data?.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            <div>
              <Tag size={20} className="mx-auto mb-3" />
              No triage items. Imported questions with complete tags land directly in Ready.
              <div className="mt-3 flex justify-center gap-2">
                <span className="badge badge-muted"><Merge size={12} className="mr-1" /> Duplicates are handled during import</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
