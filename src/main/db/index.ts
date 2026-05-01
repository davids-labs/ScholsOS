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
type ImportCsvOptions = {
  sourceName?: string | null
  sourcePath?: string | null
  sourceType?: 'file' | 'paste' | 'seed'
}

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
  paper_first_migrated_at?: string | null
}

const now = () => new Date().toISOString()
const id = (prefix: string) => `${prefix}_${crypto.randomUUID()}`
const dayKey = () => now().slice(0, 10)
const monthKey = () => now().slice(0, 7)
const literalTextColumns = new Set([
  'raw_text',
  'clean_text',
  'clean_latex',
  'prompt_text',
  'prompt_latex',
  'answer_latex',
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
    return record.id ?? [record.paper_id ?? '', record.year ?? '', record.paper_number ?? '', record.question_number ?? '', record.subquestion ?? ''].join('|')
  }
  if (table === 'papers') return record.id ?? [record.paper_number ?? '', record.subject_id ?? '', record.source_type ?? '', record.year ?? '', record.paper_name ?? record.name ?? ''].join('|')
  if (table === 'topics') return record.id ?? [record.paper_number ?? '', record.subject_id ?? '', record.topic_name ?? ''].join('|')
  if (table === 'topic_nodes') return record.id ?? [record.paper_number ?? '', record.topic_name ?? ''].join('|')
  if (table === 'drills') return record.id ?? [record.parent_question_id ?? '', record.topic_id ?? '', record.prompt_latex ?? ''].join('|')
  if (table === 'drill_items') return record.id ?? [record.topic_node_id ?? '', record.prompt ?? ''].join('|')
  if (table === 'materials') return record.id ?? [record.file_path ?? '', record.url ?? '', record.title ?? ''].join('|')
  if (table === 'subjects') return record.id ?? [record.paper_number ?? '', record.name ?? ''].join('|')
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
    archived_at: Object.prototype.hasOwnProperty.call(data, 'archived_at')
      ? data.archived_at
      : existing?.archived_at ?? null
  }
  normalizeTagFields(record)

  if (table === 'subjects') {
    record.name = record.name ?? record.subject_name ?? record.id
    record.title = record.title ?? record.name
  }

  if (table === 'papers') {
    record.paper_name = record.paper_name ?? record.name ?? record.title ?? `Paper ${record.paper_number ?? '?'}`
    record.name = record.name ?? record.paper_name
    record.subject_id = record.subject_id ?? `PAPER_${record.paper_number ?? 'GEN'}`
    record.subject_name = record.subject_name ?? record.subject_id
    record.source_type = record.source_type ?? 'exam'
    record.title = record.title ?? record.paper_name
  }

  if (table === 'topics') {
    record.topic_name = record.topic_name ?? record.title ?? 'Untitled topic'
    record.topic_family = record.topic_family ?? record.domain_tag ?? null
    record.roi = Number(record.roi ?? record.roi_score ?? 5)
    record.rote_score = Number(record.rote_score ?? record.rote_mark ?? 50)
    record.title = record.title ?? record.topic_name
  }

  if (table === 'questions') {
    record.paper_id = record.paper_id ?? record.paperId ?? null
    record.subject_id = record.subject_id ?? record.subjectId ?? guessSubjectId(record.paper_number)
    record.source_type = record.source_type ?? 'exam'
    record.topic_id = record.topic_id ?? record.primary_topic_id ?? null
    record.clean_latex = record.clean_latex ?? record.clean_text ?? record.raw_text ?? record.prompt_text ?? ''
    record.marks = Number(record.marks ?? record.marks_available ?? 0) || undefined
    record.tags = record.tags ?? record.topic_tags ?? []
    record.status = record.status ?? (record.topic_tags?.length || record.primary_topic_id ? 'Ready' : 'Triage')
    record.priority = record.priority ?? 'P2'
    record.title =
      record.title ??
      `${record.year ?? 'Unknown'} P${record.paper_number ?? '?'} Q${record.question_number ?? '?'}${record.subquestion ?? ''}`
  }

  if (table === 'drills') {
    record.prompt_latex = record.prompt_latex ?? record.prompt ?? ''
    record.answer_latex = record.answer_latex ?? record.answer ?? ''
    record.tags = record.tags ?? []
    record.title = record.title ?? String(record.prompt_latex).slice(0, 90)
  }

  if (table === 'materials') {
    record.title = record.title ?? record.original_filename ?? path.basename(String(record.file_path ?? 'Material'))
    record.material_type = record.material_type ?? materialTypeFromPath(record.file_path ?? record.stored_path ?? record.url)
    record.file_path = record.file_path ?? record.stored_path ?? null
    record.tags = record.tags ?? []
  }

  if (table === 'attempt_attachments') {
    record.file_type = record.file_type ?? 'image'
    record.title = record.title ?? 'Attempt attachment'
  }

  if (table === 'error_tallies') {
    record.error_type = record.error_type ?? 'concept'
    record.comment = record.comment ?? record.root_cause ?? ''
    record.count = Number(record.count ?? 1)
    record.title = record.title ?? `${record.error_type}: ${record.comment}`.slice(0, 120)
  }

  if (table === 'plan_blocks') {
    record.status = record.status ?? 'planned'
    record.title = record.title ?? 'Study block'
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

function guessSubjectId(paperNumber?: number | string | null) {
  if (paperNumber === undefined || paperNumber === null || paperNumber === '') return 'GENERAL'
  if (Number(paperNumber) === 1) return 'XSCH3101'
  if (Number(paperNumber) === 2) return 'XSCH3102'
  if (Number(paperNumber) === 3) return 'XSCH3103'
  return `PAPER_${paperNumber}`
}

function materialTypeFromPath(value?: string | null) {
  const ext = path.extname(String(value ?? '')).toLowerCase()
  if (ext === '.pdf') return 'pdf'
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext)) return 'image'
  if (ext === '.md') return 'markdown'
  if (ext === '.txt') return 'text'
  if (ext === '.tex') return 'latex'
  if (String(value ?? '').startsWith('http')) return 'url'
  return 'other'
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
    subjects: 'SUBJ',
    papers: 'PAPER',
    topics: 'TOPIC',
    source_documents: 'SRC',
    questions: 'Q',
    topic_nodes: 'TOP',
    drills: 'DRILL',
    techniques: 'TECH',
    labels: 'LBL',
    attempts: 'ATT',
    attempt_attachments: 'AATT',
    error_tallies: 'ETAL',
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
    materials: 'MAT',
    resource_attachments: 'ATTACH',
    material_links: 'MLINK',
    plan_blocks: 'PLAN',
    activity_events: 'ACT',
    cycles: 'CYC',
    projects: 'PROJ',
    daily_plans: 'DAY',
    weekly_audits: 'AUDIT',
    rewards: 'XP',
    focus_events: 'FOCUS',
    sync_events: 'SYNC',
    import_batches: 'IMPORT',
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
    // Create exam simulation tables for high-fidelity exam workflows
    sqlite
      .prepare(
        `CREATE TABLE IF NOT EXISTS exam_simulations (
          id TEXT PRIMARY KEY,
          paper_number INTEGER,
          year INTEGER,
          mode TEXT NOT NULL,
          timer_minutes INTEGER NOT NULL,
          started_at TEXT NOT NULL,
          ended_at TEXT,
          total_marks_available INTEGER,
          total_marks_awarded INTEGER,
          floor_threshold INTEGER DEFAULT 65,
          verdict TEXT,
          contamination_flag INTEGER DEFAULT 0,
          notes TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )`
      )
      .run()

    sqlite
      .prepare(
        `CREATE TABLE IF NOT EXISTS exam_simulation_questions (
          id TEXT PRIMARY KEY,
          sim_id TEXT NOT NULL,
          question_id TEXT,
          question_slot TEXT NOT NULL,
          question_order INTEGER,
          started_at TEXT,
          ended_at TEXT,
          elapsed_seconds INTEGER,
          target_seconds INTEGER,
          status TEXT DEFAULT 'unseen',
          marks_available INTEGER,
          marks_awarded INTEGER,
          created_at TEXT NOT NULL,
          FOREIGN KEY (sim_id) REFERENCES exam_simulations(id)
        )`
      )
      .run()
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
  if (!workspaceConfig?.paper_first_migrated_at) {
    createSnapshot('pre-paper-first-refactor')
    updateWorkspaceConfig({ paper_first_migrated_at: now() })
  }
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
  const includeArchived = Boolean(filters.includeArchived)
  const onlyArchived = Boolean(filters.onlyArchived)
  const records = state[table] ?? []
  return records
    .filter((record) => {
      if (onlyArchived) return Boolean(record.archived_at)
      if (includeArchived) return true
      return !record.archived_at
    })
    .filter((record) => {
      for (const [key, value] of Object.entries(filters)) {
        if (key === 'includeArchived' || key === 'onlyArchived') continue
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

export function deleteEntity(table: EntityTable, entityId: string) {
  const index = state[table].findIndex((record) => record.id === entityId)
  if (index === -1) throw new Error(`Missing ${table} record ${entityId}`)
  const [deleted] = state[table].splice(index, 1)
  if (sqlite) {
    sqlite.prepare(`DELETE FROM ${table} WHERE id = ?`).run(entityId)
  } else {
    persistTable(table)
  }
  return { deleted: true, record: deleted }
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
  if (entity === 'drill_items') return 'drill_items'
  if (entity === 'topic_nodes') return 'topic_nodes'
  return entity
}

function requiredColumns(entity: ImportEntity) {
  const map: Record<ImportEntity, string[]> = {
    papers: ['paper_name', 'paper_number', 'subject_id'],
    topics: ['topic_name'],
    source_documents: ['title', 'doc_type'],
    questions: ['paper_id', 'paper_number', 'question_number', 'clean_latex'],
    topic_nodes: ['topic_name', 'topic_type'],
    techniques: ['name'],
    drills: ['prompt_latex', 'drill_type'],
    drill_items: ['prompt', 'answer', 'drill_type'],
    derivations: ['name'],
    attempts: ['question_id', 'mode'],
    errors: ['question_id', 'error_type', 'root_cause'],
    error_tallies: ['question_id', 'error_type', 'comment'],
    materials: ['title', 'material_type'],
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

export function importCsv(
  entity: ImportEntity,
  csvText: string,
  conflict: 'skip' | 'update' | 'duplicate' = 'skip',
  options: ImportCsvOptions = {}
) {
  createSnapshot(`pre-import-${entity}`)
  const rows = parseCsv(csvText)
  const table = tableForImport(entity)
  const batchId = id('IMPORT')
  const sourceName = options.sourceName ?? `${entity}-${options.sourceType ?? 'paste'}-${now().replace(/[:.]/g, '-')}.csv`
  const storedCsvPath = storeImportCsv(batchId, entity, sourceName, csvText)
  const report: ImportReport = {
    entity,
    batchId,
    sourceName,
    storedCsvPath,
    imported: 0,
    updated: 0,
    skippedDuplicates: 0,
    needsTriage: 0,
    importedIds: [],
    updatedIds: [],
    skippedDuplicateIds: [],
    errors: []
  }

  createEntity('import_batches', {
    id: batchId,
    title: sourceName,
    entity,
    table,
    source_type: options.sourceType ?? 'paste',
    source_name: sourceName,
    source_path: options.sourcePath ?? null,
    stored_csv_path: storedCsvPath,
    conflict,
    total_rows: rows.length,
    imported: 0,
    updated: 0,
    skippedDuplicates: 0,
    needsTriage: 0,
    imported_ids: [],
    updated_ids: [],
    skipped_duplicate_ids: [],
    errors_json: '[]'
  }, 'import_batches.created')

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
      report.skippedDuplicateIds?.push(duplicate.id)
      return
    }
    if (duplicate && conflict === 'update') {
      updateEntity(table, duplicate.id, {
        ...data,
        last_import_batch_id: batchId,
        last_import_source_name: sourceName
      })
      report.updated += 1
      report.updatedIds?.push(duplicate.id)
      return
    }
    const record = createEntity(table, {
      ...data,
      import_batch_id: batchId,
      import_source_name: sourceName,
      last_import_batch_id: batchId,
      last_import_source_name: sourceName
    }, `${entity}.imported`)
    if (table === 'questions' && record.status === 'Triage') report.needsTriage += 1
    report.imported += 1
    report.importedIds?.push(record.id)
  })

  updateEntity('import_batches', batchId, {
    imported: report.imported,
    updated: report.updated,
    skippedDuplicates: report.skippedDuplicates,
    needsTriage: report.needsTriage,
    imported_ids: report.importedIds ?? [],
    updated_ids: report.updatedIds ?? [],
    skipped_duplicate_ids: report.skippedDuplicateIds ?? [],
    errors_json: JSON.stringify(report.errors),
    status: report.errors.length ? 'partial' : 'ok'
  })

  createEntity('sync_events', {
    event_type: 'import',
    status: report.errors.length ? 'partial' : 'ok',
    details_json: JSON.stringify(report),
    title: `Imported ${entity}`
  })

  return report
}

function storeImportCsv(batchId: string, entity: ImportEntity, sourceName: string, csvText: string) {
  const safeName = sanitizeFileName(sourceName.endsWith('.csv') ? sourceName : `${sourceName}.csv`)
  const storedPath = path.join('imports', 'csv', `${batchId}-${entity}-${safeName}`)
  const fullPath = path.join(currentWorkspacePath, storedPath)
  ensureDir(path.dirname(fullPath))
  fs.writeFileSync(fullPath, csvText, 'utf8')
  return storedPath
}

function sanitizeFileName(value: string) {
  return Array.from(value)
    .map((char) => (char.charCodeAt(0) < 32 || '<>:"/\\|?*'.includes(char) ? '_' : char))
    .join('')
    .slice(0, 160)
}

export function createSnapshot(reason = 'manual') {
  const stamp = now().replace(/[:.]/g, '-')
  const dir = reason.startsWith('pre-import')
    ? path.join(currentWorkspacePath, 'backups', 'pre-import')
    : reason.startsWith('pre-restore')
      ? path.join(currentWorkspacePath, 'backups', 'pre-restore')
      : reason.startsWith('pre-paper-first')
        ? path.join(currentWorkspacePath, 'backups')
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
  const existing = state.attempts.find(
    (attempt) => attempt.question_id === payload.question_id && attempt.status === 'Running'
  )
  if (existing) return existing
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
  const result = patch.result ?? attempt.result
  const updated = updateEntity('attempts', attemptId, {
    ...patch,
    result,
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
  const reattemptDue =
    ['shaky', 'failed', 'abandoned'].includes(String(result)) ||
    (score !== undefined && Number(score) < 70)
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
${question?.clean_latex ?? question?.clean_text ?? question?.raw_text ?? question?.prompt_text ?? 'Paste question text here.'}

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
  fs.mkdirSync(path.dirname(file), { recursive: true })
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

export function drillsBattleStations() {
  const today = dayKey()
  const topics = allTopics()
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion)
  const drillItems = state.drill_items.filter((item) => !item.archived_at)
  const legacyDrills = state.drills.filter((item) => !item.archived_at)

  const topicQuestions = new Map<string, Set<string>>()
  for (const topic of topics) {
    const ids = new Set(
      questions
        .filter(
          (question) =>
            question.topic_id === topic.id ||
            question.tags.includes(topic.topic_name) ||
            question.tags.includes(topic.topic_family ?? '')
        )
        .map((question) => question.id)
    )
    topicQuestions.set(topic.id, ids)
  }

  const typeKey = (value: unknown) => {
    const raw = String(value ?? 'flash').toLowerCase()
    if (raw.includes('deriv')) return 'derivation'
    if (raw.includes('recall')) return 'recall'
    return 'flash'
  }

  const tally = (items: Array<Record<string, any>>) => {
    const counts = { flash: 0, recall: 0, derivation: 0 }
    for (const item of items) counts[typeKey(item.drill_type ?? item.format)] += 1
    return counts
  }

  return topics
    .map((topic) => {
      const questionIds = topicQuestions.get(topic.id) ?? new Set<string>()
      const items = drillItems.filter(
        (item) => item.topic_node_id === topic.id || (item.question_id && questionIds.has(String(item.question_id)))
      )
      const legacy = legacyDrills.filter(
        (item) => item.topic_id === topic.id || (item.parent_question_id && questionIds.has(String(item.parent_question_id)))
      )

      const allTopicDrills = [...items, ...legacy]
      const totals = tally(allTopicDrills)
      const due = tally(allTopicDrills.filter((item) => !item.next_due_at || String(item.next_due_at).slice(0, 10) <= today))
      const mastered = tally(allTopicDrills.filter((item) => Number(item.streak ?? 0) >= 3))
      const totalCount = totals.flash + totals.recall + totals.derivation
      const masteredCount = mastered.flash + mastered.recall + mastered.derivation
      const health_score = totalCount ? Math.round((masteredCount / totalCount) * 100) : 0
      return {
        topic_id: topic.id,
        topic_name: topic.topic_name,
        paper_number: topic.paper_number,
        topic_family: topic.topic_family,
        rote_score: topic.rote_score,
        flash_total: totals.flash,
        flash_mastered: mastered.flash,
        flash_due: due.flash,
        recall_total: totals.recall,
        recall_mastered: mastered.recall,
        recall_due: due.recall,
        derivation_total: totals.derivation,
        derivation_mastered: mastered.derivation,
        derivation_due: due.derivation,
        health_score,
        needs_generation: totals.flash === 0 || totals.recall === 0 || totals.derivation === 0
      }
    })
    .sort((a, b) => (a.paper_number ?? 99) - (b.paper_number ?? 99) || a.topic_name.localeCompare(b.topic_name))
}

export function drillsKillQueue() {
  const today = dayKey()
  const topics = allTopics()
  const topicById = new Map(topics.map((topic) => [topic.id, topic]))
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion)
  const questionById = new Map(questions.map((question) => [question.id, question]))
  const dueItems = allDrills().filter((item) => !item.next_due_at || String(item.next_due_at).slice(0, 10) <= today)

  const by_type = { flash: 0, recall: 0, derivation: 0 }
  const by_paper: Record<string, number> = {}
  const items = dueItems.map((item) => {
    const drill_type = String(item.drill_type ?? 'flash')
    const type = drill_type.toLowerCase().includes('deriv')
      ? 'derivation'
      : drill_type.toLowerCase().includes('recall')
        ? 'recall'
        : 'flash'
    by_type[type] += 1

    const topic = item.topic_id ? topicById.get(String(item.topic_id)) : undefined
    const question = item.parent_question_id ? questionById.get(String(item.parent_question_id)) : undefined
    const paperNumber = topic?.paper_number ?? question?.paper_number ?? item.paper_number
    if (paperNumber !== undefined) {
      const key = String(paperNumber)
      by_paper[key] = (by_paper[key] ?? 0) + 1
    }

    return {
      id: String(item.id),
      prompt: String(item.prompt_latex ?? ''),
      answer: item.answer_latex ? String(item.answer_latex) : undefined,
      drill_type,
      topic_name: topic?.topic_name ?? undefined,
      paper_number: paperNumber,
      next_due_at: item.next_due_at ?? undefined
    }
  })

  return {
    total_due: items.length,
    by_type,
    by_paper,
    items
  }
}

// Vault helpers for Question Bank: matrix, next question, topic clusters
export function vaultQuestionMatrix(paper_number?: number) {
  const questions = state.questions.filter((q) => !q.archived_at && (paper_number == null || Number(q.paper_number) === Number(paper_number)))
  if (!questions.length) return { years: [], slots: [], cells: [] }
  const yearsSet = new Set<number>()
  const slotsSet = new Set<string>()
  for (const q of questions) {
    if (q.year) yearsSet.add(Number(q.year))
    const slot = `${q.question_number ?? '?'}${q.subquestion ?? ''}`
    slotsSet.add(slot)
  }
  const years = Array.from(yearsSet).sort((a, b) => a - b)
  const slots = Array.from(slotsSet).sort()
  const cells: any[][] = slots.map(() => years.map(() => ({ year: null, question_number: null, subquestion: null, question_id: null, last_result: null, attempt_count: 0, error_count: 0, retest_due_at: null, topic_name: null, priority_score: 0 })))
  for (let si = 0; si < slots.length; si++) {
    for (let yi = 0; yi < years.length; yi++) {
      const year = years[yi]
      const slot = slots[si]
      const q = questions.find((qq) => Number(qq.year) === Number(year) && `${qq.question_number}${qq.subquestion ?? ''}` === slot)
      if (q) {
        const attempts = state.attempts.filter((a) => a.question_id === q.id)
        const lastAttempt = attempts.sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))[attempts.length - 1]
        const last_result = lastAttempt ? lastAttempt.result ?? null : null
        const error_count = state.errors.filter((e) => e.question_id === q.id && e.status !== 'Resolved').length
        cells[si][yi] = {
          year,
          question_number: q.question_number,
          subquestion: q.subquestion ?? null,
          question_id: q.id,
          last_result,
          attempt_count: attempts.length,
          error_count,
          retest_due_at: q.retest_due_at ?? null,
          topic_name: q.topic_family ?? null,
          priority_score: q.priority_score ?? 0
        }
      } else {
        cells[si][yi] = {
          year,
          question_number: null,
          subquestion: null,
          question_id: null,
          last_result: null,
          attempt_count: 0,
          error_count: 0,
          retest_due_at: null,
          topic_name: null,
          priority_score: 0
        }
      }
    }
  }
  return { years, slots, cells }
}

export function vaultNextQuestion() {
  // Simple heuristic: prefer Reattempt Due > never attempted > shaky > failed > others
  const candidates = state.questions.filter((q) => !q.archived_at)
  function score(q: any) {
    let s = 0
    if (q.retest_due_at) s += 100
    const attempts = state.attempts.filter((a) => a.question_id === q.id)
    const last = attempts[attempts.length - 1]
    if (!last) s += 50
    if (last && last.result === 'failed') s += 80
    if (last && last.result === 'shaky') s += 40
    const paperHealth = 50
    s += (100 - paperHealth) * 0.4
    const roi = Number(q.roi_score ?? 50)
    s += roi * 0.2
    return s
  }
  const picked = candidates.map((q) => ({ q, score: score(q) })).sort((a, b) => b.score - a.score)[0]
  return picked ? { question: picked.q, score: Math.round(picked.score) } : null
}

export function vaultTopicClusters() {
  const map: Record<string, any[]> = {}
  for (const q of state.questions) {
    const key = q.topic_family ?? q.domain_tag ?? 'Ungrouped'
    map[key] = map[key] || []
    map[key].push({ id: q.id, title: q.title ?? `${q.year} P${q.paper_number} Q${q.question_number}${q.subquestion ?? ''}`, last_result: null })
  }
  return Object.keys(map).map((k) => ({ topic_family: k, questions: map[k] }))
}

export function vaultLogAttemptWithScreenshot(payload: AnyRecord) {
  // payload: { question_id, result, time_spent_seconds, dataUrl, notes }
  const attempt = createEntity('attempts', {
    question_id: payload.question_id,
    mode: 'exam_simulation',
    status: 'Marked',
    started_at: now(),
    ended_at: now(),
    duration_seconds: Number(payload.time_spent_seconds ?? 0),
    result: payload.result ?? 'failed',
    marks_available: payload.marks_available ?? null,
    score_raw: payload.score_raw ?? null,
    notes: payload.notes ?? null
  })
  if (payload.dataUrl) {
    const m = String(payload.dataUrl).match(/^data:(.+);base64,(.*)$/)
    if (m) {
      const mime = m[1]
      const base64 = m[2]
      const buffer = Buffer.from(base64, 'base64')
      const hash = crypto.createHash('sha256').update(buffer).digest('hex')
      const ext = mime === 'image/png' ? '.png' : mime === 'image/jpeg' ? '.jpg' : '.bin'
      const workspace = getWorkspace()
      const storedPath = path.join('materials', 'screenshots', `${hash}${ext}`)
      const fullPath = path.join(workspace.path, storedPath)
      fs.mkdirSync(path.dirname(fullPath), { recursive: true })
      if (!fs.existsSync(fullPath)) fs.writeFileSync(fullPath, buffer)
      const attachment = createEntity('resource_attachments', {
        original_filename: `${hash}${ext}`,
        stored_path: storedPath,
        file_path: storedPath,
        mime_type: mime,
        hash,
        size_bytes: buffer.length,
        linked_entity_type: 'attempt',
        linked_entity_id: attempt.id,
        title: 'Attempt screenshot'
      })
      const att = createEntity('attempt_attachments', {
        attempt_id: attempt.id,
        question_id: payload.question_id,
        file_path: storedPath,
        file_type: 'image',
        attachment_id: attachment.id,
        title: 'Attempt screenshot'
      })
      updateEntity('attempts', attempt.id, { attachment_id: att.id })
    }
  }
  return attempt
}

// --- Exam Simulation helpers -------------------------------------------------
export function examSimLaunch(payload: AnyRecord) {
  const simId = id('SIM')
  const record = {
    id: simId,
    paper_number: payload.paper_number ?? null,
    year: payload.year ?? null,
    mode: payload.mode ?? 'past_paper',
    timer_minutes: Number(payload.timer_minutes ?? 126),
    started_at: now(),
    ended_at: null,
    total_marks_available: payload.total_marks_available ?? null,
    total_marks_awarded: null,
    floor_threshold: payload.floor_threshold ?? 65,
    verdict: null,
    contamination_flag: payload.contamination_flag ? 1 : 0,
    notes: payload.notes ?? null,
    created_at: now(),
    updated_at: now()
  }

  if (sqlite) {
    const insert = sqlite.prepare(
      `INSERT INTO exam_simulations (id,paper_number,year,mode,timer_minutes,started_at,ended_at,total_marks_available,total_marks_awarded,floor_threshold,verdict,contamination_flag,notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    insert.run(
      record.id,
      record.paper_number,
      record.year,
      record.mode,
      record.timer_minutes,
      record.started_at,
      record.ended_at,
      record.total_marks_available,
      record.total_marks_awarded,
      record.floor_threshold,
      record.verdict,
      record.contamination_flag,
      record.notes,
      record.created_at,
      record.updated_at
    )
    // optionally insert questions
    if (Array.isArray(payload.questions)) {
      const qInsert = sqlite.prepare(
        `INSERT INTO exam_simulation_questions (id,sim_id,question_id,question_slot,question_order,started_at,ended_at,elapsed_seconds,target_seconds,status,marks_available,marks_awarded,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
      )
      for (const [idx, q] of payload.questions.entries()) {
        const qid = id('ESQ')
        qInsert.run(qid, simId, q.question_id ?? null, q.question_slot ?? String(idx + 1), idx + 1, null, null, null, q.target_seconds ?? null, 'unseen', q.marks_available ?? null, null, now())
      }
    }
    return { ok: true, simId }
  }

  // fallback: persist to workspace as a simple JSON file
  try {
    const file = path.join(currentWorkspacePath || '.', 'exam_simulations', `${simId}.json`)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify(record, null, 2), 'utf8')
    return { ok: true, simId }
  } catch (err) {
    throw new Error(String(err))
  }
}

