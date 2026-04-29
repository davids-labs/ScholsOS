import crypto from 'crypto'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import {
  WORKSPACE_CONFIG_NAME,
  WORKSPACE_DB_NAME,
  WORKSPACE_DIRS,
  WORKSPACE_FALLBACK_NAME,
  WORKSPACE_FOLDER_NAME
} from '../../shared/constants'
import {
  DashboardSummary,
  EntityTable,
  ErrorRecord,
  ImportEntity,
  ImportReport,
  ActivityEvent,
  Session,
  WorkspaceInfo,
  entityTables
} from '../../shared/types'

type AnyRecord = Record<string, any>
type DataState = Record<EntityTable, AnyRecord[]>
type StoreMode = 'sqlite' | 'json-fallback'

type LocalConfig = {
  workspacePath?: string
}

type WorkspaceConfig = {
  id: string
  name: string
  device_id: string
  git_remote?: string | null
  last_backup_at?: string | null
  last_sync_at?: string | null
}

const now = () => new Date().toISOString()
const id = (prefix: string) => `${prefix}_${crypto.randomUUID()}`
const dayKey = () => now().slice(0, 10)
const monthKey = () => now().slice(0, 7)
const literalTextColumns = new Set([
  'raw_text',
  'clean_text',
  'prompt_text',
  'prompt',
  'answer',
  'schols_twist',
  'root_cause',
  'fix_action',
  'final_form',
  'skeleton_steps',
  'common_failures',
  'prerequisites',
  'first_principle',
  'kill_test',
  'notes',
  'reflection_short',
  'next_action'
])

let localConfigPath = ''
let currentWorkspacePath = ''
let workspaceConfig: WorkspaceConfig | null = null
let mode: StoreMode = 'json-fallback'
let sqlite: any | null = null
let state: DataState = emptyState()

function emptyState(): DataState {
  return entityTables.reduce((acc, table) => {
    acc[table] = []
    return acc
  }, {} as DataState)
}

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true })
}

function readJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T
  } catch {
    return fallback
  }
}

function writeJson(file: string, data: unknown) {
  ensureDir(path.dirname(file))
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

function naturalKey(table: EntityTable, record: AnyRecord) {
  if (table === 'questions') {
    return [
      record.year ?? '',
      record.paper_number ?? '',
      record.question_number ?? '',
      record.subquestion ?? ''
    ].join('|')
  }
  if (table === 'papers') return [record.paper_number ?? '', record.year ?? '', record.name ?? ''].join('|')
  if (table === 'topic_nodes') return [record.paper_number ?? '', record.topic_name ?? ''].join('|')
  if (table === 'drill_items') return [record.topic_node_id ?? '', record.prompt ?? ''].join('|')
  if (table === 'source_documents') return [record.title ?? '', record.year ?? '', record.paper_number ?? ''].join('|')
  return record.id
}

function coerceScalar(value: string, preserveText = false) {
  if (preserveText) {
    const normalized = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    return normalized.trim() === '' ? null : normalized
  }

  const trimmed = value.trim()
  if (trimmed === '') return null
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  return trimmed
}

function coerceRow(row: Record<string, unknown>) {
  const out: AnyRecord = {}
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = key.trim()
    if (!normalizedKey) continue
    if (normalizedKey.endsWith('_tags') || normalizedKey === 'labels' || normalizedKey === 'technique_tags') {
      out[normalizedKey] = String(value ?? '')
        .split(/[;|,]/)
        .map((item) => item.trim())
        .filter(Boolean)
      continue
    }
    out[normalizedKey] = coerceScalar(String(value ?? ''), literalTextColumns.has(normalizedKey))
  }
  return out
}

function normalizeRecord(table: EntityTable, data: AnyRecord, existing?: AnyRecord) {
  const timestamp = now()
  const record: AnyRecord = {
    ...(existing ?? {}),
    ...data,
    id: data.id ?? data[`${singular(table)}_id`] ?? existing?.id ?? id(prefixFor(table)),
    created_at: existing?.created_at ?? data.created_at ?? timestamp,
    updated_at: timestamp,
    archived_at: data.archived_at ?? existing?.archived_at ?? null
  }
  normalizeTagFields(record)

  if (table === 'questions') {
    record.status = record.status ?? (record.topic_tags?.length || record.primary_topic_id ? 'Ready' : 'Triage')
    record.priority = record.priority ?? 'P2'
    record.title =
      record.title ??
      `${record.year ?? 'Unknown'} P${record.paper_number ?? '?'} Q${record.question_number ?? '?'}${record.subquestion ?? ''}`
  }

  if (table === 'topic_nodes') {
    record.status = record.status ?? 'Active'
    record.roi_score = Number(record.roi_score ?? 50)
    record.rote_mark = Number(record.rote_mark ?? record.roteability_score ?? 50)
    record.insight_demand = 100 - Number(record.rote_mark)
    record.friction_score = Number(record.friction_score ?? 50)
    record.exam_frequency = Number(record.exam_frequency ?? 0)
    record.epi_score = computeEpi(record)
    record.title = record.title ?? record.topic_name
  }

  if (table === 'errors') {
    record.status = record.status ?? 'Open'
    record.severity = record.severity ?? 'major'
    record.priority =
      record.priority ??
      (['award_killer', 'major', 'speed_risk'].includes(record.severity)
        ? record.severity === 'award_killer'
          ? 'P0'
          : 'P1'
        : 'P2')
    record.title = record.title ?? `${record.error_type}: ${record.root_cause}`.slice(0, 120)
    record.retest_due_at = record.retest_due_at ?? addDays(record.recurrence_count ? 7 : 2)
  }

  if (table === 'attempts') {
    record.status = record.status ?? 'Planned'
    record.mode = record.mode ?? 'kill_zone'
    record.title = record.title ?? `Attempt ${record.attempt_number ?? 1}`
  }

  if (table === 'sessions') {
    record.status = record.status ?? 'planned'
    record.date = record.date ?? dayKey()
    record.title = record.title ?? 'Study session'
  }

  if (table === 'drill_items') {
    record.status = record.status ?? 'Ready'
    record.priority = record.priority ?? 'P2'
    record.target_seconds = Number(record.target_seconds ?? 5)
    record.interval_days = Number(record.interval_days ?? 1)
    record.streak = Number(record.streak ?? 0)
    record.total_attempts = Number(record.total_attempts ?? 0)
    record.next_due_at = record.next_due_at ?? dayKey()
    record.title = record.title ?? record.prompt
  }

  return record
}

function normalizeTagFields(record: AnyRecord) {
  for (const [key, value] of Object.entries(record)) {
    if (!(key.endsWith('_tags') || key === 'labels' || key === 'tags')) continue
    if (Array.isArray(value)) {
      record[key] = value.map((item) => String(item).trim()).filter(Boolean)
      continue
    }
    if (typeof value === 'string') {
      record[key] = value
        .split(/[;|,]/)
        .map((item) => item.trim())
        .filter(Boolean)
    }
  }
}

function computeEpi(record: AnyRecord) {
  const roi = Number(record.roi_score ?? 50)
  const rote = Number(record.rote_mark ?? record.roteability_score ?? 50)
  const friction = Math.max(1, Number(record.friction_score ?? 50))
  return Math.round(Math.min(100, (roi * rote) / friction))
}

