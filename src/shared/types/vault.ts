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
  error_count: number
  last_result?: string
  due_at?: string
}

export type ActiveWork = {
  session: Session | null
  question?: Question | null
  plan_block?: PlanBlock | null
}
