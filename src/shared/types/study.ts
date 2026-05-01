export type SourceType =
  | 'exam'
  | 'mock'
  | 'diagnostic'
  | 'tutorial'
  | 'class_test'
  | 'ai_simulated'

export type AttemptResult =
  | 'solved'
  | 'shaky'
  | 'failed'
  | 'abandoned'

export type ErrorType =
  | 'concept'
  | 'setup'
  | 'algebra'
  | 'memory'
  | 'speed'
  | 'misread'
  | 'units'
  | 'blanked'
  | 'concept_gap'
  | 'knowledge'
  | 'recognition'
  | 'execution'
  | 'structure'
  | 'time'
  | 'rigour'
  | 'setup_failure'
  | 'algebra_slip'
  | 'sign_error'
  | 'units_dimensions'
  | 'misread_prompt'
  | 'diagram_error'
  | 'fbd_error'
  | 'formula_recall_failure'
  | 'derivation_gap'
  | 'boundary_condition_error'
  | 'time_overrun'
  | 'blank_panic'
  | 'notation_loss'
  | 'calculator_error'
  | 'matrix_row_operation_error'
  | 'circuit_simplification_error'
  | 'algorithm_design_error'

export type MaterialType =
  | 'pdf'
  | 'image'
  | 'markdown'
  | 'text'
  | 'latex'
  | 'url'
  | 'other'

export type LinkedType =
  | 'subject'
  | 'paper'
  | 'topic'
  | 'question'
  | 'drill'
  | 'attempt'
  | 'error'
  | 'plan_block'

export interface Subject {
  id: string
  name: string
  paper_number?: number
  created_at: string
  updated_at: string
}

export interface Paper {
  id: string
  paper_name: string
  paper_number: number
  subject_id: string
  subject_name: string
  source_type: SourceType
  year?: number
  collection_name?: string
  duration_minutes?: number
  total_marks?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface Topic {
  id: string
  paper_number?: number
  subject_id?: string
  parent_topic_id?: string | null
  topic_name: string
  topic_family?: string
  roi?: number
  rote_score?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface Question {
  id: string
  paper_id: string
  paper_number: number
  subject_id: string
  year?: number
  source_type: SourceType
  collection_name?: string
  question_number: string
  subquestion?: string
  topic_id?: string
  question_type?: string
  clean_latex: string
  notes?: string
  marks?: number
  difficulty?: number
  tags: string[]
  source_ref?: string
  created_at: string
  updated_at: string
}

export interface Drill {
  id: string
  parent_question_id?: string
  topic_id?: string
  paper_number?: number
  subject_id?: string
  drill_type: string
  prompt_latex: string
  answer_latex?: string
  difficulty?: number
  tags: string[]
  source?: string
  next_due_at?: string
  last_result?: string
  total_attempts?: number
  streak?: number
  created_at: string
  updated_at: string
}

export interface Attempt {
  id: string
  question_id: string
  result: AttemptResult
  duration_seconds?: number
  comment?: string
  created_at: string
  updated_at: string
}

export interface AttemptAttachment {
  id: string
  attempt_id: string
  question_id: string
  file_path: string
  file_type: 'image' | 'pdf'
  created_at: string
}

export interface ErrorTally {
  id: string
  question_id: string
  attempt_id?: string
  topic_id?: string
  error_type: ErrorType
  comment: string
  count: number
  reattempt_due_at?: string
  resolved_at?: string
  created_at: string
  updated_at: string
}

export interface Material {
  id: string
  title: string
  material_type: MaterialType
  file_path?: string
  url?: string
  paper_number?: number
  subject_id?: string
  topic_id?: string
  question_id?: string
  sort_order?: number
  tags: string[]
  notes?: string
  created_at: string
  updated_at: string
}

export interface MaterialLink {
  id: string
  material_id: string
  linked_type: LinkedType
  linked_id: string
  created_at: string
}

export interface PlanBlock {
  id: string
  title: string
  start_at: string
  end_at: string
  linked_type?: LinkedType
  linked_id?: string
  status: 'planned' | 'active' | 'done' | 'skipped'
  notes?: string
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  active_question_id?: string
  active_plan_block_id?: string
  title: string
  started_at?: string
  paused_at?: string
  completed_at?: string
  elapsed_seconds?: number
  status: 'idle' | 'active' | 'paused' | 'completed' | 'abandoned'
  created_at: string
  updated_at: string
}