function addDays(days: number) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function singular(table: string) {
  if (table.endsWith('ies')) return `${table.slice(0, -3)}y`
  if (table.endsWith('s')) return table.slice(0, -1)
  return table
}

function prefixFor(table: EntityTable) {
  const map: Record<EntityTable, string> = {
    papers: 'PAPER',
    source_documents: 'SRC',
    questions: 'Q',
    topic_nodes: 'TOP',
    techniques: 'TECH',
    labels: 'LBL',
    attempts: 'ATT',
    marking_records: 'MARK',
    errors: 'ERR',
    sessions: 'SES',
    blocks: 'BLK',
    subtasks: 'SUB',
    drill_items: 'DRILL',
    drill_results: 'DRES',
    derivations: 'DER',
    derivation_attempts: 'DATT',
    founding_documents: 'FDOC',
    resource_attachments: 'ATTACH',
    material_links: 'MLINK',
    activity_events: 'ACT',
    cycles: 'CYC',
    projects: 'PROJ',
    daily_plans: 'DAY',
    weekly_audits: 'AUDIT',
    rewards: 'XP',
    focus_events: 'FOCUS',
    sync_events: 'SYNC',
    conflicts: 'CONF'
  }
  return map[table]
}

function setupSqlite(workspacePath: string) {
  try {
    // better-sqlite3 is optional. If Electron native bindings are unavailable, the app falls back to JSON.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Database = require('better-sqlite3')
    sqlite = new Database(path.join(workspacePath, WORKSPACE_DB_NAME))
    sqlite.pragma('journal_mode = WAL')
    sqlite
      .prepare(
        'CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)'
      )
      .run()
    for (const table of entityTables) {
      sqlite
        .prepare(
          `CREATE TABLE IF NOT EXISTS ${table} (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`
        )
        .run()
    }
    mode = 'sqlite'
  } catch (error) {
    sqlite = null
    mode = 'json-fallback'
    console.warn('SQLite adapter unavailable; using JSON fallback store.', error)
  }
}

function loadState(workspacePath: string) {
  state = emptyState()
  if (sqlite) {
    for (const table of entityTables) {
      const rows = sqlite.prepare(`SELECT data_json FROM ${table}`).all()
      state[table] = rows.map((row: { data_json: string }) => JSON.parse(row.data_json))
    }
    return
  }
  state = readJson(path.join(workspacePath, WORKSPACE_FALLBACK_NAME), emptyState())
  for (const table of entityTables) state[table] = state[table] ?? []
}

