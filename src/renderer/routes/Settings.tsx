import React from 'react'
import { Archive, ClipboardCopy, Eye, FolderOpen, GitBranch, Upload } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ImportEntity } from '@shared/types'

const importEntities: ImportEntity[] = [
  'papers',
  'topics',
  'source_documents',
  'topic_nodes',
  'techniques',
  'questions',
  'drills',
  'drill_items',
  'derivations',
  'attempts',
  'errors',
  'error_tallies',
  'materials',
  'materials_manifest'
]

type SettingsTab = 'preferences' | 'data'

export default function Settings() {
  const workspace = useAsyncData(() => api.workspace.get(), [])
  const templates = useAsyncData(() => api.imports.templates(), [])
  const [tab, setTab] = React.useState<SettingsTab>('data')
  const [entity, setEntity] = React.useState<ImportEntity>('questions')
  const [csvText, setCsvText] = React.useState('')
  const [report, setReport] = React.useState<unknown>(null)
  const [templatePreview, setTemplatePreview] = React.useState<{ name: string; content: string } | null>(null)
  const [conflict, setConflict] = React.useState<'skip' | 'update' | 'duplicate'>('skip')
  const [remote, setRemote] = React.useState('')
  const [backupJson, setBackupJson] = React.useState('')

  if (workspace.loading || templates.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow={tab === 'data' ? 'Settings / Data' : 'Settings / Preferences'} title={tab === 'data' ? 'Command Line' : 'App Preferences'}>
        <button className="button" onClick={() => api.workspace.reveal()}>
          <FolderOpen size={14} />
          Reveal <kbd>O</kbd>
        </button>
      </PageHeader>

      <div className="mb-4 flex gap-2">
        <button className={tab === 'data' ? 'button-primary' : 'button'} onClick={() => setTab('data')}>Data <kbd>D</kbd></button>
        <button className={tab === 'preferences' ? 'button-primary' : 'button'} onClick={() => setTab('preferences')}>Preferences <kbd>P</kbd></button>
      </div>

      {tab === 'preferences' ? <Preferences /> : null}

      {tab === 'data' ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="linear-card p-4">
            <div className="chrome-label">Workspace</div>
            <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 font-mono text-[12px] text-ghost-300">
              {workspace.data?.path}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px] text-ghost-500">
              <span>mode: {workspace.data?.storage_mode}</span>
            </div>
          </div>

          <div className="linear-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <GitBranch size={15} className="text-ghost-500" />
              <div className="chrome-label">Git Sync</div>
            </div>
            <input
              className="input w-full"
              placeholder="git@github.com:you/private-schols-workspace.git"
              value={remote}
              onChange={(event) => setRemote(event.target.value)}
            />
            <div className="mt-3 flex gap-2">
              <button className="button" onClick={() => api.sync.configureRemote(remote).then(workspace.reload)}>
                Save <kbd>G</kbd>
              </button>
              <button className="button-primary" onClick={() => api.sync.run().then(setReport)}>
                Sync <kbd>Y</kbd>
              </button>
            </div>
          </div>

          <div className="linear-card p-4 xl:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="chrome-label">Import Terminal</div>
              <div className="flex flex-wrap gap-2">
                <select className="select" value={entity} onChange={(event) => setEntity(event.target.value as ImportEntity)}>
                  {importEntities.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
                <select className="select" value={conflict} onChange={(event) => setConflict(event.target.value as 'skip' | 'update' | 'duplicate')}>
                  <option value="skip">skip</option>
                  <option value="update">update</option>
                  <option value="duplicate">duplicate</option>
                </select>
                <button className="button" onClick={() => api.imports.chooseCsvAndImport(entity, conflict).then(setReport)}>
                  <Upload size={14} />
                  File <kbd>F</kbd>
                </button>
                <button className="button" onClick={() => api.imports.previewCsv(entity, csvText).then(setReport)}>
                  <Eye size={14} />
                  Preview <kbd>V</kbd>
                </button>
                <button className="button-primary" onClick={() => api.imports.importCsv(entity, csvText, conflict).then(setReport)}>
                  Commit <kbd>Enter</kbd>
                </button>
              </div>
            </div>
            <textarea
              className="textarea min-h-[220px] w-full font-mono"
              placeholder="CSV"
              value={csvText}
              onChange={(event) => setCsvText(event.target.value)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={async (event) => {
                event.preventDefault()
                const file = event.dataTransfer.files.item(0)
                if (!file) return
                const text = await file.text()
                setCsvText(text)
                setReport({ file: file.name, bytes: file.size, status: 'loaded' })
              }}
            />
            <ReportPanel report={report} />
          </div>

          <div className="linear-card p-4">
            <div className="chrome-label mb-3">Templates</div>
            <div className="grid gap-2">
              {templates.data?.map((template) => (
                <button
                  key={template.name}
                  className="button justify-start"
                  onClick={async () => {
                    const content = await api.imports.templateContent(template.name)
                    await navigator.clipboard.writeText(content.content)
                    setTemplatePreview(content)
                    setReport({ copied: template.name })
                  }}
                >
                  <ClipboardCopy size={14} />
                  {template.name}
                </button>
              ))}
            </div>
            {templatePreview ? (
              <pre className="mt-4 max-h-[220px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[11px] leading-5 text-ghost-500">
                {templatePreview.content}
              </pre>
            ) : null}
          </div>

          <div className="linear-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <Archive size={15} className="text-ghost-500" />
              <div className="chrome-label">Backups</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="button" onClick={() => api.backup.createSnapshot('manual').then(setReport)}>
                Snapshot <kbd>B</kbd>
              </button>
              <button
                className="button"
                onClick={async () => {
                  const json = await api.backup.exportFull()
                  await navigator.clipboard.writeText(json)
                  setBackupJson(json)
                  setReport({ exportedToClipboard: true })
                }}
              >
                Copy JSON <kbd>J</kbd>
              </button>
              <button className="button-primary" onClick={() => api.backup.importFull(backupJson).then(setReport)}>
                Import JSON <kbd>Enter</kbd>
              </button>
            </div>
            <textarea
              className="textarea mt-3 min-h-[120px] w-full font-mono"
              placeholder="full backup JSON"
              value={backupJson}
              onChange={(event) => setBackupJson(event.target.value)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={async (event) => {
                event.preventDefault()
                const file = event.dataTransfer.files.item(0)
                if (file) setBackupJson(await file.text())
              }}
            />
            <ReportPanel report={report} compact />
          </div>
        </div>
      ) : null}
    </section>
  )
}

function Preferences() {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <PreferenceCard label="Contrast" value="Linear black" />
      <PreferenceCard label="Timer Sounds" value="Muted" />
      <PreferenceCard label="Retest Interval" value="1 / 3 / 7 days" />
    </div>
  )
}

function PreferenceCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="linear-card p-4">
      <div className="chrome-label">{label}</div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="text-sm text-ghost-100">{value}</div>
        <div className="h-5 w-9 rounded-full border border-ghost-800 bg-ghost-950 p-0.5">
          <div className="h-3.5 w-3.5 rounded-full bg-ghost-100" />
        </div>
      </div>
    </div>
  )
}

function ReportPanel({ report, compact }: { report: unknown; compact?: boolean }) {
  if (!report) {
    return (
      <div className="mt-4 rounded-md border border-ghost-800 bg-ghost-950 p-3 font-mono text-[12px] text-ghost-500">
        &gt; ready
      </div>
    )
  }

  if (isImportPreview(report)) {
    return (
      <div className="mt-4 rounded-md border border-ghost-800 bg-ghost-950 p-3 font-mono text-[12px] text-ghost-400">
        <div>&gt; entity: {report.entity}</div>
        <div>&gt; rows: {report.totalRows}</div>
        <div className={report.missing.length ? 'text-red-200' : 'text-emerald-200'}>
          &gt; schema: {report.missing.length ? `missing ${report.missing.join(', ')}` : 'valid'}
        </div>
        {!compact ? (
          <div className="mt-3 max-h-[220px] overflow-auto">
            <table className="dense-table font-sans">
              <thead>
                <tr>
                  {report.headers.slice(0, 8).map((header) => <th key={header}>{header}</th>)}
                </tr>
              </thead>
              <tbody>
                {report.rows.slice(0, 8).map((row, index) => (
                  <tr key={index}>
                    {report.headers.slice(0, 8).map((header) => <td key={header}>{String(row[header] ?? '').slice(0, 80)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <pre className="mt-4 max-h-[260px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">
      {JSON.stringify(report, null, 2)}
    </pre>
  )
}

function isImportPreview(report: unknown): report is {
  entity: string
  headers: string[]
  missing: string[]
  rows: Array<Record<string, unknown>>
  totalRows: number
} {
  return Boolean(
    report &&
      typeof report === 'object' &&
      Array.isArray((report as { headers?: unknown }).headers) &&
      Array.isArray((report as { rows?: unknown }).rows)
  )
}
