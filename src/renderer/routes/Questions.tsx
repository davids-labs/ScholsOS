import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Camera, Edit3, Filter, FolderOpen, Play, Plus, Trash2 } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { clipboardFileToDataUrl, readClipboardImageDataUrl } from '../clipboardImage'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { PaperTree } from '@shared/types'

type QuestionRow = PaperTree['questions'][number]

export default function Questions() {
  const [searchParams] = useSearchParams()
  const [paper, setPaper] = React.useState('')
  const [subject, setSubject] = React.useState('')
  const [topic, setTopic] = React.useState(() => searchParams.get('topic') ?? '')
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
  const groupedQuestions = groupQuestionFolders(questions)

  return (
    <section className="page">
      <PageHeader eyebrow="Question Bank" title="Exam folders">
        <BulkPaperCreator topics={topics.data ?? []} onChanged={tree.reload} />
        <NewQuestionButton topics={topics.data ?? []} onChanged={tree.reload} defaults={{ paper, subject, topic }} />
      </PageHeader>

      <div className="mb-4 rounded-md border border-ghost-800 bg-ghost-900 p-3">
        <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase text-ghost-500">
          <Filter size={14} />
          Filters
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
          <button className="button" onClick={() => { setPaper(''); setSubject(''); setTopic(''); setType('') }}>Clear <kbd>Esc</kbd></button>
        </div>
      </div>

      <div className="space-y-6">
        {groupedQuestions.map(([folder, items]) => (
          <section key={folder}>
            <div className="mb-3 flex items-center gap-2 border-b border-ghost-800 pb-2">
              <FolderOpen size={15} className="text-ghost-500" />
              <div className="chrome-label">{folder}</div>
              <div className="ml-auto font-mono text-[11px] text-ghost-500">{items.length} questions</div>
            </div>
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {items.map((question) => <QuestionCard key={question.id} question={question} onChanged={tree.reload} />)}
            </div>
          </section>
        ))}
        {!questions.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Create a paper folder, paste screenshots, then work the exam from Q1 onward.
          </div>
        ) : null}
      </div>
    </section>
  )
}

function QuestionCard({
  question,
  onChanged
}: {
  question: QuestionRow
  onChanged: () => Promise<unknown>
}) {
  const [editing, setEditing] = React.useState(false)
  const [prompt, setPrompt] = React.useState(question.clean_latex)
  const [topicId, setTopicId] = React.useState(question.topic_id ?? '')
  const [status, setStatus] = React.useState('')
  const image = useAsyncData(
    () => question.image_material_id ? api.materials.readDataUrl(question.image_material_id) : Promise.resolve(null),
    [question.image_material_id]
  )

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await api.entities.update('questions', question.id, { clean_latex: prompt, topic_id: topicId || null })
    setEditing(false)
    await onChanged()
  }

  return (
    <article className="linear-card p-4">
      <Link to={`/questions/${question.id}`} className="block">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[13px] font-semibold text-ghost-100">
              {question.year ?? question.collection_name ?? question.source_type}-P{question.paper_number}-Q{question.question_number}{question.subquestion ?? ''}
            </div>
            <div className="mt-1 text-[11px] uppercase text-ghost-500">{question.subject_id} / {question.topic_id ?? 'untagged'}</div>
          </div>
          <div className="rounded border border-ghost-800 bg-ghost-950 px-2 py-1 font-mono text-[11px] text-ghost-500">
            {question.last_result ?? 'new'}
          </div>
        </div>
        {image.data?.dataUrl ? (
          <div className="mt-4 aspect-[4/3] overflow-hidden rounded-md border border-ghost-800 bg-ghost-950">
            <img src={image.data.dataUrl} alt={question.image_material_title ?? 'Question screenshot'} className="h-full w-full object-contain" />
          </div>
        ) : (
          <div className="mt-4 line-clamp-4 min-h-[96px] rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px] leading-5 text-ghost-300">
            <LatexText fallback="No screenshot or prompt yet. Paste one.">{question.clean_latex}</LatexText>
          </div>
        )}
      </Link>
      <PasteDropZone
        onPasteImage={async (dataUrl) => {
          setStatus('saving screenshot')
          await api.materials.attachClipboardImage(dataUrl, 'question', question.id)
          setStatus('saved')
          await onChanged()
        }}
      />
      <div className="mt-4 flex items-center gap-2 border-t border-ghost-800 pt-3">
        <span className="mr-auto text-[11px] text-ghost-500">
          {question.attempt_count ?? 0} attempts / {question.error_count ?? 0} errors / {question.material_count ?? 0} files
        </span>
        <button
          className="button"
          onClick={async () => {
            setStatus('reading clipboard')
            const dataUrl = await readClipboardImageDataUrl().catch(() => null)
            await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', question.id)
            setStatus('saved')
            await onChanged()
          }}
        >
          <Camera size={13} />
          Paste <kbd>P</kbd>
        </button>
        <button
          className="button-primary"
          onClick={async () => {
            await api.activeWork.startQuestion({ question_id: question.id })
            window.dispatchEvent(new Event('schols-active-work-changed'))
          }}
        >
          <Play size={13} />
          Start <kbd>S</kbd>
        </button>
      </div>
      {status ? <div className="mt-2 text-[11px] text-ghost-500">{status}</div> : null}
      <details className="mt-2">
        <summary className="cursor-pointer list-none text-[11px] uppercase text-ghost-500">More</summary>
        <div className="mt-2 grid gap-2 border-t border-ghost-800 pt-2 sm:grid-cols-3">
          <button
            className="button"
            onClick={async () => {
              await api.errors.tally({
                question_id: question.id,
                topic_id: question.topic_id,
                error_type: 'memory',
                comment: 'Quick log from gallery',
                reattempt_due_at: tomorrow()
              })
            }}
          >
            <AlertTriangle size={13} />
            Log <kbd>L</kbd>
          </button>
          <button className="button" onClick={() => setEditing((value) => !value)}>
            <Edit3 size={13} />
            Edit
          </button>
          <button
            className="button-danger"
            onClick={async () => {
              await api.entities.archive('questions', question.id)
              await onChanged()
            }}
          >
            <Trash2 size={13} />
            Delete
          </button>
        </div>
      </details>
      {editing ? (
        <form className="mt-3 space-y-2 border-t border-ghost-800 pt-3" onSubmit={saveEdit}>
          <input className="input w-full" value={topicId} onChange={(event) => setTopicId(event.target.value)} placeholder="topic id" />
          <textarea className="textarea min-h-[90px] w-full" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
          <button className="button-primary w-full" type="submit">Save <kbd>Enter</kbd></button>
        </form>
      ) : null}
    </article>
  )
}

