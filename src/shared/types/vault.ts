import type {
  Attempt,
  Drill,
  ErrorTally,
  Material,
  Paper,
  PlanBlock,
  Question,
  Session,
  Subject,
  Topic
} from './study'

export type PaperTreeFilters = {
  paper_number?: number
  subject_id?: string
  source_type?: string
  year_or_collection?: string
}

export type VaultMetric = {
  questions: number
  attempted: number
  errors: number
  neglected_days?: number
}

export type PaperTree = {
  papers: Array<Paper & VaultMetric>
  subjects: Array<Subject & VaultMetric>
  sources: Array<{ source_type: string; label: string } & VaultMetric>
  collections: Array<{ key: string; label: string; year?: number; collection_name?: string } & VaultMetric>
  questions: Array<Question & {
    attempt_count: number
    error_count: number
    last_result?: string
    material_count?: number
    image_material_id?: string
    image_material_title?: string
    image_materials?: Array<{ id: string; title: string; sort_order?: number }>
  }>
}

export type TopicDetail = {
  topic: Topic
  questions: Question[]
  drills: Drill[]
  errors: ErrorTally[]
  materials: Material[]
  metrics: VaultMetric
}

export type QuestionDetail = {
  question: Question
  attempts: Attempt[]
  errors: ErrorTally[]
  drills: Drill[]
  materials: Material[]
  similar: Question[]
  previous?: Question | null
  next?: Question | null
}

export type ReattemptItem = {
  question: Question
  reason: string
  error_id?: string
  error_type?: string
  error_comment?: string
  error_count: number
  last_result?: string
  due_at?: string
}

export type DrillTopicStation = {
  topic_id: string
  topic_name: string
  paper_number?: number
  topic_family?: string
  rote_score?: number
  flash_total: number
  flash_mastered: number
  flash_due: number
  recall_total: number
  recall_mastered: number
  recall_due: number
  derivation_total: number
  derivation_mastered: number
  derivation_due: number
  health_score: number
  needs_generation: boolean
}

export type DrillKillQueueItem = {
  id: string
  prompt: string
  answer?: string
  drill_type: string
  topic_name?: string
  paper_number?: number
  next_due_at?: string
}

export type DrillKillQueue = {
  total_due: number
  by_type: { flash: number; recall: number; derivation: number }
  by_paper: Record<string, number>
  items: DrillKillQueueItem[]
}

export type ActiveWork = {
  session: Session | null
  question?: Question | null
  plan_block?: PlanBlock | null
}
