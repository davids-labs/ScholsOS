import React from 'react'
import { Archive, ExternalLink, FilePlus2, FolderOpen, Link2, Maximize2, Pin, Trash2, X } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { LinkedType, PaperTree, VaultMaterial, VaultTopic } from '@shared/types'

const FOLDERS = ['All', 'Past Papers', 'Screenshots', 'Notes', 'Solutions', 'Generated', 'Unlinked'] as const
type Folder = (typeof FOLDERS)[number]

export default function Materials() {
  const materials = useAsyncData(() => api.materials.listForContext({}) as Promise<VaultMaterial[]>, [])
  const topics = useAsyncData(() => api.vault.topics(), [])
  const tree = useAsyncData(() => api.vault.paperTree({}), [])
  const [folder, setFolder] = React.useState<Folder>('All')
  const [selected, setSelected] = React.useState<VaultMaterial | null>(null)
  const [fullscreen, setFullscreen] = React.useState(false)

  if (materials.loading || topics.loading || tree.loading) return <LoadingState />
  if (materials.error) return <div className="page"><ErrorState message={materials.error} /></div>

  const items = materials.data ?? []
  const visible = folder === 'All' ? items : items.filter((item) => folderForMaterial(item) === folder)

  return (
    <section className="page">
      <PageHeader eyebrow="Materials" title="Vault folders">
        <button className="button-primary" onClick={() => api.materials.chooseAndImport().then(materials.reload)}>
          <FilePlus2 size={14} />
          Import <kbd>I</kbd>
        </button>
      </PageHeader>

      <div className="mb-4 grid gap-3 md:grid-cols-4 2xl:grid-cols-7">
        {FOLDERS.map((name) => (
          <button
            key={name}
            className={folder === name ? 'linear-card p-4 text-left ring-1 ring-ghost-100' : 'linear-card p-4 text-left'}
            onClick={() => setFolder(name)}
          >
            <div className="chrome-label">{name}</div>
            <div className="mt-2 font-mono text-xl font-semibold text-ghost-100">
              {name === 'All' ? items.length : items.filter((item) => folderForMaterial(item) === name).length}
            </div>
          </button>
        ))}
      </div>

      <div className="grid min-h-[640px] gap-4 xl:grid-cols-[360px_1fr]">
        <div className="linear-card overflow-hidden">
          <div className="panel-header">
            <div className="chrome-label">{folder}</div>
          </div>
          <div className="max-h-[700px] overflow-auto p-2">
            {visible.map((item) => (
              <button
                key={item.id}
                className={selected?.id === item.id ? 'w-full rounded-md bg-ghost-850 p-3 text-left' : 'w-full rounded-md p-3 text-left hover:bg-ghost-850'}
                onClick={() => setSelected(item)}
              >
                <div className="flex items-center gap-2">
                  <FolderOpen size={14} className="text-ghost-500" />
                  <div className="truncate text-sm font-medium text-ghost-100">{item.title}</div>
                </div>
                <div className="mt-1 truncate text-[12px] text-ghost-500">
                  {item.material_type} / {linkLabel(item)}
                </div>
              </button>
            ))}
            {!visible.length ? (
              <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
                <div>
                  <Pin size={20} className="mx-auto mb-3" />
                  Import PDFs, screenshots, notes, and solution sheets.
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="linear-card p-4">
          {selected ? (
            <div className="space-y-4">
              <MaterialToolbar
                material={selected}
                topics={(topics.data as VaultTopic[] | null) ?? []}
                questions={(tree.data as PaperTree | null)?.questions ?? []}
                onFullscreen={() => setFullscreen(true)}
                onChanged={async () => {
                  await materials.reload()
                  setSelected(null)
                }}
              />
              <MaterialViewer material={selected} />
            </div>
          ) : (
            <div className="grid min-h-[520px] place-items-center text-sm text-ghost-500">Select a material to preview and link it.</div>
          )}
        </div>
      </div>
      {fullscreen && selected ? (
        <div className="fixed inset-0 z-50 bg-ghost-950 p-4">
          <div className="mb-3 flex items-center gap-3 border-b border-ghost-800 pb-3">
            <div className="min-w-0 flex-1 truncate text-sm font-semibold text-ghost-100">{selected.title}</div>
            <button className="button" onClick={() => api.materials.openPath(selected.id)}>
              <ExternalLink size={14} />
              Open
            </button>
            <button className="icon-button" onClick={() => setFullscreen(false)} aria-label="Close fullscreen material">
              <X size={16} />
            </button>
          </div>
          <div className="h-[calc(100vh-76px)] overflow-auto">
            <MaterialViewer material={selected} fullscreen />
          </div>
        </div>
      ) : null}
    </section>
  )
}

function MaterialToolbar({
  material,
  topics,
  questions,
  onFullscreen,
  onChanged
}: {
  material: VaultMaterial
  topics: VaultTopic[]
  questions: PaperTree['questions']
  onFullscreen: () => void
  onChanged: () => Promise<void>
}) {
  const [title, setTitle] = React.useState(material.title)
  const [linkedType, setLinkedType] = React.useState<LinkedType>('question')
  const [linkedId, setLinkedId] = React.useState('')

  React.useEffect(() => {
    setTitle(material.title)
  }, [material.id, material.title])

  async function saveTitle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await api.entities.update(tableForMaterial(material), material.id, { title })
    await onChanged()
  }

  async function linkMaterial() {
    if (!linkedId) return
    await api.materials.link({ material_id: material.id, linked_type: linkedType, linked_id: linkedId })
    await api.entities.update(tableForMaterial(material), material.id, directLinkPatch(linkedType, linkedId))
    await onChanged()
  }

  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <form className="flex gap-2" onSubmit={saveTitle}>
        <input className="input min-w-0 flex-1" value={title} onChange={(event) => setTitle(event.target.value)} />
        <button className="button" type="submit">Rename</button>
        <button className="button" type="button" onClick={() => api.materials.openPath(material.id)}>
          <ExternalLink size={14} />
          Open
        </button>
        <button className="button" type="button" onClick={onFullscreen}>
          <Maximize2 size={14} />
          Fullscreen <kbd>F</kbd>
        </button>
        <button
          className="button-danger"
          type="button"
          onClick={async () => {
            await api.entities.archive(tableForMaterial(material), material.id)
            await onChanged()
          }}
        >
          <Trash2 size={14} />
          Delete
        </button>
      </form>

      <div className="mt-3 grid gap-2 md:grid-cols-[140px_1fr_auto]">
        <select className="select" value={linkedType} onChange={(event) => setLinkedType(event.target.value as LinkedType)}>
          <option value="question">question</option>
          <option value="topic">topic</option>
          <option value="paper">paper</option>
        </select>
        <select className="select" value={linkedId} onChange={(event) => setLinkedId(event.target.value)}>
          <option value="">choose target</option>
          {linkedType === 'question'
            ? questions.map((question) => (
                <option key={question.id} value={question.id}>
                  P{question.paper_number} / {question.year ?? question.collection_name ?? question.source_type} / Q{question.question_number}{question.subquestion ?? ''}
                </option>
              ))
            : null}
          {linkedType === 'topic'
            ? topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.topic_name}
                </option>
              ))
            : null}
          {linkedType === 'paper'
            ? [1, 2, 3].map((paper) => (
                <option key={paper} value={String(paper)}>
                  Paper {paper}
                </option>
              ))
            : null}
        </select>
        <button className="button-primary" onClick={linkMaterial}>
          <Link2 size={14} />
          Link <kbd>L</kbd>
        </button>
      </div>
    </div>
  )
}