export function examSimUpdateQuestion(simId: string, payload: AnyRecord) {
  if (!sqlite) throw new Error('SQLite required for examSim operations')
  const setParts: string[] = []
  const params: any[] = []
  for (const [k, v] of Object.entries(payload)) {
    setParts.push(`${k} = ?`)
    params.push(v)
  }
  params.push(payload.id ?? payload.question_row_id)
  const sql = `UPDATE exam_simulation_questions SET ${setParts.join(', ')}, created_at = created_at WHERE id = ?`
  sqlite.prepare(sql).run(...params)
  return { ok: true }
}

export function examSimComplete(simId: string, patch: AnyRecord) {
  if (!sqlite) throw new Error('SQLite required for examSim operations')
  const nowTs = now()
  const stmt = sqlite.prepare(
    `UPDATE exam_simulations SET ended_at = ?, total_marks_awarded = ?, total_marks_available = ?, verdict = ?, updated_at = ? WHERE id = ?`
  )
  stmt.run(patch.ended_at ?? nowTs, patch.total_marks_awarded ?? null, patch.total_marks_available ?? null, patch.verdict ?? null, nowTs, simId)
  return { ok: true }
}

export function examSimHistory(limit = 50) {
  if (!sqlite) return []
  const rows = sqlite.prepare(`SELECT * FROM exam_simulations ORDER BY started_at DESC LIMIT ?`).all(limit)
  return rows
}

