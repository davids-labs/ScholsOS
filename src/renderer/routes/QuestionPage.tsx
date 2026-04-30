import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, History, Paperclip, Timer, Upload, XCircle } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { readClipboardImageDataUrl } from '../clipboardImage'
import { ErrorState, LoadingState } from '../components'
import { LatexText } from '../LatexText'
import type { ActiveWork, AttemptResult, ErrorType, PaperTree, QuestionDetail } from '@shared/types'

const RESULTS: AttemptResult[] = ['solved', 'shaky', 'failed', 'abandoned']
const ERROR_TYPES: ErrorType[] = ['concept', 'setup', 'algebra', 'memory', 'speed', 'misread', 'units', 'blanked']

export default function QuestionPage() {
  const { questionId } = useParams()
  const navigate = useNavigate()
  const detail = useAsyncData(() => api.vault.questionDetail(questionId ?? ''), [questionId])
  const active = useAsyncData(() => api.activeWork.get(), [])
  const [result, setResult] = React.useState<AttemptResult>('solved')
  const [comment, setComment] = React.useState('')
  const [errorType, setErrorType] = React.useState<ErrorType>('concept')
  const [errorComment, setErrorComment] = React.useState('')
  const [due, setDue] = React.useState('tomorrow')
  const [nowMs, setNowMs] = React.useState(Date.now())
  const data = detail.data as QuestionDetail | null
  const question = data?.question
  const paperQuestions = useAsyncData(
    () =>
      question
        ? api.vault.paperTree({
            paper_number: question.paper_number,
            subject_id: question.subject_id,
            source_type: question.source_type,
            year_or_collection: question.year ? String(question.year) : question.collection_name
          })
        : Promise.resolve(null),
    [question?.paper_number, question?.subject_id, question?.source_type, question?.year, question?.collection_name]
  )
  const activeWork = active.data as ActiveWork | null
  const activeSession = activeWork?.session ?? null
  const session = activeSession?.active_question_id === question?.id ? activeSession : null
  const elapsedSeconds = React.useMemo(() => {
    if (!session?.started_at) return session?.elapsed_seconds ?? 0
    if (session.status === 'paused') return session.elapsed_seconds ?? 0
    return Math.max(0, Math.floor((nowMs - new Date(session.started_at).getTime()) / 1000))
  }, [nowMs, session?.elapsed_seconds, session?.started_at, session?.status])

  const startTimer = React.useCallback(async () => {
    if (!question) return
    await api.activeWork.startQuestion({ question_id: question.id })
    window.dispatchEvent(new Event('schols-active-work-changed'))
    await active.reload()
  }, [active, question])

  const attachArtifact = React.useCallback(async () => {
    if (!question) return
    const attempt = await api.attempts.create({
      question_id: question.id,
      result: 'shaky',
      duration_seconds: elapsedSeconds,
      comment: 'Attempt screenshot artifact'
    }) as { id?: string }
    await api.attempts.attachScreenshot({ attempt_id: attempt.id, question_id: question.id })
    await detail.reload()
  }, [detail, elapsedSeconds, question])

  const pasteQuestionScreenshot = React.useCallback(async () => {
    if (!question) return
    const dataUrl = await readClipboardImageDataUrl().catch(() => null)
    await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', question.id)
    await detail.reload()
  }, [detail, question])

  const importQuestionMaterial = React.useCallback(async () => {
    if (!question) return
    await api.materials.chooseAndImport('question', question.id)
    await detail.reload()
  }, [detail, question])

  React.useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select')) return
      if (event.key === 'ArrowLeft' && data?.previous) navigate(`/questions/${data.previous.id}`)
      if (event.key === 'ArrowRight' && data?.next) navigate(`/questions/${data.next.id}`)
      if (event.key.toLowerCase() === 's') void startTimer()
      if (event.key.toLowerCase() === 'u') void attachArtifact()
      if (event.key.toLowerCase() === 'p') void pasteQuestionScreenshot()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [attachArtifact, data?.next, data?.previous, navigate, pasteQuestionScreenshot, startTimer])

  if (!questionId) return <div className="page"><ErrorState message="Missing question id" /></div>
  if (detail.loading || active.loading) return <LoadingState />
  if (detail.error) return <div className="page"><ErrorState message={detail.error} /></div>
  if (!data || !question) return null

  async function saveResult(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!question) return
    await api.attempts.create({ question_id: question.id, result, comment, duration_seconds: elapsedSeconds })
    setComment('')
    await detail.reload()
  }

  async function logError(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!question || !errorComment.trim()) return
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
    <section className="mx-auto w-full max-w-[1720px] px-8 py-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ghost-800 pb-3">
        <div>
          <div className="chrome-label">
            PAPER {question.paper_number} / {question.subject_id} / {question.year ?? question.collection_name ?? question.source_type} / Q{question.question_number}{question.subquestion ?? ''}
          </div>
          <h1 className="mt-1 text-[18px] font-semibold text-ghost-100">The Arena Workspace</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-md border border-ghost-800 bg-ghost-950 px-3 py-1.5 font-mono text-[13px] text-ghost-100">
            {formatSeconds(elapsedSeconds)}
          </div>
          <button className="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={14} />
            Back
          </button>
          <JumpPicker
            questions={(paperQuestions.data as PaperTree | null)?.questions ?? []}
            currentId={question.id}
            onJump={(id) => navigate(`/questions/${id}`)}
          />
          <button className="button-primary" onClick={startTimer}>
            <Timer size={14} />
            Start <kbd>S</kbd>
          </button>
          <button className="button" onClick={attachArtifact}>
            <Camera size={14} />
            Artifact <kbd>U</kbd>
          </button>
          <button className="button" onClick={pasteQuestionScreenshot}>
            <Upload size={14} />
            Prompt <kbd>P</kbd>
          </button>
          <button className="button" onClick={importQuestionMaterial}>
            <Paperclip size={14} />
            Link
          </button>
          {data.previous ? (
            <button className="button" onClick={() => navigate(`/questions/${data.previous?.id}`)}>
              <ArrowLeft size={14} />
              Prev <kbd>←</kbd>
            </button>
          ) : null}
          {data.next ? (
            <button className="button" onClick={() => navigate(`/questions/${data.next?.id}`)}>
              Next <kbd>→</kbd>
              <ArrowRight size={14} />
            </button>
          ) : null}
          <Link className="button" to="/questions">
            Bank <kbd>Q</kbd>
          </Link>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-126px)] gap-4 2xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="sacred-well flex min-h-[620px] items-start justify-center overflow-auto p-8">
          <QuestionAsset data={data} />
        </main>

        <aside className="space-y-3">
          <details className="linear-card p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ghost-100">
              <CheckCircle2 size={15} />
              Mark
            </summary>
            <form className="mt-4" onSubmit={saveResult}>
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
              <button className="button-primary mt-3 w-full" type="submit">Save <kbd>M</kbd></button>
            </form>
          </details>

          <details className="linear-card p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ghost-100">
              <XCircle size={15} />
              Log Error
            </summary>
            <form className="mt-4" onSubmit={logError}>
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
              <button className="button-primary mt-3 w-full" type="submit">Save <kbd>L</kbd></button>
            </form>
          </details>

          <details className="linear-card p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ghost-100">
              <History size={15} />
              History
            </summary>
            <div className="mt-4 space-y-2">
              {data.attempts.map((attempt) => (
                <div key={attempt.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm">
                  <span className="font-medium text-ghost-100">{attempt.result}</span>
                  <span className="ml-3 text-ghost-500">{attempt.duration_seconds ?? 0}s</span>
                  {attempt.comment ? <div className="mt-1 text-[12px] text-ghost-500">{attempt.comment}</div> : null}
                </div>
              ))}
              {!data.attempts.length ? <EmptyLine text="No attempts." /> : null}
            </div>
          </details>

          <details className="linear-card p-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-ghost-100">Errors</summary>
            <div className="mt-4 space-y-2">
              {data.errors.map((error) => (
                <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm">
                  <span className="font-medium text-ghost-100">{error.error_type}</span>
                  <span className="ml-3 text-ghost-500">x{error.count}</span>
                  <div className="mt-1 text-[12px] text-ghost-500">{error.comment}</div>
                </div>
              ))}
              {!data.errors.length ? <EmptyLine text="No tallies." /> : null}
            </div>
          </details>

          <details className="linear-card p-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-ghost-100">Drills</summary>
            <div className="mt-4 space-y-2">
              {data.drills.map((drill) => (
                <div key={drill.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">
                  {drill.drill_type}
                </div>
              ))}
              {!data.drills.length ? <EmptyLine text="No linked drills." /> : null}
            </div>
          </details>

          <details open className="linear-card p-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-ghost-100">Linked Materials</summary>
            <div className="mt-4 space-y-2">
              {data.materials.map((material) => (
                <button
                  key={material.id}
                  className="block w-full rounded-md border border-ghost-800 bg-ghost-950 p-3 text-left text-sm text-ghost-300 hover:border-ghost-700"
                  onClick={() => api.materials.openPath(material.id)}
                >
                  {material.title}
                  <span className="ml-2 text-[11px] text-ghost-500">{material.material_type}</span>
                </button>
              ))}
              {!data.materials.length ? <EmptyLine text="No prompt screenshot or linked material." /> : null}
            </div>
          </details>
        </aside>
      </div>
    </section>
  )
}