function MaterialViewer({ material, fullscreen }: { material: VaultMaterial; fullscreen?: boolean }) {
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
    return <img src={data.dataUrl} alt={material.title} className={fullscreen ? 'max-h-none w-full rounded-md border border-ghost-800 object-contain' : 'max-h-[720px] w-full rounded-md border border-ghost-800 object-contain'} />
  }
  if (data.mimeType === 'application/pdf') {
    const previewSrc = data.filePath ? filePathToUrl(data.filePath) : data.dataUrl
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">
          <Archive size={14} />
          If the embedded PDF is blank in Electron, open it externally.
          <button className="button ml-auto" onClick={() => api.materials.openPath(material.id)}>
            <ExternalLink size={14} />
            Open PDF
          </button>
        </div>
        <object title={material.title} data={previewSrc} type="application/pdf" className={fullscreen ? 'h-[calc(100vh-130px)] w-full rounded-md border border-ghost-800 bg-white' : 'h-[720px] w-full rounded-md border border-ghost-800 bg-white'}>
          <iframe title={material.title} src={previewSrc} className={fullscreen ? 'h-[calc(100vh-130px)] w-full rounded-md border border-ghost-800 bg-white' : 'h-[720px] w-full rounded-md border border-ghost-800 bg-white'} />
        </object>
      </div>
    )
  }
  if (data.mimeType.startsWith('text/') || material.material_type === 'markdown' || material.material_type === 'latex') {
    const decoded = decodeTextDataUrl(data.dataUrl)
    return (
      <div className="rounded-md border border-ghost-800 bg-ghost-950 p-4 text-sm leading-6 text-ghost-300">
        <LatexText>{decoded}</LatexText>
      </div>
    )
  }
  return <div className="text-sm text-ghost-500">Preview unavailable for {data.mimeType}. Use Open above.</div>
}

function folderForMaterial(material: VaultMaterial): Folder {
  const path = String(material.file_path ?? '').toLowerCase()
  const title = material.title.toLowerCase()
  if (material.question_id || path.includes('screenshots')) return 'Screenshots'
  if (path.includes('papers') || title.includes('paper') || material.material_type === 'pdf') return 'Past Papers'
  if (path.includes('solutions') || title.includes('solution')) return 'Solutions'
  if (path.includes('ai_outputs') || title.includes('generated')) return 'Generated'
  if (!material.question_id && !material.topic_id && !material.paper_number) return 'Unlinked'
  return 'Notes'
}

function linkLabel(material: VaultMaterial) {
  if (material.question_id) return `question:${material.question_id}`
  if (material.topic_id) return `topic:${material.topic_id}`
  if (material.paper_number) return `paper:${material.paper_number}`
  return 'unlinked'
}

function tableForMaterial(material: VaultMaterial) {
  if (material.id.startsWith('ATTACH') || material.file_path?.includes('materials/')) return 'resource_attachments'
  return 'materials'
}

function directLinkPatch(linkedType: LinkedType, linkedId: string) {
  if (linkedType === 'question') return { linked_entity_type: 'question', linked_entity_id: linkedId, question_id: linkedId }
  if (linkedType === 'topic') return { linked_entity_type: 'topic', linked_entity_id: linkedId, topic_id: linkedId }
  if (linkedType === 'paper') return { linked_entity_type: 'paper', linked_entity_id: linkedId, paper_number: Number(linkedId) }
  return { linked_entity_type: linkedType, linked_entity_id: linkedId }
}

function decodeTextDataUrl(dataUrl: string) {
  const [, base64] = dataUrl.split(',')
  try {
    return atob(base64)
  } catch {
    return ''
  }
}

function filePathToUrl(filePath: string) {
  return `file:///${filePath.replace(/\\/g, '/').replace(/^\/+/, '')}`
}