export function examSimResume(simId: string) {
  if (!sqlite) return null
  const sim = sqlite.prepare(`SELECT * FROM exam_simulations WHERE id = ?`).get(simId)
  if (!sim) return null
  const questions = sqlite.prepare(`SELECT * FROM exam_simulation_questions WHERE sim_id = ? ORDER BY question_order ASC`).all(simId)
  return { sim, questions }
}

export function examSimScore(simId: string, marks: Array<{ question_row_id: string; marks_awarded: number; marks_available?: number }>) {
  if (!sqlite) throw new Error('SQLite required for examSim operations')
  const updateQ = sqlite.prepare(`UPDATE exam_simulation_questions SET marks_awarded = ?, marks_available = ? WHERE id = ?`)
  let totalAwarded = 0
  let totalAvailable = 0
  for (const m of marks) {
    updateQ.run(m.marks_awarded ?? null, m.marks_available ?? null, m.question_row_id)
    totalAwarded += Number(m.marks_awarded ?? 0)
    totalAvailable += Number(m.marks_available ?? 0)
  }
  const verdict = totalAvailable > 0 && Math.round((totalAwarded / totalAvailable) * 100) >= 65 ? 'cleared' : 'below_floor'
  sqlite.prepare(`UPDATE exam_simulations SET total_marks_awarded = ?, total_marks_available = ?, verdict = ?, updated_at = ? WHERE id = ?`).run(totalAwarded, totalAvailable, verdict, now(), simId)
  return { ok: true, totalAwarded, totalAvailable, verdict }
}

