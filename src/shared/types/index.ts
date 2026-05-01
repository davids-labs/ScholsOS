import { z } from 'zod'
export type * as PaperFirst from './study'
export type {
  AttemptResult,
  ErrorType,
  LinkedType,
  MaterialType,
  SourceType,
  Subject,
  Subject as VaultSubject,
  Paper as VaultPaper,
  Topic as VaultTopic,
  Question as VaultQuestion,
  Drill as VaultDrill,
  Attempt as VaultAttempt,
  AttemptAttachment,
  ErrorTally,
  Material as VaultMaterial,
  MaterialLink as VaultMaterialLink,
  PlanBlock,
  Session as VaultSession
} from './study'
export type {
  ActiveWork,
  DrillKillQueue,
  DrillKillQueueItem,
  DrillTopicStation,
  PaperTree,
  PaperTreeFilters,
  QuestionDetail,
  ReattemptItem,
  TopicDetail,
  VaultMetric
} from './vault'
export type { AnalyticsSnapshot, DayPlan } from './planning'

export type EntityTable =
  | 'subjects'
  | 'papers'
  | 'topics'
  | 'source_documents'
  | 'questions'
  | 'topic_nodes'
  | 'drills'
  | 'techniques'
  | 'labels'
  | 'attempts'
  | 'attempt_attachments'
  | 'error_tallies'
  | 'marking_records'
  | 'errors'
  | 'sessions'
  | 'blocks'
  | 'subtasks'
  | 'drill_items'
  | 'drill_results'
  | 'derivations'
  | 'derivation_attempts'
  | 'founding_documents'
  | 'materials'
  | 'resource_attachments'
  | 'material_links'
  | 'plan_blocks'
  | 'activity_events'
  | 'cycles'
  | 'projects'
  | 'daily_plans'
  | 'weekly_audits'
  | 'rewards'
  | 'focus_events'
  | 'sync_events'
  | 'import_batches'
  | 'conflicts'

export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4'
export type QuestionStatus =
  | 'Triage'
  | 'Backlog'
  | 'Ready'
  | 'Active'
  | 'Attempted'
  | 'Marked'
  | 'Reattempt Due'
  | 'Kill Ready'
  | 'Mastered'
  | 'Archived'
export type AttemptStatus = 'Planned' | 'Running' | 'Submitted' | 'Marking' | 'Marked' | 'Reviewed' | 'Superseded'
export type ErrorStatus = 'Open' | 'Patch Planned' | 'Patch In Progress' | 'Retest Due' | 'Resolved' | 'Recurring' | 'Archived'
export type TopicStatus = 'Locked' | 'Active' | 'Drill Ready' | 'Kill Ready' | 'Passed' | 'Decaying' | 'Retired'
export type SessionStatus = 'planned' | 'active' | 'paused' | 'completed' | 'abandoned'
export type AttemptMode = 'learn' | 'drill' | 'kill_zone' | 'reattempt' | 'exam_simulation' | 'salvage' | 'review'

export const entityTables: EntityTable[] = [
  'subjects',
  'papers',
  'topics',
  'source_documents',
  'questions',
  'topic_nodes',
  'drills',
  'techniques',
  'labels',
  'attempts',
  'attempt_attachments',
  'error_tallies',
  'marking_records',
  'errors',
  'sessions',
  'blocks',
  'subtasks',
  'drill_items',
  'drill_results',
  'derivations',
  'derivation_attempts',
  'founding_documents',
  'materials',
  'resource_attachments',
  'material_links',
  'plan_blocks',
  'activity_events',
  'cycles',
  'projects',
  'daily_plans',
  'weekly_audits',
  'rewards',
  'focus_events',
  'sync_events',
  'import_batches',
  'conflicts'
]

export type BaseEntity = {
  id: string
  title?: string
  description?: string
  status?: string
  priority?: Priority
  labels?: string[]
  created_at: string
  updated_at: string
  archived_at?: string | null
}

