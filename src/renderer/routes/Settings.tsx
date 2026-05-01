import React from 'react'
import {
  Archive,
  ArrowDown,
  ArrowUp,
  ClipboardCopy,
  ExternalLink,
  Eye,
  FolderOpen,
  GitBranch,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X
} from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import {
  DEFAULT_WORK_TRAY_SETTINGS,
  readWorkTraySettings,
  writeWorkTraySettings,
  WORK_TRAY_WIDGET_LABELS,
  type WorkTrayCountdown,
  type WorkTrayLink,
  type WorkTraySettings
} from '../workTraySettings'
import type { EntityTable, ImportEntity } from '@shared/types'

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

type SettingsTab = 'preferences' | 'data' | 'worktray'
type RecordVisibility = 'active' | 'archived' | 'all'
type ImportedRecord = Record<string, unknown> & {
  id: string
  title?: string
  created_at?: string
  updated_at?: string
  file_path?: string | null
  stored_path?: string | null
  details_json?: string | null
}

type ImportLibraryGroup = {
  entity: ImportEntity
  table: EntityTable
  label: string
  records: ImportedRecord[]
}

type ImportBatchRecord = ImportedRecord & {
  entity?: ImportEntity
  table?: EntityTable
  source_name?: string | null
  source_type?: string | null
  source_path?: string | null
  stored_csv_path?: string | null
  imported?: number
  updated?: number
  skippedDuplicates?: number
  total_rows?: number
  imported_ids?: unknown
  updated_ids?: unknown
  skipped_duplicate_ids?: unknown
  conflict?: string | null
}

type EntityDeleteResult = {
  deleted: boolean
  fileDeleted?: boolean
  filePath?: string
}

const importEntityLabels: Record<ImportEntity, string> = {
  papers: 'Papers',
  topics: 'Topics',
  source_documents: 'Source Docs',
  topic_nodes: 'Topic Nodes',
  techniques: 'Techniques',
  questions: 'Questions',
  drills: 'Drills',
  drill_items: 'Drill Items',
  derivations: 'Derivations',
  attempts: 'Attempts',
  errors: 'Errors',
  error_tallies: 'Error Tallies',
  materials: 'Materials',
  materials_manifest: 'Files'
}

const importLibraryDefinitions: Array<{ entity: ImportEntity; table: EntityTable; label: string }> = importEntities.map(
  (entity) => ({
    entity,
    table: tableForImportEntity(entity),
    label: importEntityLabels[entity]
  })
)

const systemRecordFields = new Set(['id', 'created_at', 'updated_at', 'archived_at'])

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
  const [importLibraryVersion, setImportLibraryVersion] = React.useState(0)

  function refreshImportLibrary() {
    setImportLibraryVersion((value) => value + 1)
  }

  if (workspace.loading || templates.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow={tab === 'data' ? 'Settings / Data' : tab === 'worktray' ? 'Settings / Work Tray' : 'Settings / Preferences'} title={tab === 'data' ? 'Data & Imports' : tab === 'worktray' ? 'Tray Layout' : 'App Preferences'}>
        <button className="button" onClick={() => api.workspace.reveal()}>
          <FolderOpen size={14} />
          Reveal <kbd>O</kbd>
        </button>
      </PageHeader>

      <div className="mb-4 flex gap-2">
        <button className={tab === 'data' ? 'button-primary' : 'button'} onClick={() => setTab('data')}>Data <kbd>D</kbd></button>
        <button className={tab === 'preferences' ? 'button-primary' : 'button'} onClick={() => setTab('preferences')}>Preferences <kbd>P</kbd></button>
        <button className={tab === 'worktray' ? 'button-primary' : 'button'} onClick={() => setTab('worktray')}>Work Tray <kbd>W</kbd></button>
      </div>

      {tab === 'preferences' ? <Preferences /> : null}
      {tab === 'worktray' ? <WorkTraySettingsPage /> : null}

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

          <ImportLibraryManager refreshVersion={importLibraryVersion} />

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
                <button
                  className="button"
                  onClick={() =>
                    api.imports.chooseCsvAndImport(entity, conflict).then((result) => {
                      setReport(result)
                      refreshImportLibrary()
                    })
                  }
                >
                  <Upload size={14} />
                  File <kbd>F</kbd>
                </button>
                <button className="button" onClick={() => api.imports.previewCsv(entity, csvText).then(setReport)}>
                  <Eye size={14} />
                  Preview <kbd>V</kbd>
                </button>
                <button
                  className="button-primary"
                  onClick={() =>
                    api.imports.importCsv(entity, csvText, conflict).then((result) => {
                      setReport(result)
                      refreshImportLibrary()
                    })
                  }
                >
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
              <button
                className="button-primary"
                onClick={() =>
                  api.backup.importFull(backupJson).then((result) => {
                    setReport(result)
                    refreshImportLibrary()
                  })
                }
              >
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
  const [dailyGoal, setDailyGoal] = React.useState(() => window.localStorage.getItem('schols.dailyGoalMinutes') ?? '600')
  const [sounds, setSounds] = React.useState(() => window.localStorage.getItem('schols.soundEnabled') !== 'false')
  const [autoBackup, setAutoBackup] = React.useState(() => window.localStorage.getItem('schols.autoBackupOnClose') !== 'false')

  React.useEffect(() => {
    window.localStorage.setItem('schols.dailyGoalMinutes', dailyGoal)
  }, [dailyGoal])

  React.useEffect(() => {
    window.localStorage.setItem('schols.soundEnabled', String(sounds))
  }, [sounds])

  React.useEffect(() => {
    window.localStorage.setItem('schols.autoBackupOnClose', String(autoBackup))
  }, [autoBackup])

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <PreferenceCard label="Contrast" value="Linear black" />
      <ToggleCard label="Timer Sounds" checked={sounds} onChange={setSounds} />
      <ToggleCard label="Auto Backup" checked={autoBackup} onChange={setAutoBackup} />
      <div className="linear-card p-4">
        <div className="chrome-label">Daily Goal Minutes</div>
        <input className="input mt-3 w-full" value={dailyGoal} onChange={(event) => setDailyGoal(event.target.value)} />
      </div>
      <PreferenceCard label="Retest Interval" value="1 / 3 / 7 days" />
    </div>
  )
}

