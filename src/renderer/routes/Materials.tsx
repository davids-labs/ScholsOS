import React from 'react'
import { FilePlus2, Pin } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { VaultMaterial } from '@shared/types'

export default function Materials() {
  const materials = useAsyncData(() => api.materials.listForContext({}) as Promise<VaultMaterial[]>, [])
  const [selected, setSelected] = React.useState<VaultMaterial | null>(null)

  if (materials.loading) return <LoadingState />
  if (materials.error) return <div className="page"><ErrorState message={materials.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Materials" title="Inline vault viewer">
        <button className="button-primary" onClick={() => api.materials.chooseAndImport().then(materials.reload)}>
          <FilePlus2 size={14} />
          Import Files
        </button>
      </PageHeader>

      <div className="grid min-h-[640px] gap-4 xl:grid-cols-[360px_1fr]">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div className="text-sm font-semibold text-ghost-100">Files</div>
          </div>
          <div className="max-h-[700px] overflow-auto p-2">
            {(materials.data ?? []).map((item) => (
              <button
                key={item.id}
                className={selected?.id === item.id ? 'w-full rounded-md bg-ghost-800 p-3 text-left' : 'w-full rounded-md p-3 text-left hover:bg-ghost-850'}
                onClick={() => setSelected(item)}
              >
                <div className="text-sm font-medium text-ghost-100">{item.title}</div>
                <div className="mt-1 text-[12px] text-ghost-500">{item.material_type} / {item.question_id ?? item.topic_id ?? item.subject_id ?? 'unlinked'}</div>
              </button>
            ))}
            {!materials.data?.length ? (
              <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
                <div>
                  <Pin size={20} className="mx-auto mb-3" />
                  Import PDFs, screenshots, notes, and solution sheets.
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="panel p-4">
          {selected ? <MaterialViewer material={selected} /> : <div className="grid min-h-[520px] place-items-center text-sm text-ghost-500">Select a material to preview it.</div>}
        </div>
      </div>
    </section>
  )
}

function MaterialViewer({ material }: { material: VaultMaterial }) {
  const preview = useAsyncData(() => material.file_path ? api.materials.readDataUrl(material.id) : Promise.resolve(null), [material.id, material.file_path])

  if (!material.file_path && material.url) {
    return (
      <div>
        <div className="mb-3 text-lg font-semibold text-ghost-100">{material.title}</div>
        <a className="button-primary" href={material.url}>Open URL</a>
      </div>
    )
  }

  if (preview.loading) return <LoadingState />
  if (preview.error) return <ErrorState message={preview.error} />
  const data = preview.data
  if (!data) return <div className="text-sm text-ghost-500">No local preview available.</div>

  if (data.mimeType.startsWith('image/')) {
    return <img src={data.dataUrl} alt={material.title} className="max-h-[720px] w-full rounded-md border border-ghost-800 object-contain" />
  }
  if (data.mimeType === 'application/pdf') {
    return <iframe title={material.title} src={data.dataUrl} className="h-[720px] w-full rounded-md border border-ghost-800" />
  }
  if (data.mimeType.startsWith('text/') || material.material_type === 'markdown' || material.material_type === 'latex') {
    const decoded = decodeTextDataUrl(data.dataUrl)
    return (
      <div className="rounded-md border border-ghost-800 bg-ghost-950 p-4 text-sm leading-6 text-ghost-300">
        <LatexText>{decoded}</LatexText>
      </div>
    )
  }
  return <div className="text-sm text-ghost-500">Preview unavailable for {data.mimeType}. Open externally from the workspace folder.</div>
}

function decodeTextDataUrl(dataUrl: string) {
  const [, base64] = dataUrl.split(',')
  try {
    return atob(base64)
  } catch {
    return ''
  }
}
