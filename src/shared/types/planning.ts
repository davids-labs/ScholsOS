import type { ErrorTally, PlanBlock, Question } from './study'

export type DayPlan = {
  date: string
  blocks: PlanBlock[]
}

export type AnalyticsSnapshot = {
  neglectedPapers: Array<{ paper_number: number; label: string; neglected_days: number; questions: number; attempted: number }>
  neglectedTopics: Array<{ topic_id: string; topic_name: string; neglected_days: number; questions: number; attempted: number }>
  errorsByType: Array<{ error_type: string; count: number }>
  errorsByTopic: Array<{ topic_id: string; topic_name: string; count: number }>
  attemptsByDay: Array<{ date: string; solved: number; shaky: number; failed: number; abandoned: number }>
  reattemptLoad: {
    overdue: number
    dueToday: number
    highTally: number
  }
  recentErrors: ErrorTally[]
  neverAttemptedQuestions: Question[]
}