function WorkTraySettingsPage() {
  const [settings, setSettings] = React.useState<WorkTraySettings>(() => readWorkTraySettings())
  const [linkDraft, setLinkDraft] = React.useState<WorkTrayLink>({ label: '', url: '' })
  const [countdownDraft, setCountdownDraft] = React.useState<WorkTrayCountdown>({ label: '', date: '' })

  function commit(next: WorkTraySettings) {
    setSettings(writeWorkTraySettings(next))
  }

  function moveWidget(index: number, direction: -1 | 1) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= settings.widgets.length) return
    const widgets = [...settings.widgets]
    const [widget] = widgets.splice(index, 1)
    widgets.splice(nextIndex, 0, widget)
    commit({ ...settings, widgets })
  }

  function updateLink(index: number, patch: Partial<WorkTrayLink>) {
    const quickLinks = settings.quickLinks.map((link, itemIndex) => itemIndex === index ? { ...link, ...patch } : link)
    commit({ ...settings, quickLinks })
  }

  function updateCountdown(index: number, patch: Partial<WorkTrayCountdown>) {
    const countdowns = settings.countdowns.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)
    commit({ ...settings, countdowns })
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="linear-card p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="chrome-label">Behavior</div>
          <button className="button" onClick={() => commit(DEFAULT_WORK_TRAY_SETTINGS)}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        <div className="grid gap-2">
          <SettingsCheckbox label="Show beside Question Bank and question pages" checked={settings.showOnQuestionPages} onChange={(value) => commit({ ...settings, showOnQuestionPages: value })} />
          <SettingsCheckbox label="Default collapsed" checked={settings.defaultCollapsed} onChange={(value) => commit({ ...settings, defaultCollapsed: value })} />
          <SettingsCheckbox label="Dense widget spacing" checked={settings.dense} onChange={(value) => commit({ ...settings, dense: value })} />
        </div>
      </div>

      <div className="linear-card p-4">
        <div className="chrome-label mb-3">Widget Order</div>
        <div className="space-y-2">
          {settings.widgets.map((widget, index) => (
            <div key={widget.id} className="flex items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2">
              <input
                type="checkbox"
                checked={widget.enabled}
                onChange={(event) => {
                  const widgets = settings.widgets.map((item) => item.id === widget.id ? { ...item, enabled: event.target.checked } : item)
                  commit({ ...settings, widgets })
                }}
              />
              <span className="min-w-0 flex-1 truncate text-sm text-ghost-100">{WORK_TRAY_WIDGET_LABELS[widget.id]}</span>
              <button className="icon-button" onClick={() => moveWidget(index, -1)} aria-label={`Move ${widget.id} up`}><ArrowUp size={14} /></button>
              <button className="icon-button" onClick={() => moveWidget(index, 1)} aria-label={`Move ${widget.id} down`}><ArrowDown size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="linear-card p-4">
        <div className="chrome-label mb-3">Today Checklist</div>
        <textarea
          className="textarea min-h-[150px] w-full"
          value={settings.checklist.join('\n')}
          onChange={(event) => commit({ ...settings, checklist: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })}
        />
      </div>

      <div className="linear-card p-4">
        <div className="chrome-label mb-3">Tray Notes</div>
        <textarea
          className="textarea min-h-[150px] w-full"
          value={settings.notes}
          onChange={(event) => commit({ ...settings, notes: event.target.value })}
          placeholder="persistent reminders shown in the Work Tray"
        />
      </div>

      <div className="linear-card p-4">
        <div className="chrome-label mb-3">Quick Links</div>
        <div className="space-y-2">
          {settings.quickLinks.map((link, index) => (
            <div key={`${link.label}-${index}`} className="grid gap-2 md:grid-cols-[1fr_1.6fr_auto]">
              <input className="input" value={link.label} onChange={(event) => updateLink(index, { label: event.target.value })} />
              <input className="input" value={link.url} onChange={(event) => updateLink(index, { url: event.target.value })} />
              <button className="button-danger" onClick={() => commit({ ...settings, quickLinks: settings.quickLinks.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_1.6fr_auto]">
          <input className="input" placeholder="label" value={linkDraft.label} onChange={(event) => setLinkDraft((value) => ({ ...value, label: event.target.value }))} />
          <input className="input" placeholder="https://..." value={linkDraft.url} onChange={(event) => setLinkDraft((value) => ({ ...value, url: event.target.value }))} />
          <button
            className="button"
            onClick={() => {
              if (!linkDraft.label.trim() || !linkDraft.url.trim()) return
              commit({ ...settings, quickLinks: [...settings.quickLinks, linkDraft] })
              setLinkDraft({ label: '', url: '' })
            }}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="linear-card p-4">
        <div className="chrome-label mb-3">Countdowns</div>
        <div className="space-y-2">
          {settings.countdowns.map((item, index) => (
            <div key={`${item.label}-${index}`} className="grid gap-2 md:grid-cols-[1fr_150px_auto]">
              <input className="input" value={item.label} onChange={(event) => updateCountdown(index, { label: event.target.value })} />
              <input className="input" type="date" value={item.date} onChange={(event) => updateCountdown(index, { date: event.target.value })} />
              <button className="button-danger" onClick={() => commit({ ...settings, countdowns: settings.countdowns.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_150px_auto]">
          <input className="input" placeholder="label" value={countdownDraft.label} onChange={(event) => setCountdownDraft((value) => ({ ...value, label: event.target.value }))} />
          <input className="input" type="date" value={countdownDraft.date} onChange={(event) => setCountdownDraft((value) => ({ ...value, date: event.target.value }))} />
          <button
            className="button"
            onClick={() => {
              if (!countdownDraft.label.trim() || !countdownDraft.date.trim()) return
              commit({ ...settings, countdowns: [...settings.countdowns, countdownDraft] })
              setCountdownDraft({ label: '', date: '' })
            }}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function ImportLibraryManager({ refreshVersion }: { refreshVersion: number }) {
  const library = useAsyncData(loadImportLibrary, [refreshVersion])
  const [entity, setEntity] = React.useState<ImportEntity>('questions')
  const [visibility, setVisibility] = React.useState<RecordVisibility>('active')
  const [batchId, setBatchId] = React.useState('')
  const [query, setQuery] = React.useState('')
  const [editing, setEditing] = React.useState<{ group: ImportLibraryGroup; record: ImportedRecord } | null>(null)
  const [bulkEditing, setBulkEditing] = React.useState<{ group: ImportLibraryGroup; records: ImportedRecord[] } | null>(null)
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set())
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState('')

  const groups = library.data?.groups ?? []
  const batches = library.data?.batches ?? []
  const selectedGroup = groups.find((group) => group.entity === entity) ?? groups[0]
  const selectedGroupRecords = selectedGroup?.records ?? []
  const entityBatches = React.useMemo(
    () => selectedGroup ? batches.filter((batch) => batch.entity === selectedGroup.entity) : [],
    [batches, selectedGroup]
  )
  const selectedBatch = batchId ? entityBatches.find((batch) => batch.id === batchId) ?? null : null
  const activeCount = selectedGroupRecords.filter((record) => !isArchivedRecord(record)).length
  const archivedCount = selectedGroupRecords.filter(isArchivedRecord).length
  const scopedRecords = React.useMemo(
    () => recordsForVisibility(selectedGroupRecords, visibility),
    [selectedGroupRecords, visibility]
  )
  const batchScopedRecords = React.useMemo(
    () => selectedBatch ? scopedRecords.filter((record) => recordBelongsToBatch(record, selectedBatch.id)) : scopedRecords,
    [scopedRecords, selectedBatch]
  )
  const matchingRecords = React.useMemo(
    () => batchScopedRecords.filter((record) => importedRecordMatches(record, query)),
    [batchScopedRecords, query]
  )
  const visibleRecords = React.useMemo(() => matchingRecords.slice(0, 120), [matchingRecords])
  const selectedRecords = React.useMemo(
    () => batchScopedRecords.filter((record) => selectedIds.has(record.id)),
    [batchScopedRecords, selectedIds]
  )
  const selectedFileRecords = React.useMemo(
    () => selectedGroup ? fileBackedRecords(selectedGroup, selectedRecords) : [],
    [selectedGroup, selectedRecords]
  )
  const archivedRecords = React.useMemo(
    () => selectedGroupRecords.filter(isArchivedRecord),
    [selectedGroupRecords]
  )
  const visibleIds = React.useMemo(() => visibleRecords.map((record) => record.id), [visibleRecords])
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id))
  const selectedCount = selectedRecords.length
  const selectedArchivedCount = selectedRecords.filter(isArchivedRecord).length
  const selectedActiveCount = selectedCount - selectedArchivedCount
  const bulkBusy = busyId?.startsWith('bulk-') ?? false
  const totalRecords = React.useMemo(
    () => groups.reduce((sum, group) => sum + group.records.length, 0),
    [groups]
  )

  React.useEffect(() => {
    if (selectedGroup && selectedGroup.entity !== entity) setEntity(selectedGroup.entity)
  }, [entity, selectedGroup])

  React.useEffect(() => {
    setSelectedIds((current) => {
      const scopedIds = new Set(batchScopedRecords.map((record) => record.id))
      const next = new Set(Array.from(current).filter((id) => scopedIds.has(id)))
      return next.size === current.size ? current : next
    })
  }, [batchScopedRecords])

  React.useEffect(() => {
    if (batchId && !entityBatches.some((batch) => batch.id === batchId)) setBatchId('')
  }, [batchId, entityBatches])

  function changeEntity(next: ImportEntity) {
    setEntity(next)
    setBatchId('')
    setSelectedIds(new Set())
    setStatus('')
  }

  function changeBatch(next: string) {
    setBatchId(next)
    setSelectedIds(new Set())
    setStatus('')
  }

  function changeVisibility(next: RecordVisibility) {
    setVisibility(next)
    setSelectedIds(new Set())
    setStatus('')
  }

  function toggleRecordSelection(recordId: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(recordId)) next.delete(recordId)
      else next.add(recordId)
      return next
    })
  }

  function toggleVisibleSelection() {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (allVisibleSelected) {
        for (const id of visibleIds) next.delete(id)
      } else {
        for (const id of visibleIds) next.add(id)
      }
      return next
    })
  }

  function selectFilteredRecords() {
    setSelectedIds((current) => {
      const next = new Set(current)
      for (const record of matchingRecords) next.add(record.id)
      return next
    })
  }

  function clearSelection() {
    setSelectedIds(new Set())
  }

  function selectBatchImportedRows() {
    if (!selectedBatch) return
    const importedIds = new Set(idsFromBatchField(selectedBatch.imported_ids))
    if (!importedIds.size) return
    setSelectedIds((current) => {
      const next = new Set(current)
      for (const record of batchScopedRecords) {
        if (importedIds.has(record.id)) next.add(record.id)
      }
      return next
    })
  }

  async function deleteSelectedBatchImportedRows() {
    if (!selectedGroup || !selectedBatch) return
    const importedIds = new Set(idsFromBatchField(selectedBatch.imported_ids))
    const records = selectedGroupRecords.filter((record) => importedIds.has(record.id))
    if (!records.length) return
    const confirmed = window.confirm(
      `Permanently delete ${records.length} rows created by ${batchDisplayName(selectedBatch)}?\n\nThis removes the duplicated records from the live workspace store. The stored CSV copy is not deleted.`
    )
    if (!confirmed) return

    setBusyId('bulk-delete-batch-created')
    setStatus(`Deleting ${records.length} batch-created record${records.length === 1 ? '' : 's'}...`)
    try {
      await Promise.all(records.map((record) => api.entities.delete(selectedGroup.table, record.id)))
      await library.reload()
      clearSelection()
      setStatus(`Deleted ${records.length} rows created by ${batchDisplayName(selectedBatch)}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function openBatchCsv() {
    if (!selectedBatch) return
    setStatus('')
    try {
      const result = await api.imports.openStoredCsv(selectedBatch.id)
      setStatus(result?.error ? String(result.error) : `Opened ${batchDisplayName(selectedBatch)}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    }
  }

  async function deleteBatchCsv() {
    if (!selectedBatch) return
    const confirmed = window.confirm(
      `Delete the stored CSV copy for ${batchDisplayName(selectedBatch)}?\n\nThis deletes only the saved CSV file under imports/csv. Imported rows stay as they are.`
    )
    if (!confirmed) return

    setBusyId('bulk-delete-batch-csv')
    setStatus('')
    try {
      await api.imports.deleteStoredCsv(selectedBatch.id)
      await library.reload()
      setStatus(`Deleted stored CSV copy for ${batchDisplayName(selectedBatch)}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function archiveRecord(group: ImportLibraryGroup, record: ImportedRecord) {
    const label = recordDisplayName(record)
    if (!window.confirm(`Archive ${label}?\n\nThis hides the record but keeps it in the workspace store.`)) return
    setBusyId(record.id)
    setStatus('')
    try {
      await api.entities.archive(group.table, record.id)
      await library.reload()
      setStatus(`Archived ${label}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function restoreRecord(group: ImportLibraryGroup, record: ImportedRecord) {
    const label = recordDisplayName(record)
    setBusyId(record.id)
    setStatus('')
    try {
      await api.entities.update(group.table, record.id, { archived_at: null })
      await library.reload()
      setStatus(`Restored ${label}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function deleteRecord(group: ImportLibraryGroup, record: ImportedRecord, deleteStoredFile: boolean) {
    const label = recordDisplayName(record)
    const confirmed = window.confirm(deleteRecordConfirmation(group, [record], deleteStoredFile))
    if (!confirmed) return

    setBusyId(record.id)
    setStatus('')
    try {
      const result = await api.entities.delete<EntityDeleteResult>(group.table, record.id, { deleteStoredFile })
      await library.reload()
      setSelectedIds((current) => {
        const next = new Set(current)
        next.delete(record.id)
        return next
      })
      setStatus(result.fileDeleted ? `Deleted ${label} and its stored file` : `Deleted ${label} from live workspace records`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function archiveSelectedRecords() {
    if (!selectedGroup || selectedRecords.length === 0) return
    const records = selectedRecords.filter((record) => !isArchivedRecord(record))
    const count = records.length
    if (!count) return
    const confirmed = window.confirm(
      `Archive ${count} selected ${selectedGroup.label} record${count === 1 ? '' : 's'}?\n\nThis hides them but keeps the records in the workspace store.`
    )
    if (!confirmed) return

    setBusyId('bulk-archive')
    setStatus(`Archiving ${count} record${count === 1 ? '' : 's'}...`)
    try {
      await Promise.all(records.map((record) => api.entities.archive(selectedGroup.table, record.id)))
      await library.reload()
      clearSelection()
      setStatus(`Archived ${count} ${selectedGroup.label} record${count === 1 ? '' : 's'}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function restoreSelectedRecords() {
    if (!selectedGroup || selectedRecords.length === 0) return
    const records = selectedRecords.filter(isArchivedRecord)
    const count = records.length
    if (!count) return
    const confirmed = window.confirm(`Restore ${count} selected ${selectedGroup.label} record${count === 1 ? '' : 's'} to active lists?`)
    if (!confirmed) return

    setBusyId('bulk-restore')
    setStatus(`Restoring ${count} record${count === 1 ? '' : 's'}...`)
    try {
      await Promise.all(records.map((record) => api.entities.update(selectedGroup.table, record.id, { archived_at: null })))
      await library.reload()
      clearSelection()
      setStatus(`Restored ${count} ${selectedGroup.label} record${count === 1 ? '' : 's'}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function deleteSelectedRecords(deleteStoredFiles: boolean) {
    if (!selectedGroup || selectedRecords.length === 0) return
    const records = deleteStoredFiles ? selectedFileRecords : selectedRecords
    if (!records.length) return
    const confirmed = window.confirm(deleteRecordConfirmation(selectedGroup, records, deleteStoredFiles))
    if (!confirmed) return

    setBusyId(deleteStoredFiles ? 'bulk-delete-files' : 'bulk-delete-records')
    setStatus(`Deleting ${records.length} record${records.length === 1 ? '' : 's'} from live workspace records...`)
    try {
      const results = await Promise.all(records.map((record) => api.entities.delete<EntityDeleteResult>(selectedGroup.table, record.id, { deleteStoredFile: deleteStoredFiles })))
      await library.reload()
      clearSelection()
      const filesDeleted = results.filter((result) => result.fileDeleted).length
      setStatus(
        deleteStoredFiles
          ? `Deleted ${records.length} record${records.length === 1 ? '' : 's'} and ${filesDeleted} stored file${filesDeleted === 1 ? '' : 's'}`
          : `Deleted ${records.length} ${selectedGroup.label} record${records.length === 1 ? '' : 's'} from live workspace records`
      )
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  async function purgeArchivedRecords() {
    if (!selectedGroup || archivedRecords.length === 0) return
    const count = archivedRecords.length
    const confirmed = window.confirm(
      `Permanently delete ${count} archived ${selectedGroup.label} record${count === 1 ? '' : 's'} from the live workspace store?\n\nStored files, backups, and event logs are not touched.`
    )
    if (!confirmed) return

    setBusyId('bulk-purge-archived')
    setStatus(`Deleting ${count} archived record${count === 1 ? '' : 's'} from live workspace records...`)
    try {
      await Promise.all(archivedRecords.map((record) => api.entities.delete(selectedGroup.table, record.id)))
      await library.reload()
      clearSelection()
      setStatus(`Deleted ${count} archived ${selectedGroup.label} record${count === 1 ? '' : 's'} from live workspace records`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error))
    } finally {
      setBusyId(null)
    }
  }

  function openBulkEdit() {
    if (!selectedGroup || selectedRecords.length === 0) return
    setBulkEditing({ group: selectedGroup, records: selectedRecords })
  }

  async function refresh() {
    setStatus('')
    await library.reload()
  }

  if (library.loading) {
    return (
      <div className="linear-card p-4 xl:col-span-2">
        <div className="chrome-label">Imported Data</div>
        <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">
          Loading imported records...
        </div>
      </div>
    )
  }

  if (library.error) {
    return (
      <div className="linear-card p-4 xl:col-span-2">
        <ErrorState message={library.error} />
      </div>
    )
  }

  return (
    <div className="linear-card overflow-hidden xl:col-span-2">
      <div className="panel-header">
        <div>
          <div className="chrome-label">Imported Data</div>
          <div className="mt-1 text-sm text-ghost-400">{totalRecords} live-store rows across CSVs and imported files</div>
        </div>
        <button className="button" onClick={refresh}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <div className="grid xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="border-b border-ghost-800 p-3 xl:border-b-0 xl:border-r">
          <div className="grid gap-2">
            {groups.map((group) => (
              <button
                key={group.entity}
                className={group.entity === entity ? 'rounded-md border border-ghost-500 bg-ghost-950 px-3 py-2 text-left' : 'rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2 text-left hover:border-ghost-600'}
                onClick={() => changeEntity(group.entity)}
              >
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ghost-100">{group.label}</span>
                  <span className="font-mono text-[12px] text-ghost-500">{group.records.filter((record) => !isArchivedRecord(record)).length}</span>
                </div>
                <div className="mt-1 truncate font-mono text-[11px] text-ghost-600">
                  {group.table} / {group.records.filter(isArchivedRecord).length} archived
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] leading-5 text-ghost-500">
            <div className="chrome-label mb-2">Deletion Terms</div>
            <div>Archive hides records but keeps them here.</div>
            <div>Delete removes records from the live workspace store.</div>
            <div>Delete + file also removes stored material files.</div>
          </div>

          {library.data?.history.length ? (
            <div className="mt-4 rounded-md border border-ghost-800 bg-ghost-950 p-3">
              <div className="mb-2 flex items-center gap-2">
                <Archive size={14} className="text-ghost-500" />
                <div className="chrome-label">Recent Imports</div>
              </div>
              <div className="space-y-2">
                {library.data.history.slice(0, 5).map((record) => (
                  <div key={record.id} className="rounded border border-ghost-850 px-2 py-1.5 text-[12px] text-ghost-400">
                    <div className="truncate text-ghost-200">{importHistoryLabel(record)}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-ghost-600">{formatRecordDate(record.created_at ?? record.updated_at)}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="min-w-0 p-3">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2">
              <Search size={14} className="text-ghost-500" />
              <input
                className="w-full bg-transparent text-[13px] text-ghost-100 outline-none placeholder:text-ghost-500"
                placeholder="Search imported rows"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <select className="select" value={entity} onChange={(event) => changeEntity(event.target.value as ImportEntity)}>
              {groups.map((group) => (
                <option key={group.entity} value={group.entity}>{group.label}</option>
              ))}
            </select>
            <select className="select" value={visibility} onChange={(event) => changeVisibility(event.target.value as RecordVisibility)}>
              <option value="active">Active ({activeCount})</option>
              <option value="archived">Archived ({archivedCount})</option>
              <option value="all">All ({selectedGroupRecords.length})</option>
            </select>
            <select className="select max-w-[260px]" value={batchId} onChange={(event) => changeBatch(event.target.value)}>
              <option value="">All import batches</option>
              {entityBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batchDisplayName(batch)}
                </option>
              ))}
            </select>
            {status ? <div className="text-[12px] text-ghost-500">{status}</div> : null}
          </div>

          {selectedBatch ? (
            <div className="mb-3 rounded-md border border-ghost-800 bg-ghost-950 p-3">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="chrome-label">Selected Import Batch</div>
                  <div className="mt-1 truncate text-sm font-semibold text-ghost-100">{batchDisplayName(selectedBatch)}</div>
                  <div className="mt-1 flex flex-wrap gap-2 font-mono text-[11px] text-ghost-500">
                    <span>{selectedBatch.source_type ?? 'import'}</span>
                    <span>{selectedBatch.conflict ? `conflict:${selectedBatch.conflict}` : 'conflict:unknown'}</span>
                    <span>{batchStats(selectedBatch)}</span>
                    <span>{selectedBatch.stored_csv_path ? selectedBatch.stored_csv_path : 'no stored csv copy'}</span>
                  </div>
                </div>
                <button className="button" disabled={!selectedBatch.stored_csv_path || bulkBusy} onClick={openBatchCsv}>
                  <ExternalLink size={14} />
                  Open CSV
                </button>
                <button className="button" disabled={!idsFromBatchField(selectedBatch.imported_ids).length} onClick={selectBatchImportedRows}>
                  Select created rows
                </button>
                <button className="button-danger" disabled={!idsFromBatchField(selectedBatch.imported_ids).length || bulkBusy} onClick={deleteSelectedBatchImportedRows}>
                  <Trash2 size={14} />
                  Delete created rows
                </button>
                <button className="button-danger" disabled={!selectedBatch.stored_csv_path || bulkBusy} onClick={deleteBatchCsv}>
                  <Trash2 size={14} />
                  Delete CSV copy
                </button>
              </div>
            </div>
          ) : null}

          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 p-2">
            <div className="font-mono text-[12px] text-ghost-500">
              {selectedCount} selected
              {matchingRecords.length > visibleRecords.length ? ` / ${matchingRecords.length} filtered` : ''}
            </div>
            <button className="button" disabled={!matchingRecords.length} onClick={selectFilteredRecords}>
              Select filtered
            </button>
            <button className="button" disabled={!selectedCount} onClick={clearSelection}>
              Clear
            </button>
            <button className="button" disabled={!selectedCount} onClick={openBulkEdit}>
              <Pencil size={14} />
              Bulk edit
            </button>
            <button className="button" disabled={!selectedActiveCount || bulkBusy} onClick={archiveSelectedRecords}>
              <Archive size={14} />
              Archive selected
            </button>
            <button className="button" disabled={!selectedArchivedCount || bulkBusy} onClick={restoreSelectedRecords}>
              <RotateCcw size={14} />
              Restore selected
            </button>
            <button className="button-danger" disabled={!selectedCount || bulkBusy} onClick={() => deleteSelectedRecords(false)}>
              <Trash2 size={14} />
              Delete records
            </button>
            <button className="button-danger" disabled={!selectedFileRecords.length || bulkBusy} onClick={() => deleteSelectedRecords(true)}>
              <Trash2 size={14} />
              Delete records + files
            </button>
            <button className="button-danger" disabled={!archivedRecords.length || bulkBusy} onClick={purgeArchivedRecords}>
              <Trash2 size={14} />
              Purge archived
            </button>
          </div>

          <div className="max-h-[520px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950">
            <table className="dense-table">
              <thead>
                <tr>
                  <th className="w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      disabled={!visibleIds.length}
                      onChange={toggleVisibleSelection}
                      aria-label="Select visible imported rows"
                    />
                  </th>
                  <th>Item</th>
                  <th>Details</th>
                  <th>Updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {selectedGroup && visibleRecords.map((record) => (
                  <tr key={record.id} className={selectedIds.has(record.id) ? 'bg-ghost-850/60' : undefined}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(record.id)}
                        onChange={() => toggleRecordSelection(record.id)}
                        aria-label={`Select ${recordDisplayName(record)}`}
                      />
                    </td>
                    <td>
                      <div className="max-w-[340px] truncate font-medium text-ghost-100">{recordDisplayName(record)}</div>
                      <div className="mt-1 max-w-[340px] truncate font-mono text-[11px] text-ghost-600">{record.id}</div>
                    </td>
                    <td>
                      <div className="line-clamp-2 max-w-[520px] text-[12px] leading-5 text-ghost-400">{recordSummary(record)}</div>
                    </td>
                    <td className="whitespace-nowrap font-mono text-[11px] text-ghost-500">{formatRecordDate(record.updated_at)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {isOpenableRecord(selectedGroup, record) ? (
                          <button className="icon-button" onClick={() => api.materials.openPath(record.id)} aria-label={`Open ${recordDisplayName(record)}`} title="Open stored file">
                            <ExternalLink size={14} />
                          </button>
                        ) : null}
                        <button className="icon-button" onClick={() => setEditing({ group: selectedGroup, record })} aria-label={`Edit ${recordDisplayName(record)}`} title="Edit record">
                          <Pencil size={14} />
                        </button>
                        {isArchivedRecord(record) ? (
                          <button className="icon-button" disabled={busyId === record.id} onClick={() => restoreRecord(selectedGroup, record)} aria-label={`Restore ${recordDisplayName(record)}`} title="Restore record">
                            <RotateCcw size={14} />
                          </button>
                        ) : (
                          <button className="icon-button" disabled={busyId === record.id} onClick={() => archiveRecord(selectedGroup, record)} aria-label={`Archive ${recordDisplayName(record)}`} title="Archive record">
                            <Archive size={14} />
                          </button>
                        )}
                        <button
                          className="icon-button text-red-200 hover:text-red-100"
                          disabled={busyId === record.id}
                          onClick={() => deleteRecord(selectedGroup, record, false)}
                          aria-label={`Permanently delete record ${recordDisplayName(record)}`}
                          title="Delete record from live workspace"
                        >
                          <Trash2 size={14} />
                        </button>
                        {isOpenableRecord(selectedGroup, record) ? (
                          <button
                            className="icon-button text-red-200 hover:text-red-100"
                            disabled={busyId === record.id}
                            onClick={() => deleteRecord(selectedGroup, record, true)}
                            aria-label={`Permanently delete record and stored file ${recordDisplayName(record)}`}
                            title="Delete record and stored file"
                          >
                            <X size={14} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleRecords.length ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-ghost-500">
                      No active rows here.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editing ? (
        <ImportedRecordEditor
          group={editing.group}
          record={editing.record}
          onClose={() => setEditing(null)}
          onSaved={async (record) => {
            setEditing(null)
            await library.reload()
            setStatus(`Saved ${recordDisplayName(record)}`)
          }}
        />
      ) : null}
      {bulkEditing ? (
        <BulkImportedRecordEditor
          group={bulkEditing.group}
          records={bulkEditing.records}
          onClose={() => setBulkEditing(null)}
          onSaved={async (count) => {
            setBulkEditing(null)
            await library.reload()
            clearSelection()
            setStatus(`Updated ${count} ${bulkEditing.group.label} record${count === 1 ? '' : 's'}`)
          }}
        />
      ) : null}
    </div>
  )
}

function ImportedRecordEditor({
  group,
  record,
  onClose,
  onSaved
}: {
  group: ImportLibraryGroup
  record: ImportedRecord
  onClose: () => void
  onSaved: (record: ImportedRecord) => Promise<void>
}) {
  const [draft, setDraft] = React.useState(() => JSON.stringify(editableRecord(record), null, 2))
  const [error, setError] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    setDraft(JSON.stringify(editableRecord(record), null, 2))
    setError('')
  }, [record])

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    let parsed: unknown
    try {
      parsed = JSON.parse(draft)
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : String(parseError))
      return
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError('Record edit must be a JSON object.')
      return
    }

    setSaving(true)
    try {
      const updated = await api.entities.update<ImportedRecord>(group.table, record.id, patchFromDraft(parsed as Record<string, unknown>))
      await onSaved(updated)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 px-4 pt-[6vh]" onMouseDown={onClose}>
      <form className="mx-auto w-full max-w-4xl rounded-md border border-ghost-800 bg-ghost-950 p-4 shadow-xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={save}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="chrome-label">Edit {group.label}</div>
            <div className="mt-1 truncate text-sm font-semibold text-ghost-100">{recordDisplayName(record)}</div>
            <div className="mt-1 truncate font-mono text-[11px] text-ghost-600">{record.id}</div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close editor">
            <X size={16} />
          </button>
        </div>
        <textarea
          className="textarea min-h-[360px] w-full font-mono text-[12px] leading-5"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          spellCheck={false}
        />
        {error ? <div className="mt-3 rounded-md border border-linear-red/40 bg-linear-red/10 p-2 text-[12px] text-red-200">{error}</div> : null}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary" disabled={saving}>
            <Save size={14} />
            Save <kbd>Enter</kbd>
          </button>
        </div>
      </form>
    </div>
  )
}

function BulkImportedRecordEditor({
  group,
  records,
  onClose,
  onSaved
}: {
  group: ImportLibraryGroup
  records: ImportedRecord[]
  onClose: () => void
  onSaved: (count: number) => Promise<void>
}) {
  const [draft, setDraft] = React.useState('{\n  \n}')
  const [error, setError] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    let parsed: unknown
    try {
      parsed = JSON.parse(draft)
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : String(parseError))
      return
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError('Bulk edit patch must be a JSON object.')
      return
    }

    const patch = patchFromDraft(parsed as Record<string, unknown>)
    if (Object.keys(patch).length === 0) {
      setError('Add at least one editable field.')
      return
    }

    const count = records.length
    const preview = truncateText(JSON.stringify(patch, null, 2), 900)
    const confirmed = window.confirm(
      `Apply this patch to ${count} selected ${group.label} record${count === 1 ? '' : 's'}?\n\n${preview}`
    )
    if (!confirmed) return

    setSaving(true)
    try {
      await Promise.all(records.map((record) => api.entities.update(group.table, record.id, patch)))
      await onSaved(count)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 px-4 pt-[8vh]" onMouseDown={onClose}>
      <form className="mx-auto w-full max-w-3xl rounded-md border border-ghost-800 bg-ghost-950 p-4 shadow-xl" onMouseDown={(event) => event.stopPropagation()} onSubmit={save}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="chrome-label">Bulk Edit {group.label}</div>
            <div className="mt-1 text-sm font-semibold text-ghost-100">{records.length} selected records</div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close bulk editor">
            <X size={16} />
          </button>
        </div>
        <textarea
          className="textarea min-h-[260px] w-full font-mono text-[12px] leading-5"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          spellCheck={false}
        />
        {error ? <div className="mt-3 rounded-md border border-linear-red/40 bg-linear-red/10 p-2 text-[12px] text-red-200">{error}</div> : null}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="button-primary" disabled={saving}>
            <Save size={14} />
            Apply Patch <kbd>Enter</kbd>
          </button>
        </div>
      </form>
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

function ToggleCard({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="linear-card p-4">
      <div className="chrome-label">{label}</div>
      <button className="mt-3 flex w-full items-center justify-between gap-3" onClick={() => onChange(!checked)}>
        <div className="text-sm text-ghost-100">{checked ? 'Enabled' : 'Disabled'}</div>
        <div className={checked ? 'h-5 w-9 rounded-full border border-ghost-700 bg-ghost-100 p-0.5' : 'h-5 w-9 rounded-full border border-ghost-800 bg-ghost-950 p-0.5'}>
          <div className={checked ? 'ml-auto h-3.5 w-3.5 rounded-full bg-ghost-950' : 'h-3.5 w-3.5 rounded-full bg-ghost-500'} />
        </div>
      </button>
    </div>
  )
}

function SettingsCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2 text-sm text-ghost-300">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  )
}

async function loadImportLibrary() {
  const [groups, history, batches] = await Promise.all([
    Promise.all(
      importLibraryDefinitions.map(async (definition) => ({
        ...definition,
        records: await api.entities.list<ImportedRecord>(definition.table, { includeArchived: true })
      }))
    ),
    api.entities.list<ImportedRecord>('sync_events', { event_type: 'import' }),
    api.entities.list<ImportBatchRecord>('import_batches', { includeArchived: true })
  ])

  return { groups, history, batches }
}

function tableForImportEntity(entity: ImportEntity): EntityTable {
  if (entity === 'materials_manifest') return 'resource_attachments'
  return entity as EntityTable
}

function isArchivedRecord(record: ImportedRecord) {
  return Boolean(record.archived_at)
}

function recordsForVisibility(records: ImportedRecord[], visibility: RecordVisibility) {
  if (visibility === 'active') return records.filter((record) => !isArchivedRecord(record))
  if (visibility === 'archived') return records.filter(isArchivedRecord)
  return records
}

function recordBelongsToBatch(record: ImportedRecord, batchId: string) {
  return record.import_batch_id === batchId || record.last_import_batch_id === batchId
}

function idsFromBatchField(value: unknown) {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean)
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed.map((item) => String(item)).filter(Boolean) : []
    } catch {
      return value.split(/[,\s]+/).map((item) => item.trim()).filter(Boolean)
    }
  }
  return []
}

function importedRecordMatches(record: ImportedRecord, query: string) {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return true
  return JSON.stringify(record).toLowerCase().includes(trimmed)
}

function editableRecord(record: ImportedRecord) {
  const editable: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(record)) {
    if (!systemRecordFields.has(key)) editable[key] = value
  }
  return editable
}

function patchFromDraft(draft: Record<string, unknown>) {
  const patch: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(draft)) {
    if (!systemRecordFields.has(key)) patch[key] = value
  }
  return patch
}

function isOpenableRecord(group: ImportLibraryGroup, record: ImportedRecord) {
  return ['materials', 'resource_attachments'].includes(group.table) && Boolean(record.file_path || record.stored_path)
}

function fileBackedRecords(group: ImportLibraryGroup, records: ImportedRecord[]) {
  return records.filter((record) => isOpenableRecord(group, record))
}

function batchDisplayName(batch: ImportBatchRecord) {
  return truncateText(String(batch.source_name ?? batch.title ?? batch.id), 90)
}

function batchStats(batch: ImportBatchRecord) {
  const imported = Number(batch.imported ?? 0)
  const updated = Number(batch.updated ?? 0)
  const skipped = Number(batch.skippedDuplicates ?? 0)
  const total = Number(batch.total_rows ?? imported + updated + skipped)
  return `${total} rows / ${imported} created / ${updated} updated / ${skipped} skipped`
}

function deleteRecordConfirmation(group: ImportLibraryGroup, records: ImportedRecord[], deleteStoredFiles: boolean) {
  const count = records.length
  const fileCount = deleteStoredFiles ? fileBackedRecords(group, records).length : 0
  const noun = `${group.label} record${count === 1 ? '' : 's'}`
  const backupNote = 'Backups and event logs are separate and may still contain older copies.'
  if (deleteStoredFiles) {
    return `Permanently delete ${count} selected ${noun} and ${fileCount} stored file${fileCount === 1 ? '' : 's'}?\n\nThis removes records from the live workspace store and deletes the material file paths under the workspace.\n\n${backupNote}`
  }
  return `Permanently delete ${count} selected ${noun} from the live workspace store?\n\nThis cannot be restored from the app. Stored files remain on disk.\n\n${backupNote}`
}

function recordDisplayName(record: ImportedRecord) {
  const candidates = [
    'title',
    'paper_name',
    'name',
    'topic_name',
    'original_filename',
    'prompt_latex',
    'prompt',
    'clean_latex',
    'root_cause',
    'comment',
    'file_path',
    'stored_path',
    'url'
  ]
  for (const key of candidates) {
    const value = recordValue(record, key)
    if (value) return truncateText(value, 96)
  }
  return record.id
}

function recordSummary(record: ImportedRecord) {
  const details = [
    recordValue(record, 'status'),
    recordValue(record, 'priority'),
    recordValue(record, 'paper_number') ? `P${recordValue(record, 'paper_number')}` : '',
    recordValue(record, 'year'),
    recordValue(record, 'question_number') ? `Q${recordValue(record, 'question_number')}${recordValue(record, 'subquestion')}` : '',
    recordValue(record, 'topic_id') || recordValue(record, 'primary_topic_id') || recordValue(record, 'topic_node_id'),
    recordValue(record, 'import_source_name') || recordValue(record, 'last_import_source_name'),
    recordValue(record, 'material_type') || recordValue(record, 'mime_type'),
    recordValue(record, 'linked_entity_type') && recordValue(record, 'linked_entity_id')
      ? `${recordValue(record, 'linked_entity_type')}:${recordValue(record, 'linked_entity_id')}`
      : '',
    recordValue(record, 'file_path') || recordValue(record, 'stored_path') || recordValue(record, 'url')
  ].filter(Boolean)

  if (details.length) return details.join(' / ')
  return truncateText(JSON.stringify(editableRecord(record)), 180)
}

function recordValue(record: Record<string, unknown>, key: string) {
  const value = record[key]
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.map((item) => String(item)).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function truncateText(value: string, maxLength: number) {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength - 1)}...`
}

function formatRecordDate(value?: string | null) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function importHistoryLabel(record: ImportedRecord) {
  const parsed = parseMaybeJson(record.details_json)
  if (!parsed) return record.title ?? 'Import'
  const entity = recordValue(parsed, 'entity') || 'import'
  const imported = Number(parsed.imported ?? 0)
  const updated = Number(parsed.updated ?? 0)
  const skipped = Number(parsed.skippedDuplicates ?? 0)
  const errors = Array.isArray(parsed.errors) ? parsed.errors.length : 0
  return `${entity}: ${imported} new, ${updated} updated, ${skipped} skipped, ${errors} errors`
}

function parseMaybeJson(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'string') return null
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null
  } catch {
    return null
  }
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