function PasteDropZone({ onPasteImage }: { onPasteImage: (dataUrl: string) => Promise<void> }) {
  const [active, setActive] = React.useState(false)
  return (
    <div
      className={active ? 'mt-3 rounded-md border border-linear-blue bg-linear-blue/10 p-2 text-center text-[11px] text-ghost-300' : 'mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-2 text-center text-[11px] text-ghost-500'}
      tabIndex={0}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onPaste={async (event) => {
        const dataUrl = await clipboardFileToDataUrl(event)
        if (!dataUrl) return
        event.preventDefault()
        await onPasteImage(dataUrl)
      }}
    >
      click here then Ctrl+V to paste screenshot
    </div>
  )
}

function NewQuestionButton({
  topics,
  defaults,
  onChanged
}: {
  topics: Array<{ id: string; topic_name: string; paper_number?: number; subject_id?: string }>
  defaults: { paper: string; subject: string; topic: string }
  onChanged: () => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)
  const [pasteScreenshot, setPasteScreenshot] = React.useState(true)
  const [pendingImage, setPendingImage] = React.useState<string | null>(null)
  const [pasteStatus, setPasteStatus] = React.useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const paperNumber = Number(form.get('paper_number') || defaults.paper || 1)
    const subjectId = String(form.get('subject_id') || defaults.subject || guessSubjectId(paperNumber))
    const year = String(form.get('year') || '')
    const created = await api.entities.create<{ id: string }>('questions', {
      paper_number: paperNumber,
      subject_id: subjectId,
      year: year ? Number(year) : undefined,
      source_type: String(form.get('source_type') || 'exam'),
      paper_id: String(form.get('paper_id') || `PAPER-${year || 'NOYEAR'}-${paperNumber}`),
      question_number: String(form.get('question_number') || '1'),
      subquestion: String(form.get('subquestion') || '') || undefined,
      topic_id: String(form.get('topic_id') || defaults.topic || '') || undefined,
      question_type: String(form.get('question_type') || 'paper-question'),
      clean_latex: String(form.get('clean_latex') || '')
    })
    if (pasteScreenshot) {
      const dataUrl = pendingImage ?? await readClipboardImageDataUrl().catch(() => null)
      await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', created.id)
    }
    setPendingImage(null)
    setPasteStatus('')
    setOpen(false)
    await onChanged()
  }

  return (
    <>
      <button className="button-primary" onClick={() => setOpen(true)}>
        <Plus size={14} />
        New Question <kbd>N</kbd>
      </button>
      {open ? (
        <div className="fixed inset-0 z-40 bg-black/70 px-4 pt-[7vh]" onMouseDown={() => setOpen(false)}>
          <form className="mx-auto w-full max-w-3xl rounded-md border border-ghost-800 bg-ghost-950 p-4" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
            <div className="chrome-label mb-4">New Question</div>
            <div className="grid gap-2 md:grid-cols-4">
              <input className="input" name="paper_number" placeholder="paper" defaultValue={defaults.paper || '1'} />
              <input className="input" name="subject_id" placeholder="subject" defaultValue={defaults.subject || ''} />
              <input className="input" name="year" placeholder="year" />
              <select className="select" name="source_type" defaultValue="exam">
                <option value="exam">exam</option>
                <option value="mock">mock</option>
                <option value="diagnostic">diagnostic</option>
                <option value="tutorial">tutorial</option>
              </select>
              <input className="input" name="question_number" placeholder="Q" />
              <input className="input" name="subquestion" placeholder="part" />
              <input className="input md:col-span-2" name="paper_id" placeholder="paper id inferred if blank" />
              <select className="select md:col-span-2" name="topic_id" defaultValue={defaults.topic}>
                <option value="">untagged</option>
                {topics.map((item) => <option key={item.id} value={item.id}>{item.topic_name}</option>)}
              </select>
              <input className="input md:col-span-2" name="question_type" placeholder="question type" defaultValue="paper-question" />
            </div>
            <textarea className="textarea mt-3 min-h-[130px] w-full" name="clean_latex" placeholder="optional searchable prompt text; screenshot can carry the real question" />
            <div
              className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-4 text-center text-[12px] text-ghost-500"
              tabIndex={0}
              onPaste={async (event) => {
                const dataUrl = await clipboardFileToDataUrl(event)
                if (!dataUrl) return
                event.preventDefault()
                setPendingImage(dataUrl)
                setPasteScreenshot(true)
                setPasteStatus('screenshot staged')
              }}
            >
              {pendingImage ? <img src={pendingImage} alt="Staged screenshot" className="mx-auto max-h-64 rounded border border-ghost-800 object-contain" /> : 'click here then Ctrl+V to stage the prompt screenshot'}
            </div>
            {pasteStatus ? <div className="mt-2 text-[12px] text-ghost-500">{pasteStatus}</div> : null}
            <label className="mt-3 flex items-center gap-2 text-[12px] text-ghost-400">
              <input type="checkbox" checked={pasteScreenshot} onChange={(event) => setPasteScreenshot(event.target.checked)} />
              paste screenshot from clipboard after create
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="button" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="button-primary">Create <kbd>Enter</kbd></button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}

function BulkPaperCreator({
  topics,
  onChanged
}: {
  topics: Array<{ id: string; topic_name: string }>
  onChanged: () => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const paperNumber = Number(form.get('paper_number') || 1)
    const year = Number(form.get('year') || new Date().getFullYear())
    const sourceType = String(form.get('source_type') || 'exam')
    const subjectId = String(form.get('subject_id') || guessSubjectId(paperNumber))
    const parts = String(form.get('parts') || 'a,b,c')
      .split(/[,\s]+/)
      .map((part) => part.trim())
      .filter(Boolean)
    const count = Number(form.get('count') || 8)
    const topicId = String(form.get('topic_id') || '')
    const paperId = `PAPER-${year}-${paperNumber}-${sourceType}`

    for (let questionNumber = 1; questionNumber <= count; questionNumber += 1) {
      for (const part of parts.length ? parts : ['']) {
        await api.entities.create('questions', {
          paper_id: paperId,
          paper_number: paperNumber,
          subject_id: subjectId,
          year,
          source_type: sourceType,
          question_number: String(questionNumber),
          subquestion: part || undefined,
          topic_id: topicId || undefined,
          question_type: 'paper-question',
          clean_latex: ''
        })
      }
    }
    setOpen(false)
    await onChanged()
  }

  return (
    <>
      <button className="button" onClick={() => setOpen(true)}>
        Bulk Paper <kbd>B</kbd>
      </button>
      {open ? (
        <div className="fixed inset-0 z-40 bg-black/70 px-4 pt-[10vh]" onMouseDown={() => setOpen(false)}>
          <form className="mx-auto w-full max-w-2xl rounded-md border border-ghost-800 bg-ghost-950 p-4" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
            <div className="chrome-label mb-4">Bulk Paper Creator</div>
            <div className="grid gap-2 md:grid-cols-3">
              <input className="input" name="paper_number" placeholder="paper" defaultValue="2" />
              <input className="input" name="subject_id" placeholder="subject id" />
              <input className="input" name="year" placeholder="year" defaultValue={new Date().getFullYear()} />
              <select className="select" name="source_type" defaultValue="exam">
                <option value="exam">exam</option>
                <option value="mock">mock</option>
                <option value="diagnostic">diagnostic</option>
              </select>
              <input className="input" name="count" placeholder="questions" defaultValue="8" />
              <input className="input" name="parts" placeholder="parts" defaultValue="a,b,c" />
              <select className="select md:col-span-3" name="topic_id" defaultValue="">
                <option value="">untagged</option>
                {topics.map((item) => <option key={item.id} value={item.id}>{item.topic_name}</option>)}
              </select>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="button" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="button-primary">Generate Rows <kbd>Enter</kbd></button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort()
}

function groupQuestionFolders(questions: QuestionRow[]) {
  const map = new Map<string, typeof questions>()
  for (const question of questions) {
    const folder = `PAPER ${question.paper_number} / ${question.source_type.toUpperCase()} / ${question.year ?? question.collection_name ?? 'UNSORTED'}`
    map.set(folder, [...(map.get(folder) ?? []), question])
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
}

function guessSubjectId(paperNumber: number) {
  if (paperNumber === 1) return 'XSCH3101'
  if (paperNumber === 2) return 'XSCH3102'
  if (paperNumber === 3) return 'XSCH3103'
  return `PAPER_${paperNumber}`
}

function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toISOString().slice(0, 10)
}
