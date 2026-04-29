import React from 'react'
import { Archive, ClipboardCopy, FolderOpen, GitBranch, Upload } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import AiExplainCopy from '../components/AiExplainCopy'
import { ImportEntity } from '@shared/types'

const importEntities: ImportEntity[] = [
  'papers',
  'source_documents',
  'topic_nodes',
  'techniques',
  'questions',
  'drill_items',
  'derivations',
  'attempts',
  'errors',
  'materials_manifest'
]

export default function Settings() {
  const workspace = useAsyncData(() => api.workspace.get(), [])
  const templates = useAsyncData(() => api.imports.templates(), [])
  const [entity, setEntity] = React.useState<ImportEntity>('questions')
  const [csvText, setCsvText] = React.useState('')
  const [report, setReport] = React.useState<unknown>(null)
  const [remote, setRemote] = React.useState('')

  if (workspace.loading || templates.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Settings" title="Workspace, imports, backups, and Git sync">
        <button className="button" onClick={() => api.workspace.reveal()}>
          <FolderOpen size={14} />
          Reveal Workspace
        </button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-5">
          <div className="text-sm font-semibold text-ghost-100">Workspace</div>
          <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 font-mono text-[12px] text-ghost-300">
            {workspace.data?.path}
          </div>
          <div className="mt-3 text-sm text-ghost-400">
            Storage mode: <span className="text-ghost-100">{workspace.data?.storage_mode}</span>. The app writes local data immediately and writes append-only events for Git sync/rebuild.
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <GitBranch size={16} />
            Dedicated workspace repo
          </div>
          <input
            className="input mt-4 w-full"
            placeholder="git@github.com:you/private-schols-workspace.git"
            value={remote}
            onChange={(event) => setRemote(event.target.value)}
          />
          <div className="mt-3 flex gap-2">
            <button className="button" onClick={() => api.sync.configureRemote(remote).then(workspace.reload)}>
              Save Remote
            </button>
            <button className="button-primary" onClick={() => api.sync.run().then(setReport)}>
              Sync Now
            </button>
          </div>
        </div>

        <div className="panel p-5 xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-ghost-100">CSV / JSON imports</div>
              <div className="mt-1 text-[12px] text-ghost-500">
                Top priority workflow: paste CSV, preview if needed, import with duplicate detection and pre-import backup.
              </div>
            </div>
              <div className="flex items-center gap-2">
                <button className="button" onClick={() => api.imports.chooseCsvAndImport(entity).then(setReport)}>
                  <Upload size={14} />
                  Choose CSV
                </button>
                <AiExplainCopy entity={entity} />
              </div>
          </div>
          <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
              <div>
                <label className="block text-[12px] text-ghost-400">Import type</label>
                <select className="select mt-1 w-full" value={entity} onChange={(event) => setEntity(event.target.value as ImportEntity)}>
                  {importEntities.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
                <div className="mt-3">
                  <div className="flex items-center gap-2">
                    <button className="button w-full" onClick={() => api.imports.importCsv(entity, csvText).then(setReport)}>
                      Import pasted CSV
                    </button>
                    <AiExplainCopy entity={entity} />
                  </div>
                  <button className="button mt-2 w-full" onClick={() => api.imports.previewCsv(entity, csvText).then(setReport)}>
                    Preview pasted CSV
                  </button>
                </div>
              </div>
            <textarea
              className="textarea min-h-[220px] w-full font-mono"
              placeholder="Paste CSV here..."
              value={csvText}
              onChange={(event) => setCsvText(event.target.value)}
            />
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-4 text-sm font-semibold text-ghost-100">Templates</div>
          <div className="grid gap-2">
            {templates.data?.map((template) => (
              <button
                key={template.name}
                className="button justify-start"
                onClick={async () => {
                  const content = await api.imports.templateContent(template.name)
                  await navigator.clipboard.writeText(content.content)
                  setReport({ copied: template.name })
                }}
              >
                <ClipboardCopy size={14} />
                {template.name}
              </button>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <Archive size={16} />
            Backups
          </div>
          <div className="flex gap-2">
            <button className="button" onClick={() => api.backup.createSnapshot('manual').then(setReport)}>
              Create Snapshot
            </button>
            <button
              className="button"
              onClick={async () => {
                const json = await api.backup.exportFull()
                await navigator.clipboard.writeText(json)
                setReport({ exportedToClipboard: true })
              }}
            >
              Copy Full JSON
            </button>
          </div>
          <pre className="mt-4 max-h-[300px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-400">
            {report ? JSON.stringify(report, null, 2) : 'Reports appear here.'}
          </pre>
        </div>
      </div>
    </section>
  )
}