function persistTable(table: EntityTable) {
  if (sqlite) {
    const insert = sqlite.prepare(
      `INSERT INTO ${table} (id, data_json, created_at, updated_at) VALUES (@id, @data_json, @created_at, @updated_at)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    )
    const tx = sqlite.transaction((records: AnyRecord[]) => {
      for (const record of records) {
        insert.run({
          id: record.id,
          data_json: JSON.stringify(record),
          created_at: record.created_at,
          updated_at: record.updated_at
        })
      }
    })
    tx(state[table])
    return
  }
  writeJson(path.join(currentWorkspacePath, WORKSPACE_FALLBACK_NAME), state)
}

function replaceAllState(newState: DataState) {
  state = newState
  for (const table of entityTables) state[table] = state[table] ?? []
  if (sqlite) {
    const tx = sqlite.transaction(() => {
      for (const table of entityTables) {
        sqlite.prepare(`DELETE FROM ${table}`).run()
        const insert = sqlite.prepare(
          `INSERT INTO ${table} (id, data_json, created_at, updated_at) VALUES (@id, @data_json, @created_at, @updated_at)`
        )
        for (const record of state[table]) {
          insert.run({
            id: record.id,
            data_json: JSON.stringify(record),
            created_at: record.created_at ?? now(),
            updated_at: record.updated_at ?? now()
          })
        }
      }
    })
    tx()
  } else {
    writeJson(path.join(currentWorkspacePath, WORKSPACE_FALLBACK_NAME), state)
  }
}

function writeWorkspaceTemplates(workspacePath: string) {
  for (const [name, content] of Object.entries(TEMPLATE_FILES)) {
    const file = path.join(workspacePath, 'templates', name)
    if (!fs.existsSync(file)) fs.writeFileSync(file, content, 'utf8')
  }
}

function createWorkspaceConfig(workspacePath: string) {
  const file = path.join(workspacePath, WORKSPACE_CONFIG_NAME)
  const existing = readJson<WorkspaceConfig | null>(file, null)
  workspaceConfig =
    existing ??
    ({
      id: id('WORKSPACE'),
      name: 'Schols OS Workspace',
      device_id: `${os.hostname()}_${crypto.randomUUID().slice(0, 8)}`,
      git_remote: null
    } satisfies WorkspaceConfig)
  writeJson(file, workspaceConfig)
}

function updateWorkspaceConfig(partial: Partial<WorkspaceConfig>) {
  workspaceConfig = { ...(workspaceConfig as WorkspaceConfig), ...partial }
  writeJson(path.join(currentWorkspacePath, WORKSPACE_CONFIG_NAME), workspaceConfig)
}

function ensureWorkspace(workspacePath: string) {
  currentWorkspacePath = workspacePath
  ensureDir(workspacePath)
  for (const dir of WORKSPACE_DIRS) ensureDir(path.join(workspacePath, dir))
  createWorkspaceConfig(workspacePath)
  writeWorkspaceTemplates(workspacePath)
  setupSqlite(workspacePath)
  loadState(workspacePath)
  if (state.labels.length === 0) seedLabels()
  appendActivity('workspace', workspaceConfig?.id ?? 'workspace', 'workspace.opened', { path: workspacePath })
}

function seedLabels() {
  const labels = [
    ['P0', 'priority'],
    ['P1', 'priority'],
    ['P2', 'priority'],
    ['P3', 'priority'],
    ['P4', 'priority'],
    ['Award Killer', 'risk'],
    ['Speed Risk', 'risk'],
    ['Reattempt Due', 'view'],
    ['Proof Layer', 'source'],
    ['AI Output', 'source']
  ].map(([name, label_type]) => normalizeRecord('labels', { name, label_type, title: name }))
  state.labels = labels
  persistTable('labels')
}

export async function initDatabase(userDataPath?: string, homePath?: string) {
  const userData = userDataPath ?? path.join(os.homedir(), '.schols-os')
  localConfigPath = path.join(userData, 'config.json')
  const localConfig = readJson<LocalConfig>(localConfigPath, {})
  const defaultWorkspace = path.join(homePath ?? os.homedir(), WORKSPACE_FOLDER_NAME)
  ensureWorkspace(localConfig.workspacePath ?? defaultWorkspace)
  writeJson(localConfigPath, { workspacePath: currentWorkspacePath })
}

export async function runMigrations() {
  if (!currentWorkspacePath) await initDatabase()
  return { ok: true, mode }
}

export async function healthCheck() {
  return { ok: Boolean(currentWorkspacePath), mode, path: currentWorkspacePath }
}

export function getWorkspace(): WorkspaceInfo {
  if (!currentWorkspacePath) throw new Error('Workspace not initialized')
  return {
    id: workspaceConfig?.id ?? 'workspace',
    name: workspaceConfig?.name ?? 'Schols OS Workspace',
    path: currentWorkspacePath,
    device_id: workspaceConfig?.device_id ?? os.hostname(),
    storage_mode: mode,
    git_remote: workspaceConfig?.git_remote ?? null,
    last_backup_at: workspaceConfig?.last_backup_at ?? null,
    last_sync_at: workspaceConfig?.last_sync_at ?? null
  }
}

export function setWorkspacePath(workspacePath: string) {
  ensureWorkspace(workspacePath)
  writeJson(localConfigPath, { workspacePath })
  return getWorkspace()
}

export function createDefaultWorkspace() {
  return setWorkspacePath(path.join(os.homedir(), WORKSPACE_FOLDER_NAME))
}

export function listEntities(table: EntityTable, filters: AnyRecord = {}) {
  const records = state[table] ?? []
  return records
    .filter((record) => !record.archived_at)
    .filter((record) => {
      for (const [key, value] of Object.entries(filters)) {
        if (value === undefined || value === null || value === '') continue
        if (key === 'search') {
          const haystack = JSON.stringify(record).toLowerCase()
          if (!haystack.includes(String(value).toLowerCase())) return false
          continue
        }
        if (record[key] !== value) return false
      }
      return true
    })
    .sort((a, b) => String(b.updated_at ?? '').localeCompare(String(a.updated_at ?? '')))
}

export function getEntity(table: EntityTable, entityId: string) {
  return state[table]?.find((record) => record.id === entityId) ?? null
}

export function createEntity(table: EntityTable, data: AnyRecord, eventType = `${table}.created`) {
  const record = normalizeRecord(table, data)
  state[table].push(record)
  persistTable(table)
  appendEvent(table, record.id, 'create', record)
  appendActivity(table, record.id, eventType, record)

  if (table === 'errors') {
    const error = record as ErrorRecord
    if (error.question_id) {
      updateEntity('questions', error.question_id, {
        status: 'Reattempt Due',
        retest_due_at: error.retest_due_at,
        priority: error.severity === 'award_killer' ? 'P0' : error.severity === 'minor' || error.severity === 'cosmetic' ? 'P2' : 'P1'
      })
    }
    createEntity('drill_items', {
      question_id: error.question_id ?? null,
      topic_node_id: error.topic_node_id ?? null,
      drill_type:
        error.error_type === 'time' || error.error_type === 'time_overrun'
          ? 'speed_ladder'
          : error.error_type === 'knowledge'
            ? 'formula_recall'
            : 'error_variant',
      prompt: `Repair: ${error.root_cause}`,
      answer: error.fix_action ?? 'Write the correction rule, then reattempt the linked question.',
      target_seconds: error.error_type === 'time' || error.error_type === 'time_overrun' ? 120 : 30,
      difficulty: error.severity === 'award_killer' ? 5 : 3,
      next_due_at: dayKey(),
      tags: ['repair-pack', error.error_type].filter(Boolean),
      priority: error.severity === 'award_killer' ? 'P0' : 'P1',
      title: `Repair drill - ${error.title}`
    }, 'drill_items.generated_from_error')
  }

  return record
}

export function updateEntity(table: EntityTable, entityId: string, patch: AnyRecord) {
  const index = state[table].findIndex((record) => record.id === entityId)
  if (index === -1) throw new Error(`Missing ${table} record ${entityId}`)
  const record = normalizeRecord(table, patch, state[table][index])
  state[table][index] = record
  persistTable(table)
  appendEvent(table, record.id, 'update', patch)
  appendActivity(table, record.id, `${table}.updated`, patch)
  return record
}

export function archiveEntity(table: EntityTable, entityId: string) {
  return updateEntity(table, entityId, { archived_at: now(), status: 'Archived' })
}

export function appendActivity(entityType: string, entityId: string, eventType: string, payload: unknown) {
  const activity = normalizeRecord('activity_events', {
    entity_type: entityType,
    entity_id: entityId,
    event_type: eventType,
    payload_json: JSON.stringify(payload ?? {})
  })
  state.activity_events.push(activity)
  persistTable('activity_events')
  return activity
}

export function appendEvent(entityType: string, entityId: string, action: string, payload: unknown) {
  if (!currentWorkspacePath || !workspaceConfig) return
  const event = {
    eventId: id('EVT'),
    deviceId: workspaceConfig.device_id,
    timestamp: now(),
    entityType,
    entityId,
    action,
    payload
  }
  const file = path.join(currentWorkspacePath, 'events', `${workspaceConfig.device_id}_${monthKey()}.jsonl`)
  fs.appendFileSync(file, `${JSON.stringify(event)}\n`, 'utf8')
}

export function parseCsv(csvText: string): AnyRecord[] {
  const rows: string[][] = []
  let current = ''
  let row: string[] = []
  let quoted = false

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i]
    const next = csvText[i + 1]
    if (char === '"' && quoted && next === '"') {
      current += '"'
      i += 1
      continue
    }
    if (char === '"') {
      quoted = !quoted
      continue
    }
    if (char === ',' && !quoted) {
      row.push(current)
      current = ''
      continue
    }
    if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') i += 1
      row.push(current)
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      current = ''
      continue
    }
    current += char
  }
  row.push(current)
  if (row.some((cell) => cell.trim() !== '')) rows.push(row)
  if (rows.length === 0) return []
  const headers = rows[0].map((header, index) => {
    const trimmed = header.trim()
    return index === 0 ? trimmed.replace(/^\uFEFF/, '') : trimmed
  })
  return rows.slice(1).map((values, index) => ({
    __row: index + 2,
    ...headers.reduce((acc, header, valueIndex) => {
      acc[header] = values[valueIndex] ?? ''
      return acc
    }, {} as AnyRecord)
  }))
}

function tableForImport(entity: ImportEntity): EntityTable {
  if (entity === 'materials_manifest') return 'resource_attachments'
  return entity
}

function requiredColumns(entity: ImportEntity) {
  const map: Record<ImportEntity, string[]> = {
    papers: ['name', 'paper_number'],
    source_documents: ['title', 'doc_type'],
    questions: ['year', 'paper_number', 'question_number'],
    topic_nodes: ['topic_name', 'topic_type'],
    techniques: ['name'],
    drill_items: ['prompt', 'answer', 'drill_type'],
    derivations: ['name'],
    attempts: ['question_id', 'mode'],
    errors: ['question_id', 'error_type', 'root_cause'],
    materials_manifest: ['original_filename', 'stored_path']
  }
  return map[entity]
}

export function previewCsv(entity: ImportEntity, csvText: string) {
  const rows = parseCsv(csvText)
  const required = requiredColumns(entity)
  const headers = rows[0] ? Object.keys(rows[0]).filter((key) => key !== '__row') : []
  const missing = required.filter((column) => !headers.includes(column))
  return {
    entity,
    headers,
    missing,
    rows: rows.slice(0, 20).map((row) => coerceRow(row)),
    totalRows: rows.length
  }
}

export function importCsv(entity: ImportEntity, csvText: string, conflict: 'skip' | 'update' | 'duplicate' = 'skip') {
  createSnapshot(`pre-import-${entity}`)
  const rows = parseCsv(csvText)
  const table = tableForImport(entity)
  const report: ImportReport = {
    entity,
    imported: 0,
    updated: 0,
    skippedDuplicates: 0,
    needsTriage: 0,
    errors: []
  }

  const required = requiredColumns(entity)
  rows.forEach((row) => {
    const rowNumber = Number((row as AnyRecord).__row)
    const cleanRow = { ...row }
    delete (cleanRow as AnyRecord).__row
    const missing = required.filter((column) => !cleanRow[column] || String(cleanRow[column]).trim() === '')
    if (missing.length > 0 && !(entity === 'questions' && (cleanRow.raw_text || cleanRow.clean_text))) {
      report.errors.push({ row: rowNumber, reason: `Missing required columns: ${missing.join(', ')}` })
      return
    }
    const data = coerceRow(cleanRow)
    const duplicate = state[table].find((existing) => naturalKey(table, existing) === naturalKey(table, data))
    if (duplicate && conflict === 'skip') {
      report.skippedDuplicates += 1
      return
    }
    if (duplicate && conflict === 'update') {
      updateEntity(table, duplicate.id, data)
      report.updated += 1
      return
    }
    const record = createEntity(table, data, `${entity}.imported`)
    if (table === 'questions' && record.status === 'Triage') report.needsTriage += 1
    report.imported += 1
  })

  createEntity('sync_events', {
    event_type: 'import',
    status: report.errors.length ? 'partial' : 'ok',
    details_json: JSON.stringify(report),
    title: `Imported ${entity}`
  })

  return report
}

export function createSnapshot(reason = 'manual') {
  const stamp = now().replace(/[:.]/g, '-')
  const dir = reason.startsWith('pre-import')
    ? path.join(currentWorkspacePath, 'backups', 'pre-import')
    : reason.startsWith('pre-restore')
      ? path.join(currentWorkspacePath, 'backups', 'pre-restore')
    : reason.startsWith('pre-sync')
      ? path.join(currentWorkspacePath, 'backups', 'pre-sync')
      : reason.startsWith('manual')
        ? path.join(currentWorkspacePath, 'backups', 'manual')
        : path.join(currentWorkspacePath, 'backups', 'daily')
  ensureDir(dir)
  const file = path.join(dir, `${reason}-${stamp}.json`)
  const snapshot = {
    schemaVersion: '1.0.0',
    exportedAt: now(),
    reason,
    workspace: getWorkspace(),
    tables: state
  }
  writeJson(file, snapshot)
  updateWorkspaceConfig({ last_backup_at: now() })
  createEntity('sync_events', {
    event_type: 'backup',
    status: 'ok',
    details_json: JSON.stringify({ file }),
    title: `Backup ${reason}`
  })
  return { file, exportedAt: snapshot.exportedAt }
}

export function exportFull() {
  return JSON.stringify(
    {
      schemaVersion: '1.0.0',
      exportedAt: now(),
      workspace: getWorkspace(),
      tables: state,
      attachmentsManifest: state.resource_attachments
    },
    null,
    2
  )
}

export function importFull(jsonText: string) {
  createSnapshot('pre-restore-backup')
  const parsed = JSON.parse(jsonText)
  const next = emptyState()
  for (const table of entityTables) next[table] = parsed.tables?.[table] ?? []
  replaceAllState(next)
  appendActivity('workspace', workspaceConfig?.id ?? 'workspace', 'backup.imported', {
    exportedAt: parsed.exportedAt
  })
  return { ok: true, tables: entityTables.length }
}

export function startSession(payload: AnyRecord) {
  const session = createEntity('sessions', {
    title: payload.title ?? 'Deep Block',
    session_type: payload.session_type ?? 'Deep Work',
    planned_duration_minutes: Number(payload.planned_duration_minutes ?? 50),
    timer_mode: payload.timer_mode ?? 'countdown',
    focus_strictness: payload.focus_strictness ?? 'soft',
    status: 'active',
    started_at: now(),
    date: dayKey(),
    paper_id: payload.paper_id ?? null
  })

  const block = createEntity('blocks', {
    session_id: session.id,
    title: payload.block_title ?? session.title,
    block_type: payload.block_type ?? 'kill_zone',
    timer_mode: session.timer_mode,
    hard_stop: true,
    actual_start: now(),
    linked_question_id: payload.question_id ?? null,
    linked_topic_id: payload.topic_node_id ?? null
  })

  const subtasks = (payload.subtasks?.length ? payload.subtasks : defaultSubtasks()).map(
    (task: AnyRecord | string, index: number) =>
      createEntity('subtasks', {
        block_id: block.id,
        title: typeof task === 'string' ? task : task.title,
        target_minutes: typeof task === 'string' ? 10 : Number(task.target_minutes ?? 10),
        status: index === 0 ? 'active' : 'queued',
        started_at: index === 0 ? now() : null,
        linked_question_id: payload.question_id ?? null,
        linked_topic_id: payload.topic_node_id ?? null
      })
  )

  updateEntity('sessions', session.id, {
    active_block_id: block.id,
    active_subtask_id: subtasks[0]?.id ?? null
  })

  return { session: getEntity('sessions', session.id), block, subtasks }
}

function defaultSubtasks() {
  return [
    { title: 'Read and classify question', target_minutes: 5 },
    { title: 'Set up method and diagram', target_minutes: 10 },
    { title: 'Solve under timer', target_minutes: 25 },
    { title: 'Check units/signs/logic', target_minutes: 5 },
    { title: 'Mark and log errors', target_minutes: 15 }
  ]
}

export function pauseSession(sessionId: string) {
  return updateEntity('sessions', sessionId, { status: 'paused', paused_at: now() })
}

export function resumeSession(sessionId: string) {
  return updateEntity('sessions', sessionId, { status: 'active', paused_at: null })
}

export function completeSubtask(subtaskId: string, actualSeconds?: number) {
  const subtask = getEntity('subtasks', subtaskId)
  if (!subtask) throw new Error('Missing subtask')
  const start = subtask.started_at ? new Date(subtask.started_at).getTime() : Date.now()
  const elapsed = actualSeconds ?? Math.max(0, Math.round((Date.now() - start) / 1000))
  const completed = updateEntity('subtasks', subtaskId, {
    status: 'complete',
    completed_at: now(),
    actual_seconds: elapsed
  })
  const siblings = state.subtasks
    .filter((item) => item.block_id === subtask.block_id && item.status !== 'complete')
    .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))
  const nextTask = siblings[0]
  if (nextTask) updateEntity('subtasks', nextTask.id, { status: 'active', started_at: now() })
  return { completed, next: nextTask ? getEntity('subtasks', nextTask.id) : null }
}

export function completeSession(sessionId: string, summary?: string) {
  const subtasks = state.subtasks.filter((subtask) => {
    const block = state.blocks.find((item) => item.id === subtask.block_id)
    return block?.session_id === sessionId
  })
  const actualSeconds = subtasks.reduce((sum, task) => sum + Number(task.actual_seconds ?? 0), 0)
  return updateEntity('sessions', sessionId, {
    status: 'completed',
    completed_at: now(),
    actual_duration_minutes: Math.round(actualSeconds / 60),
    summary,
    xp_earned: 50 + Math.round(actualSeconds / 600)
  })
}

export function startAttempt(payload: AnyRecord) {
  const question = getEntity('questions', payload.question_id)
  if (!question) throw new Error('Question is required')
  const attemptCount = state.attempts.filter((attempt) => attempt.question_id === payload.question_id).length
  const attempt = createEntity('attempts', {
    question_id: payload.question_id,
    session_id: payload.session_id ?? null,
    attempt_number: attemptCount + 1,
    mode: payload.mode ?? 'kill_zone',
    status: 'Running',
    started_at: now(),
    time_target_seconds:
      payload.time_target_seconds ?? question.target_duration_seconds ?? (question.estimated_minutes ? question.estimated_minutes * 60 : 1500),
    confidence_before: payload.confidence_before ?? null
  })
  updateEntity('questions', question.id, { status: 'Attempted' })
  return attempt
}

export function markAttempt(attemptId: string, patch: AnyRecord) {
  const attempt = getEntity('attempts', attemptId)
  if (!attempt) throw new Error('Missing attempt')
  const endedAt = patch.ended_at ?? now()
  const duration =
    patch.duration_seconds ??
    (attempt.started_at ? Math.max(0, Math.round((new Date(endedAt).getTime() - new Date(attempt.started_at).getTime()) / 1000)) : null)
  const marks = Number(patch.marks_available ?? attempt.marks_available ?? 0)
  const score = patch.score_raw !== undefined && marks > 0 ? Math.round((Number(patch.score_raw) / marks) * 100) : patch.score_percent
  const updated = updateEntity('attempts', attemptId, {
    ...patch,
    ended_at: endedAt,
    duration_seconds: duration,
    score_percent: score ?? null,
    status: 'Marked',
    completed: true
  })
  createEntity('marking_records', {
    attempt_id: attemptId,
    question_id: attempt.question_id,
    score_raw: patch.score_raw ?? null,
    marks_available: marks || null,
    score_percent: score ?? null,
    first_wrong_line: patch.first_wrong_line ?? null,
    notes: patch.notes ?? null,
    title: `Marking for ${attempt.title ?? attempt.id}`
  })
  const reattemptDue = score !== undefined && Number(score) < 70
  updateEntity('questions', attempt.question_id, {
    status: reattemptDue ? 'Reattempt Due' : 'Marked',
    retest_due_at: reattemptDue ? addDays(2) : null
  })
  return updated
}

export function exportAiBundle(attemptId: string) {
  const attempt = getEntity('attempts', attemptId)
  if (!attempt) throw new Error('Missing attempt')
  const question = getEntity('questions', attempt.question_id)
  const bundle = `# AI Marking Bundle

## Question Metadata
- ID: ${question?.id ?? attempt.question_id}
- Paper: ${question?.paper_number ?? 'unknown'}
- Year: ${question?.year ?? 'unknown'}
- Question: ${question?.question_number ?? 'unknown'}${question?.subquestion ?? ''}
- Topic tags: ${(question?.topic_tags ?? []).join(', ')}
- Target time: ${attempt.time_target_seconds ?? question?.target_duration_seconds ?? 'unknown'} seconds

## Question Text
${question?.clean_text ?? question?.raw_text ?? question?.prompt_text ?? 'Paste question text here.'}

## My Attempt
Paste or describe the attempt here. If a scan is attached in Schols OS, refer to it by filename.

## Marking Request
Mark brutally as a strict Schols examiner. Return:
1. Score out of available marks.
2. First wrong line.
3. Exact marks lost.
4. Error taxonomy.
5. Correct exam-script solution.
6. Minimal drill to prevent recurrence.
7. JSON block matching the Schols OS AI feedback schema.`
  const file = path.join(currentWorkspacePath, 'exports', 'ai_handoff_bundles', `${attempt.id}.md`)
  fs.writeFileSync(file, bundle, 'utf8')
  appendActivity('attempts', attemptId, 'ai_bundle.exported', { file })
  return { bundle, file }
}

export function importAiFeedback(jsonText: string) {
  const feedback = JSON.parse(jsonText)
  const attempt = markAttempt(feedback.attemptId, {
    score_raw: feedback.scoreRaw,
    marks_available: feedback.marksAvailable,
    score_percent: feedback.scorePercent,
    first_wrong_line: feedback.firstWrongLine,
    notes: feedback.summary,
    ai_marked: true
  })
  const errors = (feedback.errors ?? []).map((item: AnyRecord) =>
    createEntity('errors', {
      attempt_id: feedback.attemptId,
      question_id: feedback.questionId,
      error_type: item.errorType,
      error_subtype: item.errorSubtype,
      severity: item.severity,
      root_cause: item.rootCause,
      lost_marks_estimate: item.lostMarksEstimate,
      fix_action: item.fixAction,
      retest_due_at: addDays(2)
    })
  )
  return { attempt, errors }
}

export function resolveError(errorId: string, resolutionAttemptId?: string, overrideReason?: string) {
  const error = getEntity('errors', errorId)
  if (!error) throw new Error('Missing error')
  if (!resolutionAttemptId && !overrideReason) {
    throw new Error('Resolving an error requires a linked retest attempt or an explicit override reason.')
  }
  return updateEntity('errors', errorId, {
    status: 'Resolved',
    resolved_at: now(),
    resolution_attempt_id: resolutionAttemptId ?? null,
    resolution_override_reason: overrideReason ?? null
  })
}

export function reopenError(errorId: string) {
  const error = getEntity('errors', errorId)
  return updateEntity('errors', errorId, {
    status: 'Recurring',
    resolved_at: null,
    recurrence_count: Number(error?.recurrence_count ?? 0) + 1,
    retest_due_at: addDays(1)
  })
}

export function queueDueDrills(limit = 20) {
  const today = dayKey()
  return state.drill_items
    .filter((item) => !item.archived_at && (!item.next_due_at || String(item.next_due_at).slice(0, 10) <= today))
    .slice(0, limit)
}

export function submitDrillResult(drillItemId: string, result: 'pass' | 'fail' | 'shaky', durationSeconds?: number) {
  const item = getEntity('drill_items', drillItemId)
  if (!item) throw new Error('Missing drill item')
  const interval = result === 'pass' ? Math.min(30, Math.max(1, Number(item.interval_days ?? 1) * 2)) : result === 'shaky' ? 1 : 0
  const streak = result === 'pass' ? Number(item.streak ?? 0) + 1 : 0
  const updated = updateEntity('drill_items', drillItemId, {
    last_result: result,
    total_attempts: Number(item.total_attempts ?? 0) + 1,
    streak,
    interval_days: interval || 1,
    next_due_at: interval === 0 ? dayKey() : addDays(interval)
  })
  const drillResult = createEntity('drill_results', {
    drill_item_id: drillItemId,
    result,
    duration_seconds: durationSeconds ?? null,
    title: `${result} - ${item.prompt}`
  })
  return { item: updated, result: drillResult }
}

export function morningKillTest() {
  return queueDueDrills(5)
}

export function dashboardSummary(): DashboardSummary {
  const today = dayKey()
  const weekAgo = new Date()
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7)
  const weekIso = weekAgo.toISOString()
  const attemptsThisWeek = state.attempts.filter((attempt) => String(attempt.created_at) >= weekIso)
  const marked = attemptsThisWeek.filter((attempt) => attempt.status === 'Marked' || attempt.status === 'Reviewed')
  const dueErrors = state.errors.filter(
    (error) => !['Resolved', 'Archived'].includes(error.status) && (!error.retest_due_at || String(error.retest_due_at) <= today)
  )
  const reattempts = state.questions
    .filter((question) => question.status === 'Reattempt Due' || (question.retest_due_at && question.retest_due_at <= today))
    .sort((a, b) => {
      const priorityScore = { P0: 0, P1: 1, P2: 2, P3: 3, P4: 4 } as Record<string, number>
      return (
        (priorityScore[a.priority ?? 'P2'] ?? 2) - (priorityScore[b.priority ?? 'P2'] ?? 2) ||
        String(a.retest_due_at ?? '').localeCompare(String(b.retest_due_at ?? ''))
      )
    })
  const weak = computeWeakPaper()
  const paperHealth = computePaperHealth()
  const activeSession = state.sessions.find((session) => session.status === 'active') ?? null
  const focusedMinutesToday = state.sessions
    .filter((session) => session.date === today || String(session.created_at ?? '').startsWith(today))
    .reduce((sum, session) => sum + Number(session.actual_duration_minutes ?? 0), 0)
  const dailyTargetHours = 12
  const nextAction =
    activeSession?.title ??
    (dueErrors.length
      ? `Retest ${dueErrors[0].title ?? dueErrors[0].error_type}`
      : reattempts.length
        ? `Reattempt ${reattempts[0].title}`
        : queueDueDrills(1)[0]?.prompt
          ? 'Run Morning Kill Test'
          : 'Import questions and start the first timed attempt')

  return {
    nextAction,
    weakPaper: weak,
    paperHealth,
    dueErrors: dueErrors.length,
    dueDrills: queueDueDrills(999).length,
    reattemptsDue: reattempts.length,
    reattemptQueue: reattempts.slice(0, 8).map((question) => ({
      id: question.id,
      title: question.title,
      paper_number: question.paper_number,
      retest_due_at: question.retest_due_at,
      priority: question.priority
    })),
    openAwardKillers: state.errors.filter((error) => error.severity === 'award_killer' && !['Resolved', 'Archived'].includes(error.status)).length,
    attemptsThisWeek: attemptsThisWeek.length,
    markedAttemptsThisWeek: marked.length,
    focusedHoursThisWeek:
      state.sessions
        .filter((session) => String(session.created_at) >= weekIso)
        .reduce((sum, session) => sum + Number(session.actual_duration_minutes ?? 0), 0) / 60,
    focusedHoursToday: focusedMinutesToday / 60,
    dailyTargetHours,
    dailyProgressPercent: Math.min(100, Math.round((focusedMinutesToday / (dailyTargetHours * 60)) * 100)),
    questionsReady: state.questions.filter((question) => ['Ready', 'Active', 'Reattempt Due'].includes(question.status)).length,
    totalXp: state.rewards.reduce((sum, reward) => sum + Number(reward.xp_delta ?? 0), 0),
    activeSession: activeSession as Session | null,
    recentActivity: state.activity_events.slice(-12).reverse() as ActivityEvent[]
  }
}

function computeWeakPaper() {
  return computePaperHealth().sort((a, b) => a.health - b.health)[0]
}

function computePaperHealth() {
  const paperNumbers = Array.from(new Set([...state.papers.map((paper) => paper.paper_number), ...state.questions.map((question) => question.paper_number)])).filter(Boolean)
  if (paperNumbers.length === 0) return []
  return paperNumbers.map((paperNumber) => {
    const questions = state.questions.filter((question) => Number(question.paper_number) === Number(paperNumber))
    const attempts = state.attempts.filter((attempt) => questions.some((question) => question.id === attempt.question_id))
    const errors = state.errors.filter((error) => questions.some((question) => question.id === error.question_id) && !['Resolved', 'Archived'].includes(error.status))
    const coverage = questions.length ? attempts.length / questions.length : 0
    const avgScore =
      attempts.length > 0
        ? attempts.reduce((sum, attempt) => sum + Number(attempt.score_percent ?? 0), 0) / attempts.length / 100
        : 0
    const errorPenalty = Math.min(1, errors.length / Math.max(1, questions.length))
    const health = Math.round(Math.max(0, Math.min(100, coverage * 35 + avgScore * 45 + (1 - errorPenalty) * 20)))
    return {
      paper_number: Number(paperNumber),
      label: `Paper ${paperNumber}`,
      health,
      reason: `${Math.round(coverage * 100)}% coverage, ${errors.length} open errors`
    }
  })
}

export function progressAnalytics() {
  const byPaper = [1, 2, 3].map((paperNumber) => {
    const questions = state.questions.filter((question) => Number(question.paper_number) === paperNumber)
    const attempts = state.attempts.filter((attempt) => questions.some((question) => question.id === attempt.question_id))
    const errors = state.errors.filter((error) => questions.some((question) => question.id === error.question_id))
    const latestScore = attempts
      .filter((attempt) => attempt.score_percent !== null && attempt.score_percent !== undefined)
      .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))[0]?.score_percent
    return {
      paperNumber,
      questions: questions.length,
      attempts: attempts.length,
      errors: errors.filter((error) => !['Resolved', 'Archived'].includes(error.status)).length,
      latestScore: latestScore ?? null
    }
  })
  const errorTypes = state.errors.reduce((acc, error) => {
    acc[error.error_type] = (acc[error.error_type] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  return {
    byPaper,
    errorTypes,
    paperHealth: computePaperHealth(),
    heatmap: Array.from({ length: 28 }, (_, index) => {
      const date = new Date()
      date.setUTCDate(date.getUTCDate() - (27 - index))
      const key = date.toISOString().slice(0, 10)
      return {
        date: key,
        minutes: state.sessions
          .filter((session) => session.date === key || String(session.created_at ?? '').startsWith(key))
          .reduce((sum, session) => sum + Number(session.actual_duration_minutes ?? 0), 0),
        attempts: state.attempts.filter((attempt) => String(attempt.created_at ?? '').startsWith(key)).length,
        errors: state.errors.filter((error) => String(error.created_at ?? '').startsWith(key)).length
      }
    }),
    topics: state.topic_nodes,
    attempts: state.attempts,
    errors: state.errors,
    weakPaper: computeWeakPaper()
  }
}

export function logFocusEvent(payload: AnyRecord) {
  return createEntity('focus_events', {
    session_id: payload.session_id,
    event_type: payload.event_type,
    occurred_at: now(),
    duration_seconds: payload.duration_seconds ?? null,
    notes: payload.notes ?? null,
    title: `Focus ${payload.event_type}`
  })
}

export function emergencyUnlock(payload: AnyRecord) {
  return createEntity('focus_events', {
    session_id: payload.session_id ?? null,
    event_type: 'emergency_unlock',
    occurred_at: now(),
    notes: payload.reason ?? 'Emergency unlock',
    title: 'Emergency unlock'
  })
}

export function configureRemote(remote: string) {
  updateWorkspaceConfig({ git_remote: remote })
  return getWorkspace()
}

export function syncStatus() {
  const gitDir = path.join(currentWorkspacePath, '.git')
  return {
    initialized: fs.existsSync(gitDir),
    remote: workspaceConfig?.git_remote ?? null,
    lastSyncAt: workspaceConfig?.last_sync_at ?? null,
    storageMode: mode
  }
}

function runGit(args: string[]) {
  return execFileSync('git', args, {
    cwd: currentWorkspacePath,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

export function runSync() {
  createSnapshot('pre-sync')
  const steps: string[] = []
  try {
    if (!fs.existsSync(path.join(currentWorkspacePath, '.git'))) {
      runGit(['init'])
      steps.push('git init')
    }
    const attributes = path.join(currentWorkspacePath, '.gitattributes')
    if (!fs.existsSync(attributes)) {
      fs.writeFileSync(attributes, 'materials/** filter=lfs diff=lfs merge=lfs -text\n', 'utf8')
      steps.push('created .gitattributes for Git LFS')
    }
    const remote = workspaceConfig?.git_remote
    if (remote) {
      try {
        runGit(['remote', 'add', 'origin', remote])
        steps.push('remote added')
      } catch {
        runGit(['remote', 'set-url', 'origin', remote])
        steps.push('remote updated')
      }
      try {
        runGit(['pull', '--rebase', '--autostash', 'origin', 'main'])
        steps.push('pulled remote events')
      } catch (error) {
        createConflictReport('pull-failed', error)
        steps.push('pull created conflict report')
      }
    }
    runGit(['add', 'events', 'materials', 'founding_docs', 'exports', 'templates', WORKSPACE_CONFIG_NAME, '.gitattributes'])
    try {
      runGit(['commit', '-m', `sync: schols workspace ${now()}`])
      steps.push('committed local events')
    } catch {
      steps.push('nothing new to commit')
    }
    if (remote) {
      runGit(['branch', '-M', 'main'])
      runGit(['push', '-u', 'origin', 'main'])
      steps.push('pushed to remote')
    }
    updateWorkspaceConfig({ last_sync_at: now() })
    createEntity('sync_events', {
      event_type: 'git_sync',
      status: 'ok',
      details_json: JSON.stringify({ steps }),
      title: 'Git sync'
    })
    return { ok: true, steps }
  } catch (error) {
    createConflictReport('sync-failed', error)
    createEntity('sync_events', {
      event_type: 'git_sync',
      status: 'failed',
      details_json: JSON.stringify({ error: String(error), steps }),
      title: 'Git sync failed'
    })
    return { ok: false, steps, error: String(error) }
  }
}

function createConflictReport(reason: string, error: unknown) {
  const file = path.join(currentWorkspacePath, 'sync', 'conflict_reports', `${reason}-${now().replace(/[:.]/g, '-')}.json`)
  writeJson(file, { reason, error: String(error), created_at: now() })
  createEntity('conflicts', {
    title: reason,
    status: 'open',
    reason,
    report_path: file,
    details_json: JSON.stringify({ error: String(error) })
  })
}

export function replayEvents() {
  const eventDir = path.join(currentWorkspacePath, 'events')
  const seen = new Set(state.sync_events.map((event) => event.event_id).filter(Boolean))
  let imported = 0
  for (const file of fs.readdirSync(eventDir).filter((item) => item.endsWith('.jsonl'))) {
    const lines = fs.readFileSync(path.join(eventDir, file), 'utf8').split(/\r?\n/).filter(Boolean)
    for (const line of lines) {
      const event = JSON.parse(line)
      if (seen.has(event.eventId)) continue
      const table = event.entityType as EntityTable
      if (!entityTables.includes(table)) continue
      if (event.action === 'create') {
        const existing = getEntity(table, event.entityId)
        if (!existing) {
          state[table].push(event.payload)
          persistTable(table)
        }
      }
      if (event.action === 'update') {
        const existing = getEntity(table, event.entityId)
        if (existing) updateEntity(table, event.entityId, event.payload)
      }
      createEntity('sync_events', {
        event_id: event.eventId,
        event_type: 'event_replay',
        status: 'ok',
        details_json: line,
        title: `Replay ${event.entityType}`
      })
      imported += 1
    }
  }
  return { imported }
}

export const TEMPLATE_FILES: Record<string, string> = {
  'papers.csv': `paper_id,name,paper_number,year,duration_minutes,source_type,notes
PAPER-2024-1,Engineering Scholarship Paper I 2024,1,2024,180,schols,
PAPER-2024-2,Engineering Scholarship Paper II 2024,2,2024,180,schols,
`,
  'source_documents.csv': `source_document_id,title,doc_type,paper_number,year,module_code,file_path,ocr_status,page_count,notes
SRC-001,2024 Engineering Schols Paper II,past_paper,2,2024,,materials/papers/2024_paper_2.pdf,complete,12,
`,
  'questions.csv': `question_id,year,paper_number,question_number,subquestion,page_start,page_end,raw_text,clean_text,content_format,marks_available,estimated_minutes,primary_topic_id,topic_tags,technique_tags,difficulty,source_document_id,schols_twist,status,domain_tag,topic_family,asset_type
Q-2024-P2-03A,2024,2,3,a,4,4,"Raw OCR text with LaTeX: Find $M(x)$ for a beam with load $w(x)=kx$.","Find the bending moment $M(x)$ if \\(\\frac{dV}{dx}=-w(x)\\). Use \\[\\frac{dM}{dx}=V(x)\\] and state boundary conditions.",latex,20,25,TOP-P2-STAT-001,"Statics;Beams","Tech-FBD;Tech-Moments",4,SRC-001,"Non-obvious support reaction geometry with $R_A$ and $R_B$",Ready,P2-Mechanics,T-Statics-Structures,Type-PPQ
`,
  'topic_nodes.csv': `topic_id,paper_number,module_code,topic_name,parent_topic,topic_type,domain_tag,topic_family,technique_tags,asset_type,roi_band,roi_score,rote_mark,friction_score,exam_frequency,mastery_standard,target_reps,status
TOP-P3-CIR-001,3,1E6,Thevenin Equivalent,Circuit Theorems,problem_type,P3-Elec,T-AnalogueCircuits,Tech-TheveninTheorem,Type-PPQ,HIGH,90,75,35,7,timed_question,40,Active
`,
  'techniques.csv': `technique_id,name,domain_tag,topic_family,roi_band,rote_mark,first_principle,kill_test
TECH-THEVENIN,Tech-TheveninTheorem,P3-Elec,T-AnalogueCircuits,HIGH,80,"Linearity and source transformation","Reduce a 3-source circuit to Thevenin equivalent in 5 min"
`,
  'drill_items.csv': `drill_id,topic_node_id,paper_id,question_id,derivation_id,drill_type,prompt,answer,content_format,target_seconds,difficulty,next_due_at,tags
DRILL-001,TOP-P3-CIR-001,,,,flash,"State Thevenin theorem and write $V_{th}$ in terms of the open-circuit voltage.","Any linear network can be replaced by $V_{th}$ in series with $R_{th}$.",latex,5,2,2026-05-05,"circuits;thevenin"
`,
  'derivations.csv': `derivation_id,topic_node_id,name,final_form,skeleton_steps,common_failures,prerequisites,content_format,mastery_state
DER-001,TOP-P2-BEAM-001,Euler-Bernoulli bending equation,"\\[\\frac{M}{I}=\\frac{\\sigma}{y}=\\frac{E}{R}\\]","Assume plane sections; relate strain to curvature; apply Hooke; connect stress resultants","Wrong neutral axis; wrong second moment","Hooke's law; curvature; moment of area",latex,Active
`,
  'attempts.csv': `attempt_id,question_id,session_id,attempt_number,mode,started_at,ended_at,duration_seconds,time_target_seconds,score_raw,marks_available,score_percent,used_notes,peeked_solution,completed,reflection_short,next_action
ATT-001,Q-2024-P2-03A,SES-001,1,kill_zone,2026-05-04T09:00:00.000Z,2026-05-04T09:27:00.000Z,1620,1500,12,20,60,false,false,true,"FBD setup wrong","Do 3 support reaction drills"
`,
  'errors.csv': `error_id,attempt_id,question_id,topic_node_id,error_type,error_subtype,severity,root_cause,lost_marks_estimate,fix_action,status,retest_due_at
ERR-001,ATT-001,Q-2024-P2-03A,TOP-P2-STAT-001,setup_failure,FBD_missing_force,award_killer,"Ignored horizontal reaction at pin",5,"Do 3 pin-support FBD drills",Open,2026-05-06
`,
  'materials_manifest.csv': `attachment_id,original_filename,stored_path,mime_type,hash,size_bytes,linked_entity_type,linked_entity_id
ATTACH-001,2024_paper_2.pdf,materials/papers/2024_paper_2.pdf,application/pdf,,0,paper,PAPER-2024-2
`,
  'global_import_schema.csv': `kind,id,title,paper_number,year,question_number,subquestion,primary_topic_id,topic_name,domain_tag,topic_family,technique_tags,asset_type,content_format,text,source_document_id,linked_attachment_path,status,priority
topic,TOP-P2-STAT-001,Statics and support reactions,2,,,,,Statics and support reactions,P2-Mechanics,T-Statics-Structures,"Tech-FBD;Tech-Moments",Type-Topic,plain,,,,Active,P1
question,Q-2024-P2-03A,2024 P2 Q3a,2,2024,3,a,TOP-P2-STAT-001,,P2-Mechanics,T-Statics-Structures,"Tech-FBD;Tech-Moments",Type-PPQ,latex,"Find \\(R_A\\), \\(R_B\\), then derive \\[M(x)=R_Ax-\\frac{wx^2}{2}\\].",SRC-001,materials/screenshots/q-2024-p2-03a.png,Ready,P1
material,ATTACH-Q-2024-P2-03A,Question 3a diagram,2,2024,3,a,TOP-P2-STAT-001,,P2-Mechanics,T-Statics-Structures,Tech-FBD,Type-Diagram,plain,,SRC-001,materials/screenshots/q-2024-p2-03a.png,Ready,P2
`,
  'ai_marking_feedback.json': `{
  "questionId": "Q-2024-P2-03A",
  "attemptId": "ATT-001",
  "scoreRaw": 12,
  "marksAvailable": 20,
  "scorePercent": 60,
  "firstWrongLine": "Moment equation about A omitted horizontal reaction effect",
  "summary": "The method was mostly correct but the FBD setup missed a support reaction.",
  "errors": [
    {
      "errorType": "setup_failure",
      "errorSubtype": "FBD_missing_force",
      "severity": "award_killer",
      "rootCause": "Ignored horizontal reaction component at pin support",
      "lostMarksEstimate": 5,
      "fixAction": "Complete 3 pin-support FBD drills and reattempt a similar beam question in 48 hours"
    }
  ],
  "correctedSolutionMarkdown": "...",
  "nextAction": "Reattempt related support reaction question"
}
`,
  'founding_document_template.md': `---
topic_id: TOP-P3-CIR-001
status: draft
created_from: external_ai_handoff
last_reviewed: 2026-05-04
---

# Topic Name

## 1. What this topic is really about

## 2. First principles

## 3. Definitions

## 4. Formula bank

## 5. Derivations

## 6. Question archetypes

## 7. Exam script recipes

## 8. Common traps

## 9. Past-paper map

## 10. Minimum mastery standard

## 11. Kill-test standard

## 12. My best attempt links

## 13. Error history
`,
  'IMPORT_GUIDE.md': `# Schols OS Import Guide

Use these templates to bring your real documents into the app without committing private study material to the app source repo.

## Priority order
1. Import papers.csv.
2. Import source_documents.csv for PDFs/OCR files you already placed in the workspace materials folders.
3. Import topic_nodes.csv and techniques.csv.
4. Import questions.csv.
5. Import drill_items.csv and derivations.csv.
6. Import attempts.csv/errors.csv only if you are migrating prior work.

## Required idea
Every question should eventually have:
- paper_number, year, question_number, subquestion
- clean_text or raw_text
- primary_topic_id where known
- domain_tag
- topic_family
- up to two technique_tags
- asset_type
- difficulty
- estimated_minutes

## Global schema for crosslinking questions to topics
\`global_import_schema.csv\` is the planning sheet for a whole import batch. It is not imported directly; split or copy its rows into the real templates:
- \`kind=topic\` rows become \`topic_nodes.csv\`.
- \`kind=question\` rows become \`questions.csv\`.
- \`kind=material\` rows become \`materials_manifest.csv\`.

Schols OS links a question to a topic using this order:
1. Exact \`primary_topic_id\` equals the topic row's \`topic_id\`.
2. Same \`topic_family\`.
3. \`topic_tags\` contains the topic name, topic id, or topic family.
4. \`technique_tags\` overlap.

Use \`primary_topic_id\` whenever you know it. Use \`topic_family\` and \`technique_tags\` for broad search and weak-node analytics.

## LaTeX in CSV
Schols OS renders LaTeX in question prompts, Schols twists, drill prompts, drill answers, and error notes. Use standard delimiters:
- Inline maths: $M(x)$ or \\(M(x)\\)
- Display maths: $$E=mc^2$$ or \\[E=mc^2\\]

Put \`latex\` or \`markdown_latex\` in the optional \`content_format\` column when the row contains maths. The renderer still auto-detects delimiters, so older CSVs without that column continue to work.

CSV rules matter when importing exam papers:
- Quote any cell containing commas, line breaks, or display equations.
- Keep LaTeX backslashes as normal single backslashes, for example \\frac{dM}{dx}.
- If a text cell contains a literal double quote, write it twice inside the quoted CSV cell.

Example question cell:
"Show that \\(\\frac{dM}{dx}=V\\), then compute \\[M(x)=R_Ax-\\frac{wx^2}{2}\\]."

## Files
Store actual PDFs and images under materials/. The CSV should reference their workspace-relative paths.

## AI
No AI API is called by the app. Export AI handoff bundles, use external tools, then paste the JSON feedback using ai_marking_feedback.json as the shape.
`
}
