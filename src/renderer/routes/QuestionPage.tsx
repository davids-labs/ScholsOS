import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, Dumbbell, Timer, XCircle } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { AttemptResult, ErrorType, QuestionDetail } from '@shared/types'

const RESULTS: AttemptResult[] = ['solved', 'shaky', 'failed', 'abandoned']
const ERROR_TYPES: ErrorType[] = ['concept', 'setup', 'algebra', 'memory', 'speed', 'misread', 'units', 'blanked']

export default function QuestionPage() {
  const { questionId } = useParams()
  const navigate = useNavigate()
  const detail = useAsyncData(() => api.vault.questionDetail(questionId ?? ''), [questionId])
  const [result, setResult] = React.useState<AttemptResult>('solved')
  const [comment, setComment] = React.useState('')
  const [errorType, setErrorType] = React.useState<ErrorType>('concept')
  const [errorComment, setErrorComment] = React.useState('')
  const [due, setDue] = React.useState('tomorrow')

  if (!questionId) return <div className="page"><ErrorState message="Missing question id" /></div>
  if (detail.loading) return <LoadingState />
  if (detail.error) return <div className="page"><ErrorState message={detail.error} /></div>
  if (!detail.data) return null

  const data = detail.data as QuestionDetail
  const { question } = data

  async function saveResult(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await api.attempts.create({ question_id: question.id, result, comment })
    setComment('')
    await detail.reload()
  }

  async function logError(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!errorComment.trim()) return
    await api.errors.tally({
      question_id: question.id,
      topic_id: question.topic_id,
      error_type: errorType,
      comment: errorComment.trim(),
      reattempt_due_at: dueDate(due)
    })
    setErrorComment('')
    await detail.reload()
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Question" title={`Q${question.question_number}${question.subquestion ?? ''}`}>
        <Link className="button" to="/papers">
          <ArrowLeft size={14} />
          Papers
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-[12px] text-ghost-500">
        <span>Paper {question.paper_number}</span>
        <span>/</span>
        <span>{question.subject_id}</span>
        <span>/</span>
        <span>{question.year ?? question.collection_name ?? question.source_type}</span>
        <span>/</span>
        <span>{question.topic_id ?? 'untagged topic'}</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <main className="space-y-4">
          <div className="panel p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              <button
                className="button-primary"
                onClick={async () => {
                  await api.activeWork.startQuestion({ question_id: question.id })
                  window.dispatchEvent(new Event('schols-active-work-changed'))
                }}
              >
                <Timer size={14} />
                Start Timer
              </button>
              <button
                className="button"
                onClick={async () => {
                  const attempt = await api.attempts.create({ question_id: question.id, result: 'shaky', comment: 'Screenshot uploaded' }) as { id?: string }
                  await api.attempts.attachScreenshot({ attempt_id: attempt.id, question_id: question.id })
                  await detail.reload()
                }}
              >
                <Camera size={14} />
                Upload Screenshot
              </button>
              {data.previous ? <button className="button" onClick={() => navigate(`/questions/${data.previous?.id}`)}><ArrowLeft size={14} /> Previous</button> : null}
              {data.next ? <button className="button" onClick={() => navigate(`/questions/${data.next?.id}`)}>Next <ArrowRight size={14} /></button> : null}
            </div>
            <div className="rounded-lg border border-ghost-800 bg-ghost-950 p-5 text-base leading-7 text-ghost-200">
              <LatexText fallback="No LaTeX prompt imported yet.">{question.clean_latex}</LatexText>
            </div>
          </div>

          <Section title="Attempts">
            <div className="grid gap-2">
              {data.attempts.map((attempt) => (
                <div key={attempt.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm">
                  <span className="font-medium text-ghost-100">{attempt.result}</span>
                  <span className="ml-3 text-ghost-500">{attempt.duration_seconds ?? 0}s</span>
                  {attempt.comment ? <div className="mt-1 text-[12px] text-ghost-500">{attempt.comment}</div> : null}
                </div>
              ))}
              {!data.attempts.length ? <EmptyLine text="No attempts yet." /> : null}
            </div>
          </Section>

          <Section title="Errors">
            <div className="grid gap-2">
              {data.errors.map((error) => (
                <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm">
                  <span className="font-medium text-ghost-100">{error.error_type}</span>
                  <span className="ml-3 text-ghost-500">x{error.count}</span>
                  <div className="mt-1 text-[12px] text-ghost-500">{error.comment}</div>
                </div>
              ))}
              {!data.errors.length ? <EmptyLine text="No error tallies logged." /> : null}
            </div>
          </Section>

          <Section title="Drills">
            <div className="grid gap-2">
              {data.drills.map((drill) => (
                <div key={drill.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm">
                  <div className="mb-1 flex items-center gap-2 font-medium text-ghost-100"><Dumbbell size={14} /> {drill.drill_type}</div>
                  <LatexText>{drill.prompt_latex}</LatexText>
                </div>
              ))}
              {!data.drills.length ? <EmptyLine text="No linked drills yet." /> : null}
            </div>
          </Section>
        </main>

        <aside className="space-y-4">
          <form className="panel p-4" onSubmit={saveResult}>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <CheckCircle2 size={15} />
              Mark result
            </div>
            <div className="grid grid-cols-2 gap-2">
              {RESULTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={result === item ? 'button-primary' : 'button'}
                  onClick={() => setResult(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <textarea className="textarea mt-3 min-h-[72px] w-full" placeholder="optional comment" value={comment} onChange={(event) => setComment(event.target.value)} />
            <button className="button-primary mt-3 w-full" type="submit">Save result</button>
          </form>

          <form className="panel p-4" onSubmit={logError}>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <XCircle size={15} />
              Log error tally
            </div>
            <select className="select w-full" value={errorType} onChange={(event) => setErrorType(event.target.value as ErrorType)}>
              {ERROR_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <textarea className="textarea mt-3 min-h-[72px] w-full" placeholder="one-line mistake" value={errorComment} onChange={(event) => setErrorComment(event.target.value)} />
            <select className="select mt-3 w-full" value={due} onChange={(event) => setDue(event.target.value)}>
              <option value="">No reattempt</option>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="3">3 days</option>
              <option value="7">1 week</option>
            </select>
            <button className="button-primary mt-3 w-full" type="submit">Save tally</button>
          </form>
        </aside>
      </div>
    </section>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4">
      <div className="mb-3 text-sm font-semibold text-ghost-100">{title}</div>
      {children}
    </section>
  )
}

function EmptyLine({ text }: { text: string }) {
  return <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">{text}</div>
}

function dueDate(value: string) {
  if (!value) return undefined
  const date = new Date()
  if (value === 'tomorrow') date.setDate(date.getDate() + 1)
  if (value === '3') date.setDate(date.getDate() + 3)
  if (value === '7') date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}