export function submitDrillResult(drillItemId: string, result: 'pass' | 'fail' | 'shaky', durationSeconds?: number) {
  const table = getEntity('drill_items', drillItemId) ? 'drill_items' : 'drills'
  const item = getEntity(table, drillItemId)
  if (!item) throw new Error('Missing drill item')
  const interval = result === 'pass' ? Math.min(30, Math.max(1, Number(item.interval_days ?? 1) * 2)) : result === 'shaky' ? 1 : 0
  const streak = result === 'pass' ? Number(item.streak ?? 0) + 1 : 0
  const updated = updateEntity(table, drillItemId, {
    last_result: result,
    last_attempted_at: now(),
    total_attempts: Number(item.total_attempts ?? 0) + 1,
    streak,
    interval_days: interval || 1,
    next_due_at: interval === 0 ? dayKey() : addDays(interval)
  })
  const drillResult = createEntity('drill_results', {
    drill_item_id: drillItemId,
    drill_id: drillItemId,
    question_id: item.question_id ?? item.parent_question_id ?? null,
    topic_id: item.topic_node_id ?? item.topic_id ?? null,
    result,
    duration_seconds: durationSeconds ?? null,
    title: `${result} - ${item.prompt ?? item.prompt_latex ?? drillItemId}`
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
  const resolvedThisWeek = [...state.error_tallies, ...state.errors]
    .filter((error) => error.resolved_at && String(error.resolved_at) >= weekIso).length
  const recentErrors = [...state.error_tallies, ...state.errors]
    .filter((error) => String(error.created_at ?? '') >= weekIso)
  const mostCommonErrorType = Object.entries(
    recentErrors.reduce((acc, error) => {
      const key = String(error.error_type ?? 'unknown')
      acc[key] = (acc[key] ?? 0) + 1
      return acc
    }, {} as Record<string, number>)
  ).sort((a, b) => b[1] - a[1])[0]?.[0]
  const minutesByDay = state.sessions
    .filter((session) => String(session.created_at ?? '') >= weekIso)
    .reduce((acc, session) => {
      const key = String(session.created_at ?? '').slice(0, 10)
      acc[key] = (acc[key] ?? 0) + Number(session.actual_duration_minutes ?? 0)
      return acc
    }, {} as Record<string, number>)
  const bestBlockDay = Object.entries(minutesByDay).sort((a, b) => b[1] - a[1])[0]
  const bestBlockSummary = bestBlockDay ? `${bestBlockDay[0]} — ${Math.round(bestBlockDay[1])} min` : 'No sessions logged'
  const nextWeekPriority = weak?.label && mostCommonErrorType
    ? `${weak.label} + ${mostCommonErrorType}`
    : weak?.label ?? mostCommonErrorType ?? 'Focus on weakest paper'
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
    errorsResolvedThisWeek: resolvedThisWeek,
    mostCommonErrorType,
    bestBlockSummary,
    nextWeekPriority,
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

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean)
  if (typeof value === 'string') return value.split(/[;|,]/).map((item) => item.trim()).filter(Boolean)
  return []
}

function toSubject(record: AnyRecord) {
  const idValue = String(record.subject_id ?? record.id ?? guessSubjectId(record.paper_number))
  return {
    id: idValue,
    name: String(record.subject_name ?? record.name ?? idValue),
    paper_number: record.paper_number ? Number(record.paper_number) : undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toPaper(record: AnyRecord) {
  return {
    id: String(record.id),
    paper_name: String(record.paper_name ?? record.name ?? record.title ?? `Paper ${record.paper_number ?? '?'}`),
    paper_number: Number(record.paper_number ?? 0),
    subject_id: String(record.subject_id ?? guessSubjectId(record.paper_number)),
    subject_name: String(record.subject_name ?? record.module_code ?? record.subject_id ?? `Paper ${record.paper_number ?? '?'}`),
    source_type: String(record.source_type ?? 'exam'),
    year: record.year ? Number(record.year) : undefined,
    collection_name: record.collection_name ?? undefined,
    duration_minutes: record.duration_minutes ? Number(record.duration_minutes) : undefined,
    total_marks: record.total_marks ? Number(record.total_marks) : undefined,
    notes: record.notes ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toTopic(record: AnyRecord) {
  return {
    id: String(record.id),
    paper_number: record.paper_number ? Number(record.paper_number) : undefined,
    subject_id: record.subject_id ?? record.module_code ?? undefined,
    parent_topic_id: record.parent_topic_id ?? record.parent_topic ?? null,
    topic_name: String(record.topic_name ?? record.title ?? 'Untitled topic'),
    topic_family: record.topic_family ?? record.domain_tag ?? undefined,
    roi: record.roi !== undefined ? Number(record.roi) : record.roi_score !== undefined ? Number(record.roi_score) : undefined,
    rote_score: record.rote_score !== undefined ? Number(record.rote_score) : record.rote_mark !== undefined ? Number(record.rote_mark) : undefined,
    notes: record.notes ?? record.mastery_standard ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toQuestion(record: AnyRecord) {
  return {
    id: String(record.id),
    paper_id: String(record.paper_id ?? ''),
    paper_number: Number(record.paper_number ?? 0),
    subject_id: String(record.subject_id ?? guessSubjectId(record.paper_number)),
    year: record.year ? Number(record.year) : inferYear(record.paper_id, record.source_ref, record.source_document_id, record.title),
    source_type: String(record.source_type ?? 'exam'),
    collection_name: record.collection_name ?? undefined,
    question_number: String(record.question_number ?? ''),
    subquestion: record.subquestion ?? undefined,
    topic_id: record.topic_id ?? record.primary_topic_id ?? undefined,
    question_type: record.question_type ?? record.asset_type ?? undefined,
    clean_latex: String(record.clean_latex ?? record.clean_text ?? record.raw_text ?? record.prompt_text ?? ''),
    notes: record.notes ?? undefined,
    marks: record.marks !== undefined ? Number(record.marks) : record.marks_available !== undefined ? Number(record.marks_available) : undefined,
    difficulty: record.difficulty !== undefined ? Number(record.difficulty) : undefined,
    tags: asList(record.tags).length ? asList(record.tags) : [...asList(record.topic_tags), ...asList(record.technique_tags)],
    source_ref: record.source_ref ?? record.source_document_id ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function inferYear(...values: unknown[]) {
  for (const value of values) {
    const match = String(value ?? '').match(/\b(19|20)\d{2}\b/)
    if (match) return Number(match[0])
  }
  return undefined
}

function toDrill(record: AnyRecord) {
  return {
    id: String(record.id),
    parent_question_id: record.parent_question_id ?? record.question_id ?? undefined,
    topic_id: record.topic_id ?? record.topic_node_id ?? undefined,
    paper_number: record.paper_number ? Number(record.paper_number) : undefined,
    subject_id: record.subject_id ?? undefined,
    drill_type: String(record.drill_type ?? 'practice'),
    prompt_latex: String(record.prompt_latex ?? record.prompt ?? ''),
    answer_latex: record.answer_latex ?? record.answer ?? undefined,
    difficulty: record.difficulty !== undefined ? Number(record.difficulty) : undefined,
    tags: asList(record.tags),
    source: record.source ?? record.source_type ?? undefined,
    next_due_at: record.next_due_at ?? undefined,
    last_result: record.last_result ?? undefined,
    total_attempts: record.total_attempts !== undefined ? Number(record.total_attempts) : undefined,
    streak: record.streak !== undefined ? Number(record.streak) : undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toAttempt(record: AnyRecord) {
  const result =
    record.result ??
    (record.score_percent !== undefined
      ? Number(record.score_percent) >= 80
        ? 'solved'
        : Number(record.score_percent) >= 50
          ? 'shaky'
          : 'failed'
      : record.status === 'abandoned'
        ? 'abandoned'
        : 'shaky')
  return {
    id: String(record.id),
    question_id: String(record.question_id),
    result,
    duration_seconds: record.duration_seconds ? Number(record.duration_seconds) : undefined,
    comment: record.comment ?? record.reflection_short ?? record.next_action ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toErrorTally(record: AnyRecord) {
  return {
    id: String(record.id),
    question_id: String(record.question_id),
    attempt_id: record.attempt_id ?? undefined,
    topic_id: record.topic_id ?? record.topic_node_id ?? undefined,
    error_type: String(record.error_type ?? 'concept'),
    comment: String(record.comment ?? record.root_cause ?? ''),
    count: Number(record.count ?? 1),
    reattempt_due_at: record.reattempt_due_at ?? record.retest_due_at ?? undefined,
    resolved_at: record.resolved_at ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function toMaterial(record: AnyRecord) {
  return {
    id: String(record.id),
    title: String(record.title ?? record.original_filename ?? 'Material'),
    material_type: String(record.material_type ?? materialTypeFromPath(record.file_path ?? record.stored_path ?? record.url)),
    file_path: record.file_path ?? record.stored_path ?? undefined,
    url: record.url ?? undefined,
    paper_number: record.paper_number ? Number(record.paper_number) : undefined,
    subject_id: record.subject_id ?? undefined,
    topic_id: record.topic_id ?? undefined,
    question_id: record.question_id ?? (record.linked_entity_type === 'question' ? record.linked_entity_id : undefined),
    sort_order: record.sort_order !== undefined && record.sort_order !== null ? Number(record.sort_order) : undefined,
    tags: asList(record.tags),
    notes: record.notes ?? undefined,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  }
}

function allSubjects() {
  const map = new Map<string, ReturnType<typeof toSubject>>()
  for (const subject of state.subjects.map(toSubject)) map.set(subject.id, subject)
  for (const paper of state.papers.map(toPaper)) {
    if (!map.has(paper.subject_id)) {
      map.set(paper.subject_id, {
        id: paper.subject_id,
        name: paper.subject_name,
        paper_number: paper.paper_number,
        created_at: paper.created_at,
        updated_at: paper.updated_at
      })
    }
  }
  for (const question of state.questions.map(toQuestion)) {
    if (!map.has(question.subject_id)) {
      map.set(question.subject_id, {
        id: question.subject_id,
        name: question.subject_id,
        paper_number: question.paper_number,
        created_at: question.created_at,
        updated_at: question.updated_at
      })
    }
  }
  return [...map.values()].sort((a, b) => String(a.paper_number ?? 99).localeCompare(String(b.paper_number ?? 99)) || a.name.localeCompare(b.name))
}

function allTopics() {
  const topics = [...state.topics.filter((item) => !item.archived_at).map(toTopic)]
  for (const legacy of state.topic_nodes.filter((item) => !item.archived_at).map(toTopic)) {
    if (!topics.some((topic) => topic.id === legacy.id)) topics.push(legacy)
  }
  return topics
}

function allDrills() {
  const drills = [...state.drills.filter((item) => !item.archived_at).map(toDrill)]
  for (const legacy of state.drill_items.filter((item) => !item.archived_at).map(toDrill)) {
    if (!drills.some((drill) => drill.id === legacy.id)) drills.push(legacy)
  }
  return drills
}

export function listDrills() {
  return allDrills().sort((a, b) =>
    String(a.paper_number ?? 99).localeCompare(String(b.paper_number ?? 99), undefined, { numeric: true }) ||
    String(a.topic_id ?? '').localeCompare(String(b.topic_id ?? '')) ||
    String(a.drill_type ?? '').localeCompare(String(b.drill_type ?? '')) ||
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? ''))
  )
}

function allMaterials() {
  const materials = [...state.materials.filter((item) => !item.archived_at).map(toMaterial)]
  for (const attachment of state.resource_attachments.filter((item) => !item.archived_at).map(toMaterial)) {
    if (!materials.some((material) => material.id === attachment.id)) materials.push(attachment)
  }
  return materials
}

export function listSubjects() {
  return allSubjects()
}

export function listVaultPapers() {
  return state.papers.map(toPaper)
}

export function listPaperTree(filters: AnyRecord = {}) {
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion)
  const attempts = state.attempts.map(toAttempt)
  const errors = [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)]
  const materials = allMaterials()
  const filteredQuestions = questions.filter((question) => {
    if (filters.paper_number && Number(question.paper_number) !== Number(filters.paper_number)) return false
    if (filters.subject_id && question.subject_id !== filters.subject_id) return false
    if (filters.source_type && question.source_type !== filters.source_type) return false
    if (filters.year_or_collection) {
      const key = question.year ? String(question.year) : question.collection_name ?? ''
      if (key !== String(filters.year_or_collection)) return false
    }
    return true
  })
  const metricFor = (items: typeof questions) => ({
    questions: items.length,
    attempted: attempts.filter((attempt) => items.some((question) => question.id === attempt.question_id)).length,
    errors: errors.filter((error) => items.some((question) => question.id === error.question_id) && !error.resolved_at).reduce((sum, error) => sum + Number(error.count ?? 1), 0),
    neglected_days: neglectedDays(items, attempts)
  })
  const paperNumbers = Array.from(new Set(questions.map((question) => question.paper_number))).filter(Boolean)
  const papers = paperNumbers.map((paperNumber) => {
    const paperRecords = state.papers.map(toPaper).filter((paper) => Number(paper.paper_number) === Number(paperNumber))
    const base = paperRecords[0] ?? {
      id: `paper-${paperNumber}`,
      paper_name: `Paper ${paperNumber}`,
      paper_number: Number(paperNumber),
      subject_id: guessSubjectId(paperNumber),
      subject_name: `Paper ${paperNumber}`,
      source_type: 'exam',
      created_at: now(),
      updated_at: now()
    }
    return { ...base, ...metricFor(questions.filter((question) => question.paper_number === paperNumber)) }
  })
  const subjects = allSubjects()
    .filter((subject) => !filters.paper_number || Number(subject.paper_number) === Number(filters.paper_number))
    .map((subject) => ({ ...subject, ...metricFor(questions.filter((question) => question.subject_id === subject.id)) }))
  const sources = Array.from(new Set(filteredQuestions.map((question) => question.source_type))).map((sourceType) => ({
    source_type: sourceType,
    label: sourceLabel(sourceType),
    ...metricFor(filteredQuestions.filter((question) => question.source_type === sourceType))
  }))
  const collections = Array.from(new Set(filteredQuestions.map((question) => (question.year ? String(question.year) : question.collection_name ?? 'Unsorted')))).map((key) => ({
    key,
    label: key,
    year: /^\d{4}$/.test(key) ? Number(key) : undefined,
    collection_name: /^\d{4}$/.test(key) ? undefined : key,
    ...metricFor(filteredQuestions.filter((question) => (question.year ? String(question.year) : question.collection_name ?? 'Unsorted') === key))
  }))
  const questionRows = filteredQuestions
    .map((question) => {
      const questionAttempts = attempts.filter((attempt) => attempt.question_id === question.id)
      const questionMaterials = materials.filter((material) => material.question_id === question.id).sort(materialSort)
      const images = questionMaterials.filter((material) => material.material_type === 'image')
      const image = images[0]
      return {
        ...question,
        attempt_count: questionAttempts.length,
        error_count: errors.filter((error) => error.question_id === question.id && !error.resolved_at).length,
        last_result: questionAttempts.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]?.result,
        material_count: questionMaterials.length,
        image_material_id: image?.id,
        image_material_title: image?.title,
        image_materials: images.map((material) => ({
          id: material.id,
          title: material.title,
          sort_order: material.sort_order
        }))
      }
    })
    .sort(questionSort)
  return { papers, subjects, sources, collections, questions: questionRows }
}

function sourceLabel(sourceType: string) {
  const labels: Record<string, string> = {
    exam: 'Core Exams',
    mock: 'Mocks',
    diagnostic: 'Diagnostics',
    tutorial: 'Tutorials',
    class_test: 'Class Tests',
    ai_simulated: 'AI Simulated Papers'
  }
  return labels[sourceType] ?? sourceType
}

function neglectedDays(questions: ReturnType<typeof toQuestion>[], attempts: ReturnType<typeof toAttempt>[]) {
  const latest = attempts
    .filter((attempt) => questions.some((question) => question.id === attempt.question_id))
    .map((attempt) => new Date(attempt.created_at).getTime())
    .sort((a, b) => b - a)[0]
  if (!latest) return questions.length ? 999 : 0
  return Math.max(0, Math.floor((Date.now() - latest) / 86_400_000))
}

const questionCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

function questionSort(a: ReturnType<typeof toQuestion>, b: ReturnType<typeof toQuestion>) {
  return (
    compareQuestionNumber(a.question_number, b.question_number) ||
    compareQuestionPart(a.subquestion, b.subquestion) ||
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) ||
    String(a.id).localeCompare(String(b.id))
  )
}

function compareQuestionNumber(a: string, b: string) {
  const aNumber = firstNumber(a)
  const bNumber = firstNumber(b)
  if (aNumber !== null && bNumber !== null && aNumber !== bNumber) return aNumber - bNumber
  if (aNumber !== null && bNumber === null) return -1
  if (aNumber === null && bNumber !== null) return 1
  return questionCollator.compare(normalizeQuestionToken(a), normalizeQuestionToken(b))
}

function compareQuestionPart(a?: string | null, b?: string | null) {
  const left = normalizeQuestionToken(a ?? '')
  const right = normalizeQuestionToken(b ?? '')
  if (!left && right) return -1
  if (left && !right) return 1
  return questionCollator.compare(left, right)
}

function firstNumber(value: string) {
  const match = String(value ?? '').match(/\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

function normalizeQuestionToken(value: string) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/^q/u, '')
    .replace(/^[\s()[\]._-]+|[\s()[\]._-]+$/gu, '')
}

function questionRunKey(question: ReturnType<typeof toQuestion>) {
  const collection = question.year
    ? `year:${question.year}`
    : question.collection_name
      ? `collection:${question.collection_name}`
      : question.paper_id
        ? `paper:${question.paper_id}`
        : 'unsorted'
  return [
    Number(question.paper_number || 0),
    question.subject_id || guessSubjectId(question.paper_number),
    question.source_type || 'exam',
    collection
  ].join('|')
}

export function listVaultTopics(filters: AnyRecord = {}) {
  const topics = allTopics()
  if (!filters || Object.keys(filters).length === 0) return topics
  return topics.filter((topic) => {
    if (filters.paper_number && Number(topic.paper_number) !== Number(filters.paper_number)) return false
    if (filters.subject_id && topic.subject_id !== filters.subject_id) return false
    if (filters.search) {
      const haystack = [topic.topic_name, topic.topic_family, topic.notes].join(' ').toLowerCase()
      if (!haystack.includes(String(filters.search).toLowerCase())) return false
    }
    return true
  })
}

export function getTopicDetail(topicId: string) {
  const topic = allTopics().find((item) => item.id === topicId)
  if (!topic) throw new Error(`Missing topic ${topicId}`)
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion).filter((question) => question.topic_id === topic.id || question.tags.includes(topic.topic_name) || question.tags.includes(topic.topic_family ?? ''))
  const drills = allDrills().filter((drill) => drill.topic_id === topic.id || questions.some((question) => question.id === drill.parent_question_id))
  const errors = [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)].filter((error) => error.topic_id === topic.id || questions.some((question) => question.id === error.question_id))
  const materials = allMaterials().filter((material) => material.topic_id === topic.id || questions.some((question) => question.id === material.question_id))
  return {
    topic,
    questions,
    drills,
    errors,
    materials,
    metrics: {
      questions: questions.length,
      attempted: state.attempts.map(toAttempt).filter((attempt) => questions.some((question) => question.id === attempt.question_id)).length,
      errors: errors.length,
      neglected_days: neglectedDays(questions, state.attempts.map(toAttempt))
    }
  }
}

export function getQuestionDetail(questionId: string) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId)
  if (!question) throw new Error(`Missing question ${questionId}`)
  const currentRunKey = questionRunKey(question)
  const paperQuestions = state.questions
    .filter((item) => !item.archived_at)
    .map(toQuestion)
    .filter((item) => questionRunKey(item) === currentRunKey)
    .sort(questionSort)
  const index = paperQuestions.findIndex((item) => item.id === question.id)
  return {
    question,
    attempts: state.attempts.map(toAttempt).filter((attempt) => attempt.question_id === question.id),
    errors: [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)].filter((error) => error.question_id === question.id),
    drills: listQuestionDrills(question.id),
    materials: listMaterialsForContext({ linked_type: 'question', linked_id: question.id }),
    similar: listSimilarQuestions(question.id),
    previous: paperQuestions[index - 1] ?? null,
    next: paperQuestions[index + 1] ?? null
  }
}

export function listSimilarQuestions(questionId: string) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId)
  if (!question) return []
  return state.questions
    .filter((item) => !item.archived_at)
    .map(toQuestion)
    .filter((item) => item.id !== question.id)
    .filter((item) => item.question_type === question.question_type || item.topic_id === question.topic_id || item.tags.some((tag) => question.tags.includes(tag)))
    .slice(0, 20)
}

export function listQuestionDrills(questionId: string) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId)
  if (!question) return []
  return allDrills()
    .filter((drill) => drill.parent_question_id === questionId || drill.topic_id === question.topic_id || drill.tags.some((tag) => question.tags.includes(tag)))
    .sort((a, b) =>
      Number(a.parent_question_id !== questionId) - Number(b.parent_question_id !== questionId) ||
      String(a.drill_type ?? '').localeCompare(String(b.drill_type ?? '')) ||
      String(a.created_at ?? '').localeCompare(String(b.created_at ?? ''))
    )
    .slice(0, 30)
}

