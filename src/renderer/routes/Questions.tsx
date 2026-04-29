import React from 'react'
import { Link } from 'react-router-dom'
import { Filter, Play } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { PaperTree, VaultQuestion } from '@shared/types'

export default function Questions() {
  const [paper, setPaper] = React.useState('')
  const [subject, setSubject] = React.useState('')
  const [topic, setTopic] = React.useState('')
  const [type, setType] = React.useState('')
  const tree = useAsyncData(() => api.vault.paperTree({}), [])
  const topics = useAsyncData(() => api.vault.topics(), [])

  const questions = React.useMemo(() => {
    return ((tree.data as PaperTree | null)?.questions ?? []).filter((question) => {
      if (paper && String(question.paper_number) !== paper) return false
      if (subject && question.subject_id !== subject) return false
      if (topic && question.topic_id !== topic) return false
      if (type && question.question_type !== type) return false
      return true
    })
  }, [paper, subject, topic, tree.data, type])

  if (tree.loading || topics.loading) return <LoadingState />
  if (tree.error) return <div className="page"><ErrorState message={tree.error} /></div>

  const paperOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => String(question.paper_number)))
  const subjectOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => question.subject_id))
  const typeOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => question.question_type ?? '').filter(Boolean))

  return (
    <section className="page">
      <PageHeader eyebrow="Question Bank" title="Queue launcher" />

      <div className="mb-4 rounded-lg border border-ghost-800 bg-ghost-900 p-3">
        <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-ghost-400">
          <Filter size={14} />
          Only the useful filters
        </div>
        <div className="grid gap-2 md:grid-cols-5">
          <select className="select w-full" value={paper} onChange={(event) => setPaper(event.target.value)}>
            <option value="">All papers</option>
            {paperOptions.map((item) => <option key={item} value={item}>Paper {item}</option>)}
          </select>
          <select className="select w-full" value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option value="">All subjects</option>
            {subjectOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select className="select w-full" value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {topics.data?.map((item) => <option key={item.id} value={item.id}>{item.topic_name}</option>)}
          </select>
          <select className="select w-full" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            {typeOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button className="button" onClick={() => { setPaper(''); setSubject(''); setTopic(''); setType('') }}>Clear</button>
        </div>
      </div>

      <div className="grid gap-3">
        {questions.map((question) => <QuestionCard key={question.id} question={question} />)}
        {!questions.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Import questions.csv, then use this as a queue launcher rather than an admin table.
          </div>
        ) : null}
      </div>
    </section>
  )
}

function QuestionCard({ question }: { question: VaultQuestion & { attempt_count?: number; error_count?: number; last_result?: string } }) {
  return (
    <Link to={`/questions/${question.id}`} className="panel p-4 transition hover:border-ghost-700 hover:bg-ghost-850">
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid h-10 w-12 place-items-center rounded-md border border-ghost-800 bg-ghost-950 font-mono text-[13px] text-ghost-100">
          Q{question.question_number}{question.subquestion ?? ''}
        </div>
        <div className="min-w-[240px] flex-1">
          <div className="text-sm font-semibold text-ghost-100">Paper {question.paper_number} / {question.subject_id} / {question.question_type ?? 'question'}</div>
          <div className="mt-1 line-clamp-2 text-[12px] leading-5 text-ghost-500">
            <LatexText>{question.clean_latex}</LatexText>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-ghost-500">
          <span>{question.attempt_count ?? 0} attempts</span>
          <span>{question.error_count ?? 0} errors</span>
          <span>{question.last_result ?? 'new'}</span>
          <Play size={14} />
        </div>
      </div>
    </Link>
  )
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort()
}