export type Paper = BaseEntity & {
  name: string
  paper_number: number
  year?: number | null
  duration_minutes?: number | null
  source_type?: string | null
  notes?: string | null
}

export type SourceDocument = BaseEntity & {
  title: string
  doc_type: string
  paper_id?: string | null
  paper_number?: number | null
  year?: number | null
  module_code?: string | null
  file_path?: string | null
  hash?: string | null
  ocr_status?: string | null
  page_count?: number | null
  notes?: string | null
}

export type TopicNode = BaseEntity & {
  paper_number?: number | null
  module_code?: string | null
  topic_name: string
  parent_topic_id?: string | null
  topic_type: string
  domain_tag?: string | null
  topic_family?: string | null
  technique_tags?: string[]
  asset_type?: string | null
  roi_band?: 'HIGH' | 'MED' | 'LOW' | null
  roi_score?: number
  rote_mark?: number
  insight_demand?: number
  friction_score?: number
  exam_frequency?: number
  epi_score?: number
  priority_tier?: string | null
  mastery_standard?: string | null
  target_reps?: number
  current_reps?: number
  timed_attempts?: number
  confidence?: number
  last_attempted_at?: string | null
  next_due_at?: string | null
}

export type Question = BaseEntity & {
  paper_id?: string | null
  source_document_id?: string | null
  year?: number | null
  paper_number: number
  question_number: string
  subquestion?: string | null
  page_start?: number | null
  page_end?: number | null
  raw_text?: string | null
  clean_text?: string | null
  prompt_text?: string | null
  content_format?: 'plain' | 'latex' | 'markdown_latex' | null
  image_path?: string | null
  marks_available?: number | null
  estimated_minutes?: number | null
  target_duration_seconds?: number | null
  difficulty?: number
  schols_twist?: string | null
  primary_topic_id?: string | null
  topic_tags?: string[]
  technique_tags?: string[]
  domain_tag?: string | null
  topic_family?: string | null
  asset_type?: string | null
  is_unseen_reserved?: boolean
  retest_due_at?: string | null
}

export type Attempt = BaseEntity & {
  question_id: string
  session_id?: string | null
  attempt_number?: number
  mode: AttemptMode
  status: AttemptStatus
  started_at?: string | null
  ended_at?: string | null
  duration_seconds?: number | null
  time_target_seconds?: number | null
  score_raw?: number | null
  marks_available?: number | null
  score_percent?: number | null
  confidence_before?: number | null
  confidence_after?: number | null
  used_notes?: boolean
  peeked_solution?: boolean
  completed?: boolean
  interrupted?: boolean
  manual_time_adjusted?: boolean
  ai_marked?: boolean
  self_marked?: boolean
  partial_attempt?: boolean
  attachment_id?: string | null
  reflection_short?: string | null
  first_wrong_line?: string | null
  next_action?: string | null
}

export type ErrorRecord = BaseEntity & {
  attempt_id?: string | null
  question_id: string
  topic_node_id?: string | null
  error_type: string
  error_subtype?: string | null
  severity?: 'low' | 'medium' | 'high' | 'award_killer' | 'major' | 'minor' | 'speed_risk' | 'cosmetic'
  root_cause: string
  lost_marks_estimate?: number | null
  fix_action?: string | null
  retest_due_at?: string | null
  resolved_at?: string | null
  resolution_attempt_id?: string | null
  resolution_override_reason?: string | null
  recurrence_count?: number
}

export type Session = BaseEntity & {
  date: string
  title: string
  session_type?: string
  planned_duration_minutes?: number
  actual_duration_minutes?: number
  timer_mode?: string
  focus_strictness?: string
  status: SessionStatus
  paper_id?: string | null
  active_block_id?: string | null
  active_subtask_id?: string | null
  started_at?: string | null
  paused_at?: string | null
  completed_at?: string | null
  focus_score?: number | null
  energy_start?: number | null
  energy_end?: number | null
  summary?: string | null
  xp_earned?: number
}

