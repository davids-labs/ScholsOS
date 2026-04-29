import React from 'react'
import { FileText } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, QuickCreate, StatusBadge } from '../components'

type FoundingDoc = {
  id: string
  title: string
  topic_node_id: string
  markdown_path?: string
  status?: string
  quality_score?: number
  updated_at: string
}

export default function FoundingDocs() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<FoundingDoc>('founding_documents'), [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Vault" title="Founding documents">
        <QuickCreate
          title="New Founding Doc"
          fields={[
            { name: 'title', label: 'Title' },
            { name: 'topic_node_id', label: 'Topic node ID' },
            { name: 'markdown_path', label: 'Workspace markdown path' },
            { name: 'status', label: 'Status', type: 'select', options: ['Missing', 'Draft', 'Usable', 'Gold', 'Needs Repair'] }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('founding_documents', values)
            await reload()
          }}
        />
      </PageHeader>
      <div className="panel overflow-hidden">
        <table className="dense-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Topic</th>
              <th>Status</th>
              <th>Quality</th>
              <th>Path</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((doc) => (
              <tr key={doc.id}>
                <td className="font-medium text-ghost-100">{doc.title}</td>
                <td>{doc.topic_node_id}</td>
                <td><StatusBadge status={doc.status} /></td>
                <td>{doc.quality_score ?? 1}/5</td>
                <td>{doc.markdown_path ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            <div>
              <FileText size={20} className="mx-auto mb-3" />
              Use the template in Settings to create external-AI-assisted founding docs, then import the markdown path.
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
