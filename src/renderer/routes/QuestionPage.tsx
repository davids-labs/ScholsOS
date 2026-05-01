import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bold, Camera, CheckCircle2, FileOutput, History, Paperclip, Save, Timer, Upload, XCircle } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { clipboardEventToDataUrl, readClipboardImageDataUrl } from '../clipboardImage'
import { ErrorState, LoadingState } from '../components'
import { LatexText } from '../LatexText'
import { ERROR_TYPES } from '@shared/types'
import type { ActiveWork, AttemptResult, ErrorType, PaperTree, QuestionDetail } from '@shared/types'

const RESULTS: AttemptResult[] = ['solved', 'shaky', 'failed', 'abandoned']
const ERROR_OPTIONS = [...ERROR_TYPES] as ErrorType[]
const NAV_SCOPE_KEY = 'schols.questionNavScope'
type NavScope = 'paper' | 'topic' | 'bank'

export default function QuestionPage() {
  const { questionId } = useParams()
  const navigate = useNavigate()
  const detail = useAsyncData(() => api.vault.questionDetail(questionId ?? ''), [questionId])
  const active = useAsyncData(() => api.activeWork.get(), [])
  const allQuestions = useAsyncData(() => api.vault.paperTree({}), [])
  const [navScope, setNavScope] = React.useState<NavScope>(() => readNavScope())
  const [result, setResult] = React.useState<AttemptResult>('solved')
  const [comment, setComment] = React.useState('')
  const [errorType, setErrorType] = React.useState<ErrorType>('concept_gap')
  const [errorComment, setErrorComment] = React.useState('')
  const [due, setDue] = React.useState('tomorrow')
  const [activeAttemptId, setActiveAttemptId] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState('')
  const [questionNotes, setQuestionNotes] = React.useState('')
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
  const navigation = React.useMemo(
    () =>
      question
        ? buildNavigation(
          question,
          navScope,
          (allQuestions.data as PaperTree | null)?.questions ?? [],
          (paperQuestions.data as PaperTree | null)?.questions ?? []
        )
        : { items: [], previous: null, next: null },
    [allQuestions.data, navScope, paperQuestions.data, question]
  )
  const elapsedSeconds = React.useMemo(() => {
    const base = session?.elapsed_seconds ?? 0
    if (!session?.started_at) return base
    if (session.status === 'paused') return session.elapsed_seconds ?? 0
    return base + Math.max(0, Math.floor((nowMs - new Date(session.started_at).getTime()) / 1000))
  }, [nowMs, session?.elapsed_seconds, session?.started_at, session?.status])

  const startTimer = React.useCallback(async () => {
    if (!question) return
    setStatus('starting attempt')
    const work = await api.activeWork.startQuestion({ question_id: question.id })
    const attempt = await api.attempts.start({ question_id: question.id, session_id: work.session?.id }) as { id?: string }
    if (attempt.id) {
      setActiveAttemptId(attempt.id)
      window.localStorage.setItem(activeAttemptKey(question.id), attempt.id)
    }
    window.dispatchEvent(new Event('schols-active-work-changed'))
    await active.reload()
    setStatus('attempt running')
  }, [active, question])

  const attachArtifact = React.useCallback(async () => {
    if (!question) return
    setStatus('saving artifact')
    const attemptId = activeAttemptId ?? (await api.attempts.create({
      question_id: question.id,
      result: 'shaky',
      duration_seconds: elapsedSeconds,
      comment: 'Attempt screenshot artifact'
    }) as { id?: string }).id
    if (!attemptId) throw new Error('Attempt was not created')
    const dataUrl = await readClipboardImageDataUrl().catch(() => null)
    await api.attempts.attachScreenshot({ attempt_id: attemptId, question_id: question.id, dataUrl })
    await detail.reload()
    setStatus('artifact saved')
  }, [activeAttemptId, detail, elapsedSeconds, question])

  const pasteQuestionScreenshotFromDataUrl = React.useCallback(async (dataUrl?: string | null) => {
    if (!question) return
    await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', question.id)
    await detail.reload()
    setStatus('prompt screenshot saved')
  }, [detail, question])

  const pasteQuestionScreenshot = React.useCallback(async () => {
    setStatus('reading clipboard')
    const dataUrl = await readClipboardImageDataUrl().catch(() => null)
    await pasteQuestionScreenshotFromDataUrl(dataUrl)
  }, [pasteQuestionScreenshotFromDataUrl])

  const pasteMarkedAttemptScreenshot = React.useCallback(async (dataUrl?: string | null) => {
    if (!question) return
    const attemptId = activeAttemptId ?? (await api.attempts.create({
      question_id: question.id,
      result: 'shaky',
      duration_seconds: elapsedSeconds,
      comment: 'Marked attempt screenshot'
    }) as { id?: string }).id
    if (!attemptId) throw new Error('Attempt was not created')
    const clipboardDataUrl = dataUrl ?? await readClipboardImageDataUrl().catch(() => null)
    await api.attempts.attachScreenshot({ attempt_id: attemptId, question_id: question.id, dataUrl: clipboardDataUrl })
    await detail.reload()
    setStatus('marked attempt screenshot saved')
  }, [activeAttemptId, detail, elapsedSeconds, question])

  const exportAIBundle = React.useCallback(async () => {
    if (!data || !question) return
    const attempts = [...data.attempts].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
    const attempt = attempts[attempts.length - 1]
    if (!attempt) {
      setStatus('no attempts to export')
      return
    }
    const bundle = {
      question: {
        id: question.id,
        paper_number: question.paper_number,
        year: question.year ?? null,
        question_number: question.question_number,
        subquestion: question.subquestion ?? null,
        prompt_latex: question.clean_latex
      },
      attempt: {
        id: attempt.id,
        result: attempt.result,
        duration_seconds: attempt.duration_seconds ?? null,
        comment: attempt.comment ?? null,
        created_at: attempt.created_at
      },
      errors: data.errors,
      prompt:
        'Mark my solution as a strict Schols examiner. Return: mark/total, lost-marks table by part, first fatal error, model answer in compressed exam-script form, repair drills.'
    }
    await api.tools.copyToClipboard(JSON.stringify(bundle, null, 2))
    setStatus('AI bundle copied')
  }, [data, question])

  const importQuestionMaterial = React.useCallback(async () => {
    if (!question) return
    await api.materials.chooseAndImport('question', question.id)
    await detail.reload()
  }, [detail, question])

  const saveResultDirect = React.useCallback(async () => {
    if (!question) return
    setStatus('saving result')
    const attemptId = activeAttemptId ?? window.localStorage.getItem(activeAttemptKey(question.id))
    if (attemptId) {
      await api.attempts.mark(attemptId, {
        result,
        comment,
        notes: comment,
        duration_seconds: elapsedSeconds
      })
      window.localStorage.removeItem(activeAttemptKey(question.id))
      setActiveAttemptId(null)
    } else {
      await api.attempts.create({ question_id: question.id, result, comment, duration_seconds: elapsedSeconds })
    }
    if (session) await api.activeWork.complete()
    setComment('')
    window.dispatchEvent(new Event('schols-active-work-changed'))
    await Promise.all([detail.reload(), active.reload()])
    setStatus(result === 'solved' ? 'marked solved' : 'marked and retest scheduled')
  }, [active, activeAttemptId, comment, detail, elapsedSeconds, question, result, session])

  React.useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  React.useEffect(() => {
    window.localStorage.setItem(NAV_SCOPE_KEY, navScope)
  }, [navScope])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select')) return
      if (event.key === 'ArrowLeft' && navigation.previous) navigate(`/questions/${navigation.previous.id}`)
      if (event.key === 'ArrowRight' && navigation.next) navigate(`/questions/${navigation.next.id}`)
      if (event.key.toLowerCase() === 's') void startTimer()
      if (event.key.toLowerCase() === 'u') void attachArtifact()
      if (event.key.toLowerCase() === 'p') void pasteQuestionScreenshot()
      if (event.key.toLowerCase() === 'm') void saveResultDirect()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [attachArtifact, navigate, navigation.next, navigation.previous, pasteQuestionScreenshot, saveResultDirect, startTimer])

  React.useEffect(() => {
    if (!question?.id) return
    setActiveAttemptId(window.localStorage.getItem(activeAttemptKey(question.id)))
    setQuestionNotes(question.notes ?? '')
  }, [question?.id, question?.notes])

  React.useEffect(() => {
    const onPaste = async (event: ClipboardEvent) => {
      if (event.defaultPrevented) return
      if (!question) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const dataUrl = await clipboardEventToDataUrl(event)
      if (!dataUrl) return
      event.preventDefault()
      await pasteQuestionScreenshotFromDataUrl(dataUrl)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [pasteQuestionScreenshotFromDataUrl, question])

  if (!questionId) return <div className="page"><ErrorState message="Missing question id" /></div>
  if (detail.loading || active.loading || allQuestions.loading) return <LoadingState />
  if (detail.error) return <div className="page"><ErrorState message={detail.error} /></div>
  if (allQuestions.error) return <div className="page"><ErrorState message={allQuestions.error} /></div>
  if (!data || !question) return null

  async function saveResult(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await saveResultDirect()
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
            questions={navigation.items}
            currentId={question.id}
            onJump={(id) => navigate(`/questions/${id}`)}
          />
          <NavScopePicker value={navScope} currentQuestion={question} onChange={setNavScope} />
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
          {navigation.previous ? (
            <button className="button" onClick={() => navigate(`/questions/${navigation.previous?.id}`)}>
              <ArrowLeft size={14} />
              Prev {questionLabel(navigation.previous)} <kbd>Left</kbd>
            </button>
          ) : null}
          {navigation.next ? (
            <button className="button" onClick={() => navigate(`/questions/${navigation.next?.id}`)}>
              Next {questionLabel(navigation.next)} <kbd>Right</kbd>
              <ArrowRight size={14} />
            </button>
          ) : null}
          <Link className="button" to="/questions">
            Bank <kbd>Q</kbd>
          </Link>
        </div>
        {status ? <div className="basis-full text-right text-[11px] text-ghost-500">{status}</div> : null}
      </header>

      <div className="grid min-h-[calc(100vh-126px)] gap-4 2xl:grid-cols-[minmax(0,4fr)_minmax(280px,1fr)]">
        <main
          className="sacred-well flex min-h-[620px] items-start justify-center overflow-auto p-3"
          onPaste={async (event) => {
            const dataUrl = await clipboardEventToDataUrl(event.nativeEvent)
            if (!dataUrl) return
            event.preventDefault()
            await pasteQuestionScreenshotFromDataUrl(dataUrl)
          }}
        >
          <QuestionAsset data={data} />
        </main>

        <aside className="space-y-3">
          <QuestionNotesPanel
            value={questionNotes}
            onChange={setQuestionNotes}
            onSave={async () => {
              await api.entities.update('questions', question.id, { notes: questionNotes })
              await detail.reload()
              setStatus('notes saved')
            }}
            onPasteMarkedScreenshot={pasteMarkedAttemptScreenshot}
          />
          <div className="linear-card p-4">
            <div className="mb-2 text-sm font-semibold text-ghost-100">AI Bundle</div>
            <div className="text-[12px] text-ghost-500">Copies structured JSON to clipboard for external marking.</div>
            <button className="button-primary mt-3 w-full" onClick={exportAIBundle}>
              <FileOutput size={14} /> Export AI Bundle
            </button>
          </div>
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
                {ERROR_OPTIONS.map((type) => <option key={type} value={type}>{type}</option>)}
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
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ghost-100">{attempt.result}</span>
                    <span className="text-ghost-500">{attempt.duration_seconds ?? 0}s</span>
                    <button
                      className="ml-auto rounded border border-ghost-800 px-2 py-1 text-[11px] text-ghost-300 hover:border-ghost-600"
                      onClick={() => api.attempts.exportAiBundle(attempt.id).then(() => setStatus('AI bundle exported'))}
                    >
                      <FileOutput size={12} className="inline" /> AI
                    </button>
                  </div>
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
                  <div className="mt-2 flex gap-2">
                    {!error.resolved_at ? (
                      <button className="button" onClick={() => api.errors.resolve(error.id).then(detail.reload)}>
                        Resolve
                      </button>
                    ) : (
                      <button className="button" onClick={() => api.errors.reopen(error.id).then(detail.reload)}>
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {!data.errors.length ? <EmptyLine text="No tallies." /> : null}
            </div>
          </details>

          <details className="linear-card p-4">
            <summary className="cursor-pointer list-none text-sm font-semibold text-ghost-100">Drills</summary>
            <div className="mt-4 space-y-2">
              {data.drills.map((drill) => (
                <QuestionDrillCard key={drill.id} drill={drill} onChanged={detail.reload} />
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

function QuestionNotesPanel({
  value,
  onChange,
  onSave,
  onPasteMarkedScreenshot
}: {
  value: string
  onChange: (value: string) => void
  onSave: () => Promise<void>
  onPasteMarkedScreenshot: (dataUrl?: string | null) => Promise<void>
}) {
  const ref = React.useRef<HTMLTextAreaElement | null>(null)
  const [saving, setSaving] = React.useState(false)

  function applyBold() {
    const element = ref.current
    if (!element) return
    const start = element.selectionStart
    const end = element.selectionEnd
    const selected = value.slice(start, end) || 'bold text'
    const next = `${value.slice(0, start)}**${selected}**${value.slice(end)}`
    onChange(next)
    window.requestAnimationFrame(() => {
      element.focus()
      element.setSelectionRange(start + 2, start + 2 + selected.length)
    })
  }

  async function save() {
    setSaving(true)
    try {
      await onSave()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="linear-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="chrome-label">Question Notes</div>
        <div className="flex gap-2">
          <button className="button" type="button" onClick={applyBold}>
            <Bold size={14} />
            Bold
          </button>
          <button className="button-primary" type="button" disabled={saving} onClick={save}>
            <Save size={14} />
            Save
          </button>
        </div>
      </div>
      <textarea
        ref={ref}
        className="textarea min-h-[150px] w-full"
        placeholder="thoughts, traps, marking notes, proof skeletons... use **bold** for emphasis"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onPaste={async (event) => {
          const dataUrl = await clipboardEventToDataUrl(event.nativeEvent)
          if (!dataUrl) return
          event.preventDefault()
          await onPasteMarkedScreenshot(dataUrl)
        }}
      />
      <button className="button mt-2 w-full" type="button" onClick={() => onPasteMarkedScreenshot()}>
        <Upload size={14} />
        Paste marked attempt screenshot
      </button>
    </div>
  )
}

function NavScopePicker({
  value,
  currentQuestion,
  onChange
}: {
  value: NavScope
  currentQuestion: QuestionDetail['question']
  onChange: (value: NavScope) => void
}) {
  return (
    <select className="select min-w-[136px]" value={value} onChange={(event) => onChange(event.target.value as NavScope)}>
      <option value="paper">Paper: {paperRunLabel(currentQuestion)}</option>
      <option value="topic" disabled={!currentQuestion.topic_id}>Topic cycle</option>
      <option value="bank">Whole bank</option>
    </select>
  )
}

function buildNavigation(
  question: QuestionDetail['question'],
  navScope: NavScope,
  allQuestions: PaperTree['questions'],
  paperQuestions: PaperTree['questions']
) {
  const bank = allQuestions.length ? allQuestions : paperQuestions
  const items = navigationItems(question, navScope, bank, paperQuestions)
  const index = items.findIndex((item) => item.id === question.id)
  const wraps = navScope === 'topic'
  const previous = index > 0 ? items[index - 1] : wraps && items.length > 1 ? items[items.length - 1] : null
  const next = index >= 0 && index < items.length - 1 ? items[index + 1] : wraps && items.length > 1 ? items[0] : null
  return { items, previous, next }
}

function navigationItems(
  question: QuestionDetail['question'],
  navScope: NavScope,
  allQuestions: PaperTree['questions'],
  paperQuestions: PaperTree['questions']
) {
  if (navScope === 'topic' && question.topic_id) {
    const topicRows = allQuestions.filter((item) => item.topic_id === question.topic_id)
    return sortQuestions(topicRows.length ? topicRows : paperQuestions)
  }
  if (navScope === 'bank') return sortQuestions(allQuestions)

  const paperRows = allQuestions.filter((item) => samePaperRun(item, question))
  return sortQuestions(paperRows.length ? paperRows : paperQuestions.filter((item) => samePaperRun(item, question)))
}

function samePaperRun(item: QuestionDetail['question'], question: QuestionDetail['question']) {
  if (Number(item.paper_number) !== Number(question.paper_number)) return false
  if (item.subject_id !== question.subject_id) return false
  if (item.source_type !== question.source_type) return false
  const itemCollection = paperRunKey(item)
  const questionCollection = paperRunKey(question)
  if (itemCollection !== 'unsorted' || questionCollection !== 'unsorted') return itemCollection === questionCollection
  return true
}

function paperRunKey(question: QuestionDetail['question']) {
  if (question.year) return `year:${question.year}`
  if (question.collection_name) return `collection:${question.collection_name}`
  const inferred = inferYear(question.paper_id, question.source_ref)
  if (inferred) return `year:${inferred}`
  if (question.paper_id) return `paper:${question.paper_id}`
  return 'unsorted'
}

function paperRunLabel(question: QuestionDetail['question']) {
  return question.year ?? question.collection_name ?? inferYear(question.paper_id, question.source_ref) ?? 'unsorted'
}

function sortQuestions<T extends QuestionDetail['question']>(questions: T[]) {
  return [...questions].sort((a, b) =>
    Number(a.paper_number) - Number(b.paper_number) ||
    String(a.subject_id).localeCompare(String(b.subject_id)) ||
    String(a.source_type).localeCompare(String(b.source_type)) ||
    compareCollection(a, b) ||
    compareQuestionNumber(a.question_number, b.question_number) ||
    compareQuestionPart(a.subquestion, b.subquestion) ||
    String(a.created_at).localeCompare(String(b.created_at)) ||
    String(a.id).localeCompare(String(b.id))
  )
}

const questionCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

function compareCollection(a: QuestionDetail['question'], b: QuestionDetail['question']) {
  const leftYear = a.year ?? inferYear(a.paper_id, a.source_ref)
  const rightYear = b.year ?? inferYear(b.paper_id, b.source_ref)
  if (leftYear && rightYear && leftYear !== rightYear) return leftYear - rightYear
  if (leftYear && !rightYear) return -1
  if (!leftYear && rightYear) return 1
  return questionCollator.compare(a.collection_name ?? a.paper_id ?? '', b.collection_name ?? b.paper_id ?? '')
}

function compareQuestionNumber(a: string, b: string) {
  const left = firstNumber(a)
  const right = firstNumber(b)
  if (left !== null && right !== null && left !== right) return left - right
  if (left !== null && right === null) return -1
  if (left === null && right !== null) return 1
  return questionCollator.compare(normalizeQuestionToken(a), normalizeQuestionToken(b))
}

function compareQuestionPart(a?: string | null, b?: string | null) {
  const left = normalizeQuestionToken(a ?? '')
  const right = normalizeQuestionToken(b ?? '')
  if (!left && right) return -1
  if (left && !right) return 1
  return questionCollator.compare(left, right)
}

function firstNumber(value: string) {
  const match = String(value ?? '').match(/\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

function inferYear(...values: Array<string | undefined | null>) {
  for (const value of values) {
    const match = String(value ?? '').match(/\b(19|20)\d{2}\b/)
    if (match) return Number(match[0])
  }
  return undefined
}

function normalizeQuestionToken(value: string) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/^q/u, '')
    .replace(/^[\s()[\]._-]+|[\s()[\]._-]+$/gu, '')
}

function readNavScope(): NavScope {
  const value = window.localStorage.getItem(NAV_SCOPE_KEY)
  return value === 'topic' || value === 'bank' ? value : 'paper'
}

function QuestionAsset({ data }: { data: QuestionDetail }) {
  const imageMaterials = React.useMemo(
    () => data.materials.filter((material) => material.material_type === 'image').sort(materialOrder),
    [data.materials]
  )
  const pdfMaterial = data.materials.find((material) => material.material_type === 'pdf')
  const [imageUrls, setImageUrls] = React.useState<Array<{ id: string; title: string; dataUrl: string }>>([])
  const [pdfUrl, setPdfUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    let alive = true
    setImageUrls([])
    setPdfUrl(null)
    if (imageMaterials.length) {
      Promise.all(
        imageMaterials.map((material) =>
          api.materials.readDataUrl(material.id)
            .then((payload) => ({ id: material.id, title: material.title, dataUrl: payload.dataUrl }))
        )
      )
        .then((payload) => {
          if (alive) setImageUrls(payload)
        })
        .catch(() => {
          if (alive) setImageUrls([])
        })
      return () => {
        alive = false
      }
    }
    if (!pdfMaterial) return () => { alive = false }
    api.materials.readDataUrl(pdfMaterial.id)
      .then((payload) => {
        if (alive) setPdfUrl(payload.dataUrl)
      })
      .catch(() => {
        if (alive) setPdfUrl(null)
      })
    return () => {
      alive = false
    }
  }, [imageMaterials, pdfMaterial])

  if (imageUrls.length) {
    return (
      <div className="space-y-3">
        {imageUrls.map((asset, index) => (
          <figure key={asset.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-2">
            {imageUrls.length > 1 ? (
              <figcaption className="mb-2 text-[11px] uppercase text-ghost-500">
                Screenshot {index + 1} of {imageUrls.length}
              </figcaption>
            ) : null}
            <img
              src={asset.dataUrl}
              alt={asset.title || 'Question screenshot'}
              className="max-h-[calc(100vh-210px)] w-full object-contain"
            />
          </figure>
        ))}
      </div>
    )
  }

  if (pdfUrl) {
    return (
      <iframe
        title={pdfMaterial?.title ?? 'Question PDF'}
        src={pdfUrl}
        className="h-[calc(100vh-170px)] w-full rounded-md border border-ghost-800 bg-ghost-950"
      />
    )
  }

  return (
    <div className="w-full text-[18px] leading-8 text-[#ededed]">
      <LatexText fallback="No prompt or artifact yet. Paste a screenshot to start.">{data.question.clean_latex}</LatexText>
    </div>
  )
}

function QuestionDrillCard({
  drill,
  onChanged
}: {
  drill: QuestionDetail['drills'][number]
  onChanged: () => Promise<unknown>
}) {
  const [answerOpen, setAnswerOpen] = React.useState(false)
  const [saving, setSaving] = React.useState<string | null>(null)

  async function submit(result: 'pass' | 'shaky' | 'fail') {
    setSaving(result)
    try {
      await api.drills.submitResult(drill.id, result)
      await onChanged()
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] uppercase text-ghost-500">
        <span>{drill.drill_type}</span>
        <span>{drill.last_result ? `last ${drill.last_result}` : drill.next_due_at ? `due ${String(drill.next_due_at).slice(0, 10)}` : 'due now'}</span>
      </div>
      <div className="text-[13px] leading-5 text-ghost-100">
        <LatexText fallback="No drill prompt.">{drill.prompt_latex}</LatexText>
      </div>
      {answerOpen ? (
        <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-900 p-3 text-[13px] leading-5 text-ghost-300">
          <LatexText fallback="No answer stored.">{drill.answer_latex ?? ''}</LatexText>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="button" onClick={() => setAnswerOpen((value) => !value)}>
          {answerOpen ? 'Hide answer' : 'Show answer'}
        </button>
        {(['pass', 'shaky', 'fail'] as const).map((result) => (
          <button
            key={result}
            className={result === 'pass' ? 'button-primary' : 'button'}
            disabled={saving !== null}
            onClick={() => void submit(result)}
          >
            {saving === result ? 'saving' : result}
          </button>
        ))}
      </div>
    </div>
  )
}

function materialOrder(a: QuestionDetail['materials'][number], b: QuestionDetail['materials'][number]) {
  const aOrder = a.sort_order ?? Number.MAX_SAFE_INTEGER
  const bOrder = b.sort_order ?? Number.MAX_SAFE_INTEGER
  return (
    aOrder - bOrder ||
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) ||
    a.title.localeCompare(b.title)
  )
}

function EmptyLine({ text }: { text: string }) {
  return <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">{text}</div>
}

function questionLabel(question: QuestionDetail['question']) {
  return `Q${question.question_number}${question.subquestion ?? ''}`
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

function activeAttemptKey(questionId: string) {
  return `schols.activeAttempt.${questionId}`
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
