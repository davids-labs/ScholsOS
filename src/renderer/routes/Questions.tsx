import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Brain,
  Camera,
  CheckCircle2,
  ClipboardCopy,
  FileImage,
  Filter,
  Play,
  ShieldAlert,
  Timer
} from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, QuickCreate, StatusBadge } from '../components'
import { LatexText } from '../LatexText'
import { Attempt, ErrorRecord, Material, Question } from '@shared/types'

const QUESTION_STATUSES = ['Triage', 'Backlog', 'Ready', 'Active', 'Attempted', 'Marked', 'Reattempt Due', 'Kill Ready', 'Mastered']
const PRIORITIES = ['P0', 'P1', 'P2', 'P3', 'P4']

export default function Questions() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [selected, setSelected] = React.useState<Question | null>(null)
  const [search, setSearch] = React.useState('')
  const [paperFilter, setPaperFilter] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('')
  const [priorityFilter, setPriorityFilter] = React.useState('')
  const [topicFilter, setTopicFilter] = React.useState('')
  const [dueOnly, setDueOnly] = React.useState(false)
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<Question>('questions'), [])
  const attempts = useAsyncData(
    () => (selected ? api.entities.list<Attempt>('attempts', { question_id: selected.id }) : Promise.resolve([])),
    [selected?.id]
  )
  const errors = useAsyncData(
    () => (selected ? api.entities.list<ErrorRecord>('errors', { question_id: selected.id }) : Promise.resolve([])),
    [selected?.id]
  )
  const attachments = useAsyncData(
    () =>
      selected
        ? api.entities.list<Material>('resource_attachments', {
            linked_entity_type: 'question',
            linked_entity_id: selected.id
          })
        : Promise.resolve([]),
    [selected?.id]
  )
  const latestAttempt = attempts.data?.[0]

  React.useEffect(() => {
    const topic = searchParams.get('topic')
    if (topic) setTopicFilter(topic)
  }, [searchParams])
  const filtered = React.useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return (data ?? []).filter((question) => {
      const haystack = [
        question.title,
        question.year,
        question.paper_number,
        question.question_number,
        question.subquestion,
        question.clean_text,
        question.raw_text,
        question.topic_family,
        ...asList(question.topic_tags),
        ...asList(question.technique_tags)
      ]
        .join(' ')
        .toLowerCase()
      if (search.trim() && !haystack.includes(search.trim().toLowerCase())) return false
      if (paperFilter && String(question.paper_number) !== paperFilter) return false
      if (statusFilter && question.status !== statusFilter) return false
      if (priorityFilter && question.priority !== priorityFilter) return false
      if (topicFilter.trim()) {
        const topicNeedle = topicFilter.trim().toLowerCase()
        const topicHaystack = [question.primary_topic_id, question.topic_family, ...asList(question.topic_tags)]
          .join(' ')
          .toLowerCase()
        if (!topicHaystack.includes(topicNeedle)) return false
      }
      if (dueOnly && !(question.status === 'Reattempt Due' || (question.retest_due_at && question.retest_due_at <= today))) return false
      return true
    })
  }, [data, dueOnly, paperFilter, priorityFilter, search, statusFilter, topicFilter])

  const paperOptions = React.useMemo(
    () => Array.from(new Set((data ?? []).map((question) => question.paper_number).filter(Boolean))).sort(),
    [data]
  )

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Vault / Questions" title="Question bank">
        <QuickCreate
          title="New Question"
          fields={[
            { name: 'year', label: 'Year', type: 'number' },
            { name: 'paper_number', label: 'Paper', type: 'number' },
            { name: 'question_number', label: 'Question number' },
            { name: 'subquestion', label: 'Sub-question' },
            { name: 'primary_topic_id', label: 'Primary topic id' },
            { name: 'clean_text', label: 'Question text', type: 'textarea' },
            { name: 'topic_tags', label: 'Topic tags (semicolon separated)' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('questions', values)
            await reload()
          }}
        />
      </PageHeader>

      <div className="mb-4 rounded-lg border border-ghost-800 bg-ghost-900 p-3">
        <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-ghost-400">
          <Filter size={14} />
          Filter questions before you think
        </div>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1.3fr_0.7fr_0.8fr_0.7fr_1fr_auto]">
          <input className="input w-full" placeholder="Search text, tags, years, techniques..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="select w-full" value={paperFilter} onChange={(event) => setPaperFilter(event.target.value)}>
            <option value="">All papers</option>
            {paperOptions.map((paper) => (
              <option key={paper} value={paper}>Paper {paper}</option>
            ))}
          </select>
          <select className="select w-full" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            {QUESTION_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <select className="select w-full" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            <option value="">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
          <input className="input w-full" placeholder="Topic id, family, or tag" value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} />
          <label className="flex h-8 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 text-[12px] text-ghost-300">
            <input type="checkbox" checked={dueOnly} onChange={(event) => setDueOnly(event.target.checked)} />
            Due only
          </label>
        </div>
        <div className="mt-2 text-[12px] text-ghost-500">
          Showing {filtered.length} of {data?.length ?? 0}. Topic filters search `primary_topic_id`, `topic_family`, and topic tags.
        </div>
      </div>

      <div className="grid min-h-[640px] gap-4 xl:grid-cols-[minmax(0,1fr)_460px]">
        <div className="panel overflow-hidden">
          <table className="dense-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Paper</th>
                <th>Topic</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((question) => (
                <tr
                  key={question.id}
                  className={selected?.id === question.id ? 'bg-ghost-850' : ''}
                  onClick={() => setSelected(question)}
                >
                  <td className="font-mono text-[12px] text-ghost-300">{question.title}</td>
                  <td>P{question.paper_number} {question.year}</td>
                  <td>{question.primary_topic_id || asList(question.topic_tags).join(', ') || question.topic_family || 'Untagged'}</td>
                  <td><StatusBadge status={question.status} /></td>
                  <td><PriorityBadge priority={question.priority} /></td>
                  <td>{question.retest_due_at ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length ? <div className="p-8 text-center text-sm text-ghost-500">No matching questions. Clear filters or import a tagged CSV.</div> : null}
        </div>

        <aside className="panel overflow-hidden">
          {selected ? (
            <div>
              <div className="border-b border-ghost-800 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="eyebrow">Question detail</div>
                    <h2 className="mt-1 text-lg font-semibold text-ghost-100">{selected.title}</h2>
                    <div className="mt-1 text-[12px] text-ghost-500">P{selected.paper_number} / {selected.year ?? 'unknown'} / {selected.primary_topic_id ?? selected.topic_family ?? 'topic needed'}</div>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="button-primary"
                    onClick={async () => {
                      const sessionBundle = await api.sessions.start({
                        title: `Attempt ${selected.title}`,
                        session_type: 'Timed Attempt',
                        planned_duration_minutes: selected.estimated_minutes ?? 25,
                        question_id: selected.id,
                        focus_strictness: 'strict'
                      }) as { session?: { id: string } }
                      await api.attempts.start({ question_id: selected.id, mode: 'kill_zone', session_id: sessionBundle.session?.id })
                      await reload()
                      await attempts.reload()
                      navigate('/sessions')
                    }}
                  >
                    <Timer size={14} />
                    Start Attempt
                  </button>
                  <button
                    className="button"
                    onClick={async () => {
                      if (!latestAttempt) return
                      const bundle = await api.attempts.exportAiBundle(latestAttempt.id)
                      await navigator.clipboard.writeText(bundle.bundle)
                    }}
                  >
                    <ClipboardCopy size={14} />
                    Copy AI Bundle
                  </button>
                  <button
                    className="button"
                    onClick={async () => {
                      await pasteClipboardImageForQuestion(selected.id)
                      await attachments.reload()
                    }}
                  >
                    <Camera size={14} />
                    Paste Screenshot
                  </button>
                </div>
              </div>
              <div className="space-y-4 p-4">
                <Detail label="Paper" value={`Paper ${selected.paper_number}, ${selected.year ?? 'unknown'}`} />
                <Detail label="Exact topic" value={selected.primary_topic_id ?? 'Not linked yet'} />
                <Detail label="Tags" value={asList(selected.topic_tags).join(', ') || 'Needs triage'} />
                <Detail label="Techniques" value={asList(selected.technique_tags).join(', ') || 'None'} />
                <div>
                  <div className="eyebrow">Schols twist</div>
                  <div className="mt-1 text-sm text-ghost-300">
                    <LatexText fallback="Not captured yet">{selected.schols_twist}</LatexText>
                  </div>
                </div>
                <div>
                  <div className="eyebrow mb-2">Prompt</div>
                  <div className="max-h-56 overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm leading-6 text-ghost-300">
                    <LatexText fallback="No text yet. Attach screenshot or import OCR text.">
                      {selected.clean_text || selected.raw_text || selected.prompt_text}
                    </LatexText>
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
                    <FileImage size={15} />
                    Evidence and diagrams
                  </div>
                  <div className="grid gap-2">
                    {attachments.data?.map((attachment) => (
                      <AttachmentPreview key={attachment.id} attachment={attachment} />
                    ))}
                    {!attachments.data?.length ? (
                      <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">
                        No screenshots or files linked yet. Use Paste Screenshot after Win+Shift+S, or import a file from Materials.
                      </div>
                    ) : null}
                  </div>
                </div>
                <AttemptPanel
                  attempts={attempts.data ?? []}
                  latestAttempt={latestAttempt}
                  selected={selected}
                  reloadAttempts={attempts.reload}
                  reloadQuestions={reload}
                />
                <ErrorPanel
                  errors={errors.data ?? []}
                  selected={selected}
                  latestAttempt={latestAttempt}
                  reloadErrors={errors.reload}
                  reloadQuestions={reload}
                />
              </div>
            </div>
          ) : (
            <div className="grid min-h-[640px] place-items-center p-8 text-center text-sm text-ghost-500">
              Select a row to open the Linear-style detail pane with LaTeX, screenshots, attempts, errors, and timer actions.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

function AttachmentPreview({ attachment }: { attachment: Material }) {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const isImage = String(attachment.mime_type ?? '').startsWith('image/')

  React.useEffect(() => {
    let alive = true
    setDataUrl(null)
    setError(null)
    if (!isImage) return () => { alive = false }
    api.materials
      .readAttachmentDataUrl(attachment.id)
      .then((data) => {
        if (alive) setDataUrl(data.dataUrl)
      })
      .catch((err) => {
        if (alive) setError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      alive = false
    }
  }, [attachment.id, isImage])

  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="flex items-center justify-between gap-3 text-[12px]">
        <span className="font-medium text-ghost-200">{attachment.original_filename ?? attachment.title ?? 'Attachment'}</span>
        <span className="text-ghost-500">{attachment.mime_type ?? 'file'}</span>
      </div>
      {dataUrl ? <img src={dataUrl} alt={attachment.original_filename ?? 'Question attachment'} className="mt-3 max-h-64 w-full rounded-md border border-ghost-800 object-contain" /> : null}
      {isImage && !dataUrl && !error ? <div className="mt-2 text-[12px] text-ghost-500">Loading image preview...</div> : null}
      {error ? <div className="mt-2 text-[12px] text-red-200">{error}</div> : null}
    </div>
  )
}

function AttemptPanel({
  attempts,
  latestAttempt,
  selected,
  reloadAttempts,
  reloadQuestions
}: {
  attempts: Attempt[]
  latestAttempt?: Attempt
  selected: Question
  reloadAttempts: () => Promise<unknown>
  reloadQuestions: () => Promise<unknown>
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
        <Play size={15} />
        Attempts
      </div>
      {latestAttempt ? (
        <form
          className="mb-3 rounded-md border border-ghost-800 bg-ghost-950 p-3"
          onSubmit={async (event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            await api.attempts.mark(latestAttempt.id, {
              score_raw: Number(form.get('score_raw') || 0),
              marks_available: Number(form.get('marks_available') || selected.marks_available || 0),
              first_wrong_line: String(form.get('first_wrong_line') ?? ''),
              notes: String(form.get('notes') ?? ''),
              used_notes: form.get('used_notes') === 'on',
              peeked_solution: form.get('peeked_solution') === 'on',
              manual_time_adjusted: form.get('manual_time_adjusted') === 'on'
            })
            await reloadAttempts()
            await reloadQuestions()
          }}
        >
          <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ghost-100">
            <CheckCircle2 size={14} />
            Mark latest attempt
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className="input w-full" name="score_raw" placeholder="Score raw" type="number" step="0.5" />
            <input className="input w-full" name="marks_available" placeholder="Marks available" type="number" step="0.5" defaultValue={selected.marks_available ?? ''} />
          </div>
          <textarea className="textarea mt-2 min-h-[72px] w-full" name="first_wrong_line" placeholder="First wrong line / first failing step" />
          <textarea className="textarea mt-2 min-h-[72px] w-full" name="notes" placeholder="Marker notes, model-answer deltas, or next action" />
          <div className="mt-2 flex flex-wrap gap-3 text-[12px] text-ghost-400">
            <label className="flex items-center gap-1"><input name="used_notes" type="checkbox" /> Used notes</label>
            <label className="flex items-center gap-1"><input name="peeked_solution" type="checkbox" /> Peeked solution</label>
            <label className="flex items-center gap-1"><input name="manual_time_adjusted" type="checkbox" /> Manual time</label>
          </div>
          <button className="button-primary mt-3" type="submit">Save mark</button>
        </form>
      ) : null}
      <div className="space-y-2">
        {attempts.map((attempt) => (
          <div key={attempt.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px]">
            {attempt.status} - {attempt.score_percent ?? 'unmarked'}% - {attempt.duration_seconds ?? 0}s
          </div>
        ))}
      </div>
    </div>
  )
}

function ErrorPanel({
  errors,
  selected,
  latestAttempt,
  reloadErrors,
  reloadQuestions
}: {
  errors: ErrorRecord[]
  selected: Question
  latestAttempt?: Attempt
  reloadErrors: () => Promise<unknown>
  reloadQuestions: () => Promise<unknown>
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
        <Brain size={15} />
        Errors
      </div>
      <form
        className="mb-3 rounded-md border border-ghost-800 bg-ghost-950 p-3"
        onSubmit={async (event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          await api.entities.create('errors', {
            question_id: selected.id,
            topic_node_id: selected.primary_topic_id ?? null,
            attempt_id: latestAttempt?.id ?? null,
            error_type: String(form.get('error_type') ?? 'execution'),
            severity: String(form.get('severity') ?? 'major'),
            root_cause: String(form.get('root_cause') ?? ''),
            fix_action: String(form.get('fix_action') ?? '')
          })
          event.currentTarget.reset()
          await reloadErrors()
          await reloadQuestions()
        }}
      >
        <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ghost-100">
          <ShieldAlert size={14} />
          Log repair evidence
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <select className="select w-full" name="error_type" defaultValue="execution">
            {['knowledge', 'recognition', 'execution', 'structure', 'time', 'rigour', 'setup_failure', 'algebra_slip', 'units_dimensions', 'derivation_gap'].map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select className="select w-full" name="severity" defaultValue="major">
            {['award_killer', 'major', 'minor', 'speed_risk', 'cosmetic'].map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </select>
        </div>
        <textarea className="textarea mt-2 min-h-[72px] w-full" name="root_cause" placeholder="Root cause, not symptom" required />
        <textarea className="textarea mt-2 min-h-[72px] w-full" name="fix_action" placeholder="Fix action and closure condition" required />
        <button className="button-primary mt-3" type="submit">Log error and schedule retest</button>
      </form>
      <div className="space-y-2">
        {errors.map((error) => (
          <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px]">
            <span className="text-ghost-500">{error.error_type}: </span>
            <LatexText>{error.root_cause}</LatexText>
          </div>
        ))}
      </div>
    </div>
  )
}

async function pasteClipboardImageForQuestion(questionId: string) {
  if (!navigator.clipboard || !('read' in navigator.clipboard)) {
    window.alert('Clipboard image read is unavailable in this environment. Use Materials / Import Files instead.')
    return
  }
  const items = await navigator.clipboard.read()
  for (const item of items) {
    const imageType = item.types.find((type) => type.startsWith('image/'))
    if (!imageType) continue
    const blob = await item.getType(imageType)
    const dataUrl = await blobToDataUrl(blob)
    await api.materials.attachClipboardImage(dataUrl, 'question', questionId)
    return
  }
  window.alert('No image found on the clipboard. Use Win+Shift+S, copy, then press Paste Screenshot.')
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow">{label}</div>
      <div className="mt-1 text-sm text-ghost-300">{value}</div>
    </div>
  )
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return value.split(/[;|,]/).map((item) => item.trim()).filter(Boolean)
  return []
}
