export const MIGRATION_001 = `
-- PLAN_01: Foundation Kernel
CREATE TABLE IF NOT EXISTS schema_migrations (
  -- This table tracks applied migrations
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  root_path TEXT NOT NULL,
  device_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_opened_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_events (
  id TEXT PRIMARY KEY,
  entity_type TEXT,
  entity_id TEXT,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  icon TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS domain_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  schema_version INTEGER NOT NULL,
  occurred_at TEXT NOT NULL,
  synced_at TEXT
  -- causation_id TEXT, -- PLAN_07 addition
  -- correlation_id TEXT -- PLAN_07 addition
);
`;

export const MIGRATION_002 = `
-- PLAN_02: Linear Object Model + UI
CREATE TABLE IF NOT EXISTS labels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  color_token TEXT,
  label_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS label_links (
  id TEXT PRIMARY KEY,
  label_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (label_id) REFERENCES labels(id)
);

CREATE TABLE IF NOT EXISTS entity_links (
  id TEXT PRIMARY KEY,
  from_entity_type TEXT NOT NULL,
  from_entity_id TEXT NOT NULL,
  to_entity_type TEXT NOT NULL,
  to_entity_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS views (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  entity_type TEXT,
  filter_json TEXT NOT NULL,
  sort_json TEXT NOT NULL,
  icon TEXT,
  is_system INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

export const MIGRATION_003 = `
-- PLAN_03: Import & Materials
CREATE TABLE IF NOT EXISTS source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL,
  original_filename TEXT,
  stored_path TEXT,
  file_hash TEXT,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  status TEXT NOT NULL DEFAULT 'Triage',
  ocr_status TEXT NOT NULL DEFAULT 'unknown', -- PLAN_03 addition
  metadata_json TEXT, -- PLAN_03 addition
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resource_attachments (
  id TEXT PRIMARY KEY,
  source_document_id TEXT,
  original_filename TEXT NOT NULL,
  stored_path TEXT NOT NULL,
  file_hash TEXT NOT NULL,
  mime_type TEXT, -- PLAN_03 addition
  size_bytes INTEGER, -- PLAN_03 addition
  attachment_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (source_document_id) REFERENCES source_documents(id)
);

CREATE TABLE IF NOT EXISTS import_jobs (
  id TEXT PRIMARY KEY,
  import_type TEXT NOT NULL,
  status TEXT NOT NULL,
  filename TEXT, -- PLAN_03 addition
  updated_count INTEGER DEFAULT 0, -- PLAN_03 addition
  skipped_count INTEGER DEFAULT 0, -- PLAN_03 addition
  total_rows INTEGER,
  imported_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS import_rows (
  id TEXT PRIMARY KEY,
  import_job_id TEXT NOT NULL,
  row_number INTEGER NOT NULL,
  status TEXT NOT NULL,
  raw_json TEXT NOT NULL,
  normalized_json TEXT,
  error_json TEXT,
  created_entity_type TEXT,
  created_entity_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (import_job_id) REFERENCES import_jobs(id)
);

-- PLAN_04: Study Graph
CREATE TABLE IF NOT EXISTS papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_number INTEGER NOT NULL,
  year_range_start INTEGER,
  year_range_end INTEGER,
  code TEXT, -- PLAN_04 addition
  question_count_per_year INTEGER, -- PLAN_04 addition
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS techniques (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  topic_family TEXT,
  roi_band TEXT,
  rote_standard TEXT,
  derivation_standard TEXT,
  kill_test TEXT,
  source_reference TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_techniques (
  question_id TEXT NOT NULL,
  technique_id TEXT NOT NULL,
  PRIMARY KEY (question_id, technique_id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (technique_id) REFERENCES techniques(id)
);


CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  question_number TEXT NOT NULL,
  subquestion TEXT,
  title TEXT,
  raw_text TEXT, -- PLAN_04 addition
  clean_text TEXT,
  marks_available INTEGER,
  difficulty INTEGER,
  status TEXT NOT NULL DEFAULT 'Triage',
  priority TEXT,
  source_document_id TEXT,
  created_at TEXT NOT NULL,
  image_attachment_id TEXT, -- PLAN_04 addition
  schols_twist TEXT, -- PLAN_04 addition
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id),
  FOREIGN KEY (source_document_id) REFERENCES source_documents(id)
);

CREATE TABLE IF NOT EXISTS topic_nodes (
  id TEXT PRIMARY KEY,
  paper_id TEXT,
  topic_name TEXT NOT NULL,
  module_code TEXT, -- PLAN_04 addition
  topic_type TEXT NOT NULL,
  roi_score INTEGER,
  rote_mark INTEGER,
  status TEXT NOT NULL DEFAULT 'Locked',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- PLAN_04 additions
  parent_topic_id TEXT,
  roi_band TEXT,
  roteability_score INTEGER,
  insight_demand INTEGER,
  friction_score INTEGER,
  exam_frequency INTEGER,
  priority_tier TEXT,
  mastery_standard TEXT,
  target_reps INTEGER DEFAULT 0, -- PLAN_04 addition
  current_reps INTEGER DEFAULT 0, -- PLAN_04 addition
  timed_attempts INTEGER DEFAULT 0, -- PLAN_04 addition
  latest_score_percent INTEGER, -- PLAN_04 addition
  confidence INTEGER, -- PLAN_04 addition
  review_due_at TEXT,
);

CREATE TABLE IF NOT EXISTS question_topics (
  question_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  PRIMARY KEY (question_id, topic_id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id)
);

CREATE TABLE IF NOT EXISTS derivations (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  final_form_latex TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  -- PLAN_04 additions
  skeleton_steps_markdown TEXT,
  first_principle TEXT,
  common_failures TEXT,
  kill_test TEXT,
  best_time_seconds INTEGER,
  clean_streak INTEGER DEFAULT 0,
  peek_count INTEGER DEFAULT 0,
  -- End PLAN_04 additions
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id),
  -- PLAN_04 additions
  skeleton_steps_markdown TEXT,
  first_principle TEXT,
  common_failures TEXT,
  kill_test TEXT,
  best_time_seconds INTEGER,
  clean_streak INTEGER DEFAULT 0,
  peek_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS founding_documents (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  markdown_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_from TEXT,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id)
);