export function createAttemptSimple(payload: AnyRecord) {
  const question = state.questions.find((item) => item.id === payload.question_id)
  if (!question) throw new Error(`Missing question ${payload.question_id}`)
  const active = getActiveSession().session
  const durationSeconds = Number(payload.duration_seconds ?? active?.elapsed_seconds ?? elapsedForSession(active) ?? 0) || undefined
  const attempt = createEntity('attempts', {
    question_id: payload.question_id,
    result: payload.result,
    duration_seconds: durationSeconds,
    comment: payload.comment ?? null,
    status: 'completed',
    mode: 'paper_first',
    title: `${payload.result} - ${question.title ?? question.id}`
  })
  if (payload.result === 'solved') {
    updateEntity('questions', payload.question_id, { status: 'Marked', retest_due_at: null })
  } else {
    updateEntity('questions', payload.question_id, { status: 'Reattempt Due', retest_due_at: addDays(payload.result === 'shaky' ? 3 : 1) })
  }
  return toAttempt(attempt)
}

export function createErrorTallySimple(payload: AnyRecord) {
  const existing = state.error_tallies.find(
    (item) =>
      item.question_id === payload.question_id &&
      item.error_type === payload.error_type &&
      String(item.comment ?? '').trim() === String(payload.comment ?? '').trim() &&
      !item.resolved_at
  )
  if (existing) {
    return toErrorTally(updateEntity('error_tallies', existing.id, { count: Number(existing.count ?? 1) + 1, reattempt_due_at: payload.reattempt_due_at ?? existing.reattempt_due_at }))
  }
  const question = state.questions.find((item) => item.id === payload.question_id)
  const tally = createEntity('error_tallies', {
    question_id: payload.question_id,
    attempt_id: payload.attempt_id ?? null,
    topic_id: payload.topic_id ?? question?.topic_id ?? question?.primary_topic_id ?? null,
    error_type: payload.error_type,
    comment: payload.comment,
    count: 1,
    reattempt_due_at: payload.reattempt_due_at ?? addDays(1)
  })
  if (question) updateEntity('questions', question.id, { status: 'Reattempt Due', retest_due_at: tally.reattempt_due_at })
  return toErrorTally(tally)
}

