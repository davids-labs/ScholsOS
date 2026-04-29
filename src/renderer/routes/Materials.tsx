import React from 'react'
import { FilePlus2, Pin } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { Material } from '@shared/types'
import AiExplainCopy from '../components/AiExplainCopy'

export default function Materials() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<Material>('resource_attachments'), [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Vault" title="Materials vault">
        <div className="flex items-center gap-2">
          <button className="button-primary" onClick={() => api.materials.chooseAndImport().then(reload)}>
            <FilePlus2 size={14} />
            Import Files
          </button>
          <AiExplainCopy entity="materials_manifest" label="Explain materials import" />
        </div>
      </PageHeader>
      <div className="panel overflow-hidden">
        <table className="dense-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Type</th>
              <th>Linked object</th>
              <th>Hash</th>
              <th>Size</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((item) => (
              <tr key={item.id}>
                <td className="font-medium text-ghost-100">{item.original_filename ?? item.title}</td>
                <td>{item.mime_type ?? item.material_type ?? '-'}</td>
                <td>{item.linked_entity_type ? `${item.linked_entity_type}:${item.linked_entity_id}` : 'Unlinked'}</td>
                <td className="font-mono text-[11px] text-ghost-500">{item.hash?.slice(0, 12) ?? '-'}</td>
                <td>{item.size_bytes ? `${Math.round(item.size_bytes / 1024)} KB` : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            <div>
              <Pin size={20} className="mx-auto mb-3" />
              Import PDFs, screenshots, external AI outputs, notes, and solution sheets. Files are copied into the workspace.
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
