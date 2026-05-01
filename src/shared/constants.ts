export const APP_NAME = 'Schols OS'
export const WORKSPACE_FOLDER_NAME = 'ScholsOS-Workspace'
export const WORKSPACE_DB_NAME = 'schols.db'
export const WORKSPACE_FALLBACK_NAME = 'schols.local.json'
export const WORKSPACE_CONFIG_NAME = 'workspace.json'

export const WORKSPACE_DIRS = [
  'events',
  'materials',
  'materials/papers',
  'materials/tutorials',
  'materials/lectures',
  'materials/solutions',
  'materials/screenshots',
  'materials/handwritten',
  'materials/ai_outputs',
  'founding_docs',
  'exports',
  'exports/ai_handoff_bundles',
  'exports/weekly_audits',
  'exports/csv_exports',
  'imports',
  'imports/csv',
  'backups',
  'backups/daily',
  'backups/manual',
  'backups/pre-import',
  'backups/pre-restore',
  'backups/pre-sync',
  'sync',
  'sync/conflict_reports',
  'templates'
] as const

export const PRIORITY_LABELS = {
  P0: 'Award-killer',
  P1: 'High ROI',
  P2: 'Normal',
  P3: 'Maintenance',
  P4: 'Low ROI'
} as const

export const QUESTION_STATUSES = [
  'Triage',
  'Backlog',
  'Ready',
  'Active',
  'Attempted',
  'Marked',
  'Reattempt Due',
  'Kill Ready',
  'Mastered',
  'Archived'
] as const

export const ERROR_STATUSES = [
  'Open',
  'Patch Planned',
  'Patch In Progress',
  'Retest Due',
  'Resolved',
  'Recurring',
  'Archived'
] as const