export function listErrorTallies(filters: AnyRecord = {}) {
  return state.error_tallies.map(toErrorTally).filter((error) => {
    if (filters.question_id && error.question_id !== filters.question_id) return false
    if (filters.topic_id && error.topic_id !== filters.topic_id) return false
    return true
  })
}

export function resolveErrorTally(errorId: string) {
  return toErrorTally(updateEntity('error_tallies', errorId, { resolved_at: now() }))
}

export function listReattemptQueueSimple() {
  const today = dayKey()
  const attempts = state.attempts.map(toAttempt)
  const errors = state.error_tallies.map(toErrorTally)
  return state.questions
    .filter((item) => !item.archived_at)
    .map(toQuestion)
    .flatMap((question) => {
      const latest = attempts.filter((attempt) => attempt.question_id === question.id).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]
      const questionErrors = errors.filter((error) => error.question_id === question.id && !error.resolved_at)
      const dueError = questionErrors.find((error) => !error.reattempt_due_at || String(error.reattempt_due_at) <= today)
      const badAttempt = latest && ['shaky', 'failed', 'abandoned'].includes(String(latest.result))
      if (!badAttempt && !dueError && questionErrors.reduce((sum, error) => sum + error.count, 0) < 3) return []
      const reason = dueError
        ? `${dueError.error_type} error - ${dueError.comment}`
        : badAttempt
          ? `Last result was ${latest.result}`
          : 'High error tally'
      return [{
        question,
        reason,
        error_id: dueError?.id,
        error_type: dueError?.error_type,
        error_comment: dueError?.comment,
        error_count: questionErrors.reduce((sum, error) => sum + error.count, 0),
        last_result: latest?.result,
        due_at: dueError?.reattempt_due_at
      }]
    })
    .sort((a, b) => String(a.due_at ?? '').localeCompare(String(b.due_at ?? '')) || b.error_count - a.error_count)
}