export type DrillItem = BaseEntity & {
  topic_node_id?: string | null
  paper_id?: string | null
  question_id?: string | null
  derivation_id?: string | null
  prompt: string
  answer: string
  content_format?: 'plain' | 'latex' | 'markdown_latex' | null
  format?: string
  drill_type: string
  target_seconds?: number
  difficulty?: number
  interval_days?: number
  ease_factor?: number
  streak?: number
  total_attempts?: number
  last_result?: string | null
  next_due_at?: string | null
}

export type Material = BaseEntity & {
  original_filename?: string
  stored_path?: string
  file_path?: string
  title?: string
  material_type?: string
  source_type?: string
  mime_type?: string
  hash?: string
  size_bytes?: number
  linked_entity_type?: string
  linked_entity_id?: string
  is_pinned?: boolean
  is_archived?: boolean
  notes?: string | null
}

export type ActivityEvent = BaseEntity & {
  entity_type: string
  entity_id: string
  event_type: string
  payload_json?: string
}

export type WorkspaceInfo = {
  id: string
  name: string
  path: string
  device_id: string
  storage_mode: 'sqlite' | 'json-fallback'
  git_remote?: string | null
  last_backup_at?: string | null
  last_sync_at?: string | null
}

export type ImportEntity =
  | 'papers'
  | 'topics'
  | 'source_documents'
  | 'questions'
  | 'topic_nodes'
  | 'techniques'
  | 'drills'
  | 'drill_items'
  | 'derivations'
  | 'attempts'
  | 'errors'
  | 'error_tallies'
  | 'materials'
  | 'materials_manifest'

export type ImportReport = {
  entity: ImportEntity
  batchId?: string
  sourceName?: string | null
  storedCsvPath?: string | null
  imported: number
  updated: number
  skippedDuplicates: number
  needsTriage: number
  importedIds?: string[]
  updatedIds?: string[]
  skippedDuplicateIds?: string[]
  errors: Array<{ row: number; reason: string }>
}

export type DashboardSummary = {
  nextAction: string
  weakPaper?: { paper_number: number; label: string; health: number; reason: string }
  paperHealth: Array<{ paper_number: number; label: string; health: number; reason: string }>
  dueErrors: number
  dueDrills: number
  reattemptsDue: number
  reattemptQueue: Array<{ id: string; title?: string; paper_number?: number | null; retest_due_at?: string | null; priority?: Priority }>
  openAwardKillers: number
  attemptsThisWeek: number
  markedAttemptsThisWeek: number
  errorsResolvedThisWeek?: number
  mostCommonErrorType?: string
  bestBlockSummary?: string
  nextWeekPriority?: string
  focusedHoursThisWeek: number
  focusedHoursToday: number
  dailyTargetHours: number
  dailyProgressPercent: number
  questionsReady: number
  totalXp: number
  activeSession?: Session | null
  recentActivity: ActivityEvent[]
}

export const healthCheckSchema = z.object({ ok: z.boolean(), ts: z.number().optional() })
export type HealthCheck = z.infer<typeof healthCheckSchema>

export const createEntitySchema = z.object({
  table: z.string(),
  data: z.record(z.unknown())
})

export const ERROR_TYPES = [
  'concept_gap',
  'knowledge',
  'recognition',
  'execution',
  'structure',
  'time',
  'rigour',
  'setup_failure',
  'algebra_slip',
  'sign_error',
  'units_dimensions',
  'misread_prompt',
  'diagram_error',
  'fbd_error',
  'formula_recall_failure',
  'derivation_gap',
  'boundary_condition_error',
  'time_overrun',
  'blank_panic',
  'notation_loss',
  'calculator_error',
  'matrix_row_operation_error',
  'circuit_simplification_error',
  'algorithm_design_error'
] as const