function JumpPicker({
  questions,
  currentId,
  onJump
}: {
  questions: PaperTree['questions']
  currentId: string
  onJump: (id: string) => void
}) {
  if (!questions.length) return null
  return (
    <select className="select min-w-[156px]" value={currentId} onChange={(event) => onJump(event.target.value)}>
      {questions.map((item) => (
        <option key={item.id} value={item.id}>
          Q{item.question_number}{item.subquestion ?? ''} / {item.topic_id ?? 'untagged'}
        </option>
      ))}
    </select>
  )
}

function QuestionAsset({ data }: { data: QuestionDetail }) {
  const imageMaterial = data.materials.find((material) => material.material_type === 'image')
  const [image, setImage] = React.useState<string | null>(null)

  React.useEffect(() => {
    let alive = true
    setImage(null)
    if (!imageMaterial) return () => { alive = false }
    api.materials.readDataUrl(imageMaterial.id)
      .then((payload) => {
        if (alive) setImage(payload.dataUrl)
      })
      .catch(() => {
        if (alive) setImage(null)
      })
    return () => {
      alive = false
    }
  }, [imageMaterial])

  if (image) {
    return (
      <img
        src={image}
        alt={imageMaterial?.title ?? 'Question screenshot'}
        className="max-h-[calc(100vh-190px)] w-full max-w-[1180px] object-contain"
      />
    )
  }

  return (
    <div className="w-full max-w-[1100px] text-[20px] leading-9 text-[#ededed]">
      <LatexText fallback="No LaTeX prompt imported yet.">{data.question.clean_latex}</LatexText>
    </div>
  )
}

function EmptyLine({ text }: { text: string }) {
  return <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">{text}</div>
}

function dueDate(value: string) {
  if (!value) return undefined
  const date = new Date()
  if (value === 'today') return date.toISOString().slice(0, 10)
  if (value === 'tomorrow') date.setDate(date.getDate() + 1)
  if (value === '3') date.setDate(date.getDate() + 3)
  if (value === '7') date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