export function snoozeReattempt(payload: AnyRecord) {
  return updateEntity('error_tallies', payload.error_id, { reattempt_due_at: payload.reattempt_due_at })
}

export function listMaterialsForContext(payload: AnyRecord) {
  const linkedType = payload.linked_type ?? payload.linkedType
  const linkedId = payload.linked_id ?? payload.linkedId
  return allMaterials()
    .filter((material) => {
      if (!linkedType || !linkedId) return true
      if (linkedType === 'question' && material.question_id === linkedId) return true
      if (linkedType === 'topic' && material.topic_id === linkedId) return true
      if (linkedType === 'paper' && String(material.paper_number) === String(linkedId)) return true
      return state.material_links.some((link) => link.material_id === material.id && link.linked_type === linkedType && link.linked_id === linkedId)
    })
    .sort(materialSort)
}

function materialSort(a: ReturnType<typeof toMaterial>, b: ReturnType<typeof toMaterial>) {
  const aOrder = a.sort_order ?? Number.MAX_SAFE_INTEGER
  const bOrder = b.sort_order ?? Number.MAX_SAFE_INTEGER
  return (
    aOrder - bOrder ||
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) ||
    a.title.localeCompare(b.title)
  )
}

export function listPlanBlocks(filters: AnyRecord = {}) {
  const start = filters.start_at ? String(filters.start_at) : ''
  const end = filters.end_at ? String(filters.end_at) : ''
  return state.plan_blocks
    .filter((block) => !block.archived_at)
    .filter((block) => !start || String(block.end_at ?? block.start_at) >= start)
    .filter((block) => !end || String(block.start_at) <= end)
    .sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)))
}

export function createPlanBlock(payload: AnyRecord) {
  return createEntity('plan_blocks', payload)
}

export function updatePlanBlock(blockId: string, patch: AnyRecord) {
  return updateEntity('plan_blocks', blockId, patch)
}

export function deletePlanBlock(blockId: string) {
  return archiveEntity('plan_blocks', blockId)
}

export function getActiveSession() {
  const activeRaw =
    state.sessions.find((session) => session.status === 'active') ??
    state.sessions.find((session) => session.status === 'paused') ??
    null
  const session = activeRaw
    ? {
      id: String(activeRaw.id),
      active_question_id: activeRaw.active_question_id ?? activeRaw.question_id ?? undefined,
      active_plan_block_id: activeRaw.active_plan_block_id ?? undefined,
      title: String(activeRaw.title ?? 'Active work'),
      started_at: activeRaw.started_at ?? undefined,
      paused_at: activeRaw.paused_at ?? undefined,
      completed_at: activeRaw.completed_at ?? undefined,
      elapsed_seconds: elapsedForSession(activeRaw),
      status: activeRaw.status,
      created_at: activeRaw.created_at,
      updated_at: activeRaw.updated_at
    }
    : null
  const question = session?.active_question_id ? state.questions.map(toQuestion).find((item) => item.id === session.active_question_id) ?? null : null
  const planBlock = session?.active_plan_block_id ? state.plan_blocks.find((item) => item.id === session.active_plan_block_id) ?? null : null
  return { session, question, plan_block: planBlock }
}

function elapsedForSession(session?: AnyRecord | null) {
  const base = Number(session?.elapsed_seconds ?? 0)
  if (!session?.started_at || session.status === 'paused') return base
  return base + Math.max(0, Math.floor((Date.now() - new Date(session.started_at).getTime()) / 1000))
}