CREATE TABLE IF NOT EXISTS material_links (
  id TEXT PRIMARY KEY,
  material_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

export const MIGRATION_004 = `
-- PLAN_05: Execution Loop
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  session_type TEXT NOT NULL,
  status TEXT NOT NULL,
  planned_duration_seconds INTEGER,
  actual_duration_seconds INTEGER,
  started_at TEXT,
  completed_at TEXT,
  -- PLAN_05 additions
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- PLAN_05 additions
  paper_id TEXT,
  timer_mode TEXT NOT NULL DEFAULT 'countdown',
  focus_mode TEXT NOT NULL DEFAULT 'off',
  paused_at TEXT,
  abandoned_at TEXT
  -- End PLAN_05 additions
); 

CREATE TABLE IF NOT EXISTS blocks (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  title TEXT NOT NULL,
  block_type TEXT NOT NULL,
  target_seconds INTEGER,
  actual_seconds INTEGER,
  sort_order INTEGER NOT NULL,
  status TEXT NOT NULL,
  -- PLAN_05 additions
  planned_start TEXT,
  planned_end TEXT,
  interruption_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);

CREATE TABLE IF NOT EXISTS subtasks (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  block_id TEXT,
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  target_seconds INTEGER,
  started_at TEXT,
  completed_at TEXT,
  actual_seconds INTEGER,
  -- PLAN_05 additions
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES sessions(id),
  FOREIGN KEY (block_id) REFERENCES blocks(id)
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL,
  session_id TEXT,
  mode TEXT NOT NULL,
  -- PLAN_05 additions
  status TEXT NOT NULL,
  score_percent REAL,
  confidence INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (session_id) REFERENCES sessions(id),
  -- PLAN_05 additions
  attempt_number INTEGER NOT NULL DEFAULT 1,
  started_at TEXT,
  submitted_at TEXT,
  marked_at TEXT,
  duration_seconds INTEGER,
  target_seconds INTEGER,
  score_raw REAL,
  marks_available REAL,
  confidence_before INTEGER,
  confidence_after INTEGER,
  used_notes INTEGER NOT NULL DEFAULT 0,
  peeked_solution INTEGER NOT NULL DEFAULT 0,
  interrupted INTEGER NOT NULL DEFAULT 0,
  manual_time_adjusted INTEGER NOT NULL DEFAULT 0,
  ai_marked INTEGER NOT NULL DEFAULT 0,
  self_marked INTEGER NOT NULL DEFAULT 0,
  partial_attempt INTEGER NOT NULL DEFAULT 0,
  reflection_short TEXT,
  schols_twist_observed TEXT,
  next_action TEXT,
  -- End PLAN_05 additions
);

CREATE TABLE IF NOT EXISTS marking_records (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL,
  marker_type TEXT NOT NULL,
  score_raw REAL,
  marks_available REAL,
  score_percent REAL,
  lost_marks_json TEXT,
  first_wrong_line TEXT,
  model_answer_markdown TEXT,
  -- PLAN_05 additions
  feedback_markdown TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (attempt_id) REFERENCES attempts(id)
);

CREATE TABLE IF NOT EXISTS errors (
  id TEXT PRIMARY KEY,
  attempt_id TEXT,
  question_id TEXT,
  topic_id TEXT,
  title TEXT NOT NULL,
  error_type TEXT NOT NULL,
  -- PLAN_05 additions
  severity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  retest_due_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (attempt_id) REFERENCES attempts(id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id),
  -- PLAN_05 additions
  technique_id TEXT,
  error_subtype TEXT,
  root_cause TEXT NOT NULL DEFAULT 'unknown',
  lost_marks_estimate REAL,
  fix_action TEXT NOT NULL DEFAULT 'review',
  repeated INTEGER NOT NULL DEFAULT 0,
  resolved_at TEXT,
  resolution_attempt_id TEXT,
  -- End PLAN_05 additions
  FOREIGN KEY (technique_id) REFERENCES techniques(id), -- This FK needs to be here
  FOREIGN KEY (resolution_attempt_id) REFERENCES attempts(id)
);

CREATE TABLE IF NOT EXISTS daily_plans (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL UNIQUE,
  mission TEXT,
  capacity_level TEXT,
  status TEXT NOT NULL,
  -- PLAN_05 additions
  plan_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- PLAN_06: Review Engine
CREATE TABLE IF NOT EXISTS drill_items (
  id TEXT PRIMARY KEY,
  topic_id TEXT,
  title TEXT NOT NULL,
  prompt_markdown TEXT NOT NULL,
  answer_markdown TEXT,
  -- PLAN_06 additions
  drill_type TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_due_at TEXT,
  consecutive_passes INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Unattempted',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id),
  -- PLAN_06 additions
  technique_id TEXT,
  question_id TEXT,
  derivation_id TEXT,
  source_type TEXT NOT NULL DEFAULT 'manual',
  trust_level TEXT NOT NULL DEFAULT 'gold',
  difficulty INTEGER,
  target_seconds INTEGER,
  last_result TEXT,
  total_attempts INTEGER DEFAULT 0,
  -- End PLAN_06 additions
  FOREIGN KEY (technique_id) REFERENCES techniques(id), -- This FK needs to be here
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (derivation_id) REFERENCES derivations(id)
);

CREATE TABLE IF NOT EXISTS drill_results (
  id TEXT PRIMARY KEY,
  drill_item_id TEXT NOT NULL,
  result TEXT NOT NULL,
  -- PLAN_06 additions
  duration_seconds INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (drill_item_id) REFERENCES drill_items(id),
  -- PLAN_06 additions
  session_id TEXT,
  confidence INTEGER,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);

CREATE TABLE IF NOT EXISTS repair_packs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  topic_id TEXT,
  -- PLAN_06 additions
  error_id TEXT,
  root_cause TEXT NOT NULL,
  fix_rule TEXT NOT NULL,
  closure_condition TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topic_nodes(id),
  FOREIGN KEY (error_id) REFERENCES errors(id)
);

CREATE TABLE IF NOT EXISTS repair_pack_items (
  id TEXT PRIMARY KEY,
  repair_pack_id TEXT NOT NULL,
  -- PLAN_06 additions
  linked_entity_type TEXT NOT NULL,
  linked_entity_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (repair_pack_id) REFERENCES repair_packs(id)
);

CREATE TABLE IF NOT EXISTS weekly_audits (
  id TEXT PRIMARY KEY,
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  hours_completed REAL,
  -- PLAN_06 additions
  recommendation_json TEXT,
  created_at TEXT NOT NULL,
  -- PLAN_06 additions
  attempts_completed INTEGER,
  errors_resolved INTEGER,
  repeated_errors_json TEXT,
  weakest_paper_id TEXT,
  top_topics_json TEXT,
  user_reflection TEXT,
  -- End PLAN_06 additions
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  mode TEXT NOT NULL,
  -- PLAN_06 additions
  streak_freeze INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

`;

export const MIGRATION_005 = `
-- PLAN_07: Sync and Event Replay additions
-- PLAN_08: Performance Indexes

CREATE INDEX IF NOT EXISTS idx_questions_paper_year ON questions(paper_id, year);
CREATE INDEX IF NOT EXISTS idx_questions_status ON questions(status);
CREATE INDEX IF NOT EXISTS idx_attempts_question ON attempts(question_id);
CREATE INDEX IF NOT EXISTS idx_errors_status_due ON errors(status, retest_due_at);
CREATE INDEX IF NOT EXISTS idx_drills_due ON drill_items(next_due_at, status);
CREATE INDEX IF NOT EXISTS idx_activity_entity ON activity_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_domain_events_entity ON domain_events(entity_type, entity_id);
`;