export function startSessionForQuestion(payload: AnyRecord) {
  const question = state.questions.map(toQuestion).find((item) => item.id === payload.question_id)
  if (!question) throw new Error(`Missing question ${payload.question_id}`)
  for (const session of state.sessions.filter((item) => item.status === 'active')) {
    updateEntity('sessions', session.id, { status: 'paused', paused_at: now(), elapsed_seconds: elapsedForSession(session) })
  }
  createEntity('sessions', {
    active_question_id: question.id,
    active_plan_block_id: payload.plan_block_id ?? null,
    title: `Attempt ${question.question_number}${question.subquestion ?? ''}`,
    status: 'active',
    started_at: now(),
    planned_duration_minutes: payload.planned_duration_minutes ?? 25,
    session_type: 'Question'
  })
  updateEntity('questions', question.id, { status: 'Active' })
  return getActiveSession()
}

export function pauseActiveSession() {
  const active = state.sessions.find((session) => session.status === 'active')
  if (!active) return getActiveSession()
  updateEntity('sessions', active.id, { status: 'paused', paused_at: now(), elapsed_seconds: elapsedForSession(active) })
  return getActiveSession()
}

export function resumeActiveSession() {
  const active = state.sessions.find((session) => session.status === 'paused')
  if (!active) return getActiveSession()
  updateEntity('sessions', active.id, { status: 'active', started_at: now(), paused_at: null })
  return getActiveSession()
}

export function completeActiveSession() {
  const active = state.sessions.find((session) => ['active', 'paused'].includes(session.status))
  if (!active) return getActiveSession()
  const elapsed = elapsedForSession(active)
  updateEntity('sessions', active.id, {
    status: 'completed',
    completed_at: now(),
    elapsed_seconds: elapsed,
    actual_duration_minutes: Math.max(1, Math.round(elapsed / 60))
  })
  return getActiveSession()
}

export function abandonActiveSession() {
  const active = state.sessions.find((session) => ['active', 'paused'].includes(session.status))
  if (!active) return getActiveSession()
  const elapsed = elapsedForSession(active)
  updateEntity('sessions', active.id, {
    status: 'abandoned',
    completed_at: now(),
    elapsed_seconds: elapsed,
    actual_duration_minutes: Math.max(1, Math.round(elapsed / 60))
  })
  return getActiveSession()
}

export function simplifiedAnalytics() {
  const tree = listPaperTree()
  const topics = allTopics()
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion)
  const attempts = state.attempts.map(toAttempt)
  const errors = state.error_tallies.map(toErrorTally)
  const errorsByType = Array.from(errors.reduce((acc, error) => acc.set(error.error_type, (acc.get(error.error_type) ?? 0) + error.count), new Map<string, number>())).map(([error_type, count]) => ({ error_type, count }))
  const errorsByTopic = topics.map((topic) => ({
    topic_id: topic.id,
    topic_name: topic.topic_name,
    count: errors.filter((error) => error.topic_id === topic.id).reduce((sum, error) => sum + error.count, 0)
  })).filter((item) => item.count > 0)
  const attemptsByDay = Array.from({ length: 28 }, (_, index) => {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() - (27 - index))
    const key = date.toISOString().slice(0, 10)
    const dayAttempts = attempts.filter((attempt) => String(attempt.created_at).startsWith(key))
    return {
      date: key,
      solved: dayAttempts.filter((attempt) => attempt.result === 'solved').length,
      shaky: dayAttempts.filter((attempt) => attempt.result === 'shaky').length,
      failed: dayAttempts.filter((attempt) => attempt.result === 'failed').length,
      abandoned: dayAttempts.filter((attempt) => attempt.result === 'abandoned').length
    }
  })
  const reattempts = listReattemptQueueSimple()
  return {
    neglectedPapers: tree.papers.map((paper) => ({ paper_number: paper.paper_number, label: paper.paper_name, neglected_days: paper.neglected_days ?? 0, questions: paper.questions, attempted: paper.attempted })),
    neglectedTopics: topics.map((topic) => {
      const topicQuestions = questions.filter((question) => question.topic_id === topic.id)
      return {
        topic_id: topic.id,
        topic_name: topic.topic_name,
        neglected_days: neglectedDays(topicQuestions, attempts),
        questions: topicQuestions.length,
        attempted: attempts.filter((attempt) => topicQuestions.some((question) => question.id === attempt.question_id)).length
      }
    }),
    errorsByType,
    errorsByTopic,
    attemptsByDay,
    reattemptLoad: {
      overdue: reattempts.filter((item) => item.due_at && item.due_at < dayKey()).length,
      dueToday: reattempts.filter((item) => !item.due_at || item.due_at <= dayKey()).length,
      highTally: reattempts.filter((item) => item.error_count >= 3).length
    },
    recentErrors: errors.slice(-20).reverse(),
    neverAttemptedQuestions: questions.filter((question) => !attempts.some((attempt) => attempt.question_id === question.id)).slice(0, 50)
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
  'papers.csv': `paper_id,paper_name,paper_number,subject_id,subject_name,source_type,year,collection_name,duration_minutes,total_marks,notes
P1-MATH-2024,Paper I Mathematics,1,MATH,Mathematics,exam,2024,Schols 2024,180,100,
P2-THERMO-TUT10,Paper II Thermodynamics Tutorial 10,2,THERMO,Thermodynamics,tutorial,,Tutorial 10,60,40,
`,
  'topics.csv': `topic_id,paper_number,subject_id,parent_topic_id,topic_name,topic_family,roi,rote_score,notes
TOPIC-VECTORS-001,1,MATH,,3D Vector Geometry,Linear Algebra,9,90,Common exam construction topic
TOPIC-THERMO-001,2,THERMO,,Thermal Expansion,Thermodynamics,8,70,Kelvin conversions and setup traps
`,
  'source_documents.csv': `source_document_id,title,doc_type,paper_number,year,module_code,file_path,ocr_status,page_count,notes
SRC-001,2024 Engineering Schols Paper II,past_paper,2,2024,,materials/papers/2024_paper_2.pdf,complete,12,
`,
  'questions.csv': `question_id,paper_id,paper_number,subject_id,year,source_type,collection_name,question_number,subquestion,topic_id,question_type,clean_latex,marks,difficulty,tags,source_ref
Q-2024-P1-01A,P1-MATH-2024,1,MATH,2024,exam,Schols 2024,1,a,TOPIC-VECTORS-001,line_equation,"Find the vector equation of the line through \\((1,2,3)\\) and \\((4,5,6)\\).",10,3,"vectors;line;points",Schols 2024 P1
Q-TUT10-THERMO-01,P2-THERMO-TUT10,2,THERMO,,tutorial,Tutorial 10,1,,TOPIC-THERMO-001,unit_conversion,"A gas volume is quoted at \\(25^\\circ C\\). Convert to Kelvin before using \\(pV=nRT\\).",8,2,"thermo;kelvin;setup",Tutorial 10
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
  'drills.csv': `drill_id,parent_question_id,topic_id,paper_number,subject_id,drill_type,prompt_latex,answer_latex,difficulty,tags,source
DRILL-Q-2024-P1-01A-001,Q-2024-P1-01A,TOPIC-VECTORS-001,1,MATH,similar_question,"Find the vector equation of a line through \\((0,1,2)\\) and \\((3,4,5)\\).","",3,"vectors;line;exam-like",AI generated from Q-2024-P1-01A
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
  'error_tallies.csv': `error_id,question_id,attempt_id,topic_id,error_type,comment,count,reattempt_due_at,resolved_at
ERRT-Q-TUT10-THERMO-01-001,Q-TUT10-THERMO-01,,TOPIC-THERMO-001,memory,"forgot Kelvin conversion",1,2026-05-06,
`,
  'materials_manifest.csv': `attachment_id,original_filename,stored_path,mime_type,hash,size_bytes,linked_entity_type,linked_entity_id
ATTACH-001,2024_paper_2.pdf,materials/papers/2024_paper_2.pdf,application/pdf,,0,paper,PAPER-2024-2
`,
  'materials.csv': `material_id,title,material_type,file_path,url,paper_number,subject_id,topic_id,question_id,tags,notes
MAT-THERMO-TUT10,Thermo Tutorial 10,pdf,C:\\Schols\\Thermo\\Tutorial10.pdf,,2,THERMO,TOPIC-THERMO-001,,"tutorial;thermo",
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
