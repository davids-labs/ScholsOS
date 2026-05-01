import React from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowDown, ArrowUp, Camera, ChevronDown, Edit3, Filter, Images, Play, Plus, Search, Trash2, Upload, X } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { clipboardFileToDataUrl, readClipboardImageDataUrl } from '../clipboardImage'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { PaperTree, QuestionDetail, VaultMaterial, VaultTopic } from '@shared/types'

type QuestionRow = PaperTree['questions'][number]

export default function Questions() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = React.useState('')
  const [showFilters, setShowFilters] = React.useState(false)
  const [paper, setPaper] = React.useState('')
  const [subject, setSubject] = React.useState('')
  const [topic, setTopic] = React.useState(() => searchParams.get('topic') ?? '')
  const [type, setType] = React.useState('')
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [bulkTag, setBulkTag] = React.useState('')
  const [bulkTopic, setBulkTopic] = React.useState('')
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const tree = useAsyncData(() => api.vault.paperTree({}), [])
  const topics = useAsyncData(() => api.vault.topics(), [])

  const topicMap = React.useMemo(() => {
    return new Map((topics.data as VaultTopic[] | null)?.map((item) => [item.id, item]) ?? [])
  }, [topics.data])

  const questions = React.useMemo(() => {
    return ((tree.data as PaperTree | null)?.questions ?? []).filter((question) => {
      if (paper && String(question.paper_number) !== paper) return false
      if (subject && question.subject_id !== subject) return false
      if (topic && question.topic_id !== topic) return false
      if (type && question.question_type !== type) return false
      if (query && !matchesQuery(question, topicMap, query)) return false
      return true
    })
  }, [paper, query, subject, topic, topicMap, tree.data, type])

  if (tree.loading || topics.loading) return <LoadingState />
  if (tree.error) return <div className="page"><ErrorState message={tree.error} /></div>

  const paperOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => String(question.paper_number)))
  const subjectOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => question.subject_id))
  const typeOptions = unique(((tree.data as PaperTree | null)?.questions ?? []).map((question) => question.question_type ?? '').filter(Boolean))
  const paperLabels = new Map(((tree.data as PaperTree | null)?.papers ?? []).map((item) => [item.paper_number, item.paper_name]))
  const groupedQuestions = groupQuestionFolders(questions, paperLabels)
  const activeChips = [
    paper ? { label: `Paper ${paper}`, onRemove: () => setPaper('') } : null,
    subject ? { label: subject, onRemove: () => setSubject('') } : null,
    topic ? { label: topicMap.get(topic)?.topic_name ?? 'Topic', onRemove: () => setTopic('') } : null,
    type ? { label: type, onRemove: () => setType('') } : null,
    query ? { label: `Search: ${query}`, onRemove: () => setQuery('') } : null
  ].filter(Boolean) as Array<{ label: string; onRemove: () => void }>
  const focusedQuestion = focusedId ? questions.find((item) => item.id === focusedId) ?? null : null

  async function archiveSelected() {
    const ids = Array.from(selectedIds)
    await Promise.all(ids.map((id) => api.entities.archive('questions', id)))
    setSelectedIds(new Set())
    await tree.reload()
  }

  async function applyBulkTopic() {
    if (!bulkTopic) return
    const ids = Array.from(selectedIds)
    await Promise.all(ids.map((id) => api.entities.update('questions', id, { topic_id: bulkTopic })))
    setSelectedIds(new Set())
    setBulkTopic('')
    await tree.reload()
  }

  async function applyBulkTag() {
    const tag = bulkTag.trim()
    if (!tag) return
    const ids = Array.from(selectedIds)
    await Promise.all(ids.map((id) => api.entities.update('questions', id, { tags: [tag] })))
    setSelectedIds(new Set())
    setBulkTag('')
    await tree.reload()
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Question Bank" title="Exam folders">
        <BulkPaperCreator topics={topics.data ?? []} onChanged={tree.reload} />
        <NewQuestionButton topics={topics.data ?? []} onChanged={tree.reload} defaults={{ paper, subject, topic }} />
      </PageHeader>

      <div className="mb-4 rounded-md border border-ghost-800 bg-ghost-900 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2">
            <Search size={14} className="text-ghost-500" />
            <input
              className="w-full bg-transparent text-[13px] text-ghost-200 outline-none"
              placeholder="Search: paper 2013 Q2a calc integrals"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <button className="button" onClick={() => setShowFilters((value) => !value)}>
            <Filter size={14} />
            Filters
          </button>
          <button
            className="button"
            onClick={() => {
              setPaper('')
              setSubject('')
              setTopic('')
              setType('')
              setQuery('')
            }}
          >
            Clear <kbd>Esc</kbd>
          </button>
        </div>
        {activeChips.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                className="flex items-center gap-2 rounded-full border border-ghost-800 bg-ghost-950 px-3 py-1 text-[11px] text-ghost-300"
                onClick={chip.onRemove}
              >
                {chip.label}
                <X size={12} />
              </button>
            ))}
          </div>
        ) : null}
        {showFilters ? (
          <div className="mt-3 grid gap-2 md:grid-cols-4">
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
          </div>
        ) : null}
      </div>

      {selectedIds.size ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-300">
          <span className="font-semibold text-ghost-100">{selectedIds.size} selected</span>
          <select className="select" value={bulkTopic} onChange={(event) => setBulkTopic(event.target.value)}>
            <option value="">Move to topic</option>
            {(topics.data as VaultTopic[] | null)?.map((item) => <option key={item.id} value={item.id}>{item.topic_name}</option>)}
          </select>
          <button className="button" onClick={applyBulkTopic}>Move</button>
          <input className="input" placeholder="Add tag" value={bulkTag} onChange={(event) => setBulkTag(event.target.value)} />
          <button className="button" onClick={applyBulkTag}>Tag</button>
          <button className="button-danger" onClick={archiveSelected}>Archive</button>
          <button className="button" onClick={() => setSelectedIds(new Set())}>Clear</button>
        </div>
      ) : null}

      <div className="space-y-8">
        {groupedQuestions.map(([folder, items]) => (
          <details key={folder} open className="rounded-md border border-ghost-800 bg-ghost-900">
            <summary className="flex cursor-pointer list-none items-center gap-2 border-b border-ghost-800 px-4 py-3 text-[12px] uppercase text-ghost-500">
              <ChevronDown size={14} />
              {folder}
              <span className="ml-auto font-mono text-[11px] text-ghost-500">{items.length} questions</span>
            </summary>
            <div className="grid gap-4 p-4 md:grid-cols-3 2xl:grid-cols-5">
              {items.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  topics={(topics.data as VaultTopic[] | null) ?? []}
                  onChanged={tree.reload}
                  selected={selectedIds.has(question.id)}
                  onToggleSelect={() =>
                    setSelectedIds((prev) => {
                      const next = new Set(prev)
                      if (next.has(question.id)) next.delete(question.id)
                      else next.add(question.id)
                      return next
                    })
                  }
                  onFocus={() => setFocusedId(question.id)}
                />
              ))}
            </div>
          </details>
        ))}
        {!questions.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Create a paper folder, paste screenshots, then work the exam from Q1 onward.
          </div>
        ) : null}
      </div>

      {focusedQuestion ? (
        <div className="fixed inset-0 z-40 bg-black/70 p-6" onMouseDown={() => setFocusedId(null)}>
          <div className="mx-auto w-full max-w-4xl rounded-md border border-ghost-800 bg-ghost-950 p-6" onMouseDown={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[12px] uppercase text-ghost-500">{buildBreadcrumbs(focusedQuestion)}</div>
              <button className="button" onClick={() => setFocusedId(null)}>Close</button>
            </div>
            <div className="min-h-[140px] rounded-md border border-ghost-800 bg-ghost-900 p-4 text-[14px] leading-6 text-ghost-100">
              <LatexText fallback="No prompt yet.">{focusedQuestion.clean_latex}</LatexText>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link className="button" to={`/questions/${focusedQuestion.id}`}>Open</Link>
              <button
                className="button-primary"
                onClick={async () => {
                  await api.activeWork.startQuestion({ question_id: focusedQuestion.id })
                  window.dispatchEvent(new Event('schols-active-work-changed'))
                  setFocusedId(null)
                }}
              >
                Start Now
              </button>
              <button
                className="button"
                onClick={async () => {
                  const dataUrl = await readClipboardImageDataUrl().catch(() => null)
                  await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', focusedQuestion.id)
                  await tree.reload()
                  setFocusedId(null)
                }}
              >
                Paste Screenshot
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function QuestionCard({
  question,
  topics,
  onChanged,
  selected,
  onToggleSelect,
  onFocus
}: {
  question: QuestionRow
  topics: VaultTopic[]
  onChanged: () => Promise<unknown>
  selected: boolean
  onToggleSelect: () => void
  onFocus: () => void
}) {
  const navigate = useNavigate()
  const [editing, setEditing] = React.useState(false)
  const [prompt, setPrompt] = React.useState(question.clean_latex)
  const [topicId, setTopicId] = React.useState(question.topic_id ?? '')
  const [status, setStatus] = React.useState('')
  const [showDrop, setShowDrop] = React.useState(false)
  const [screenshotsOpen, setScreenshotsOpen] = React.useState(false)
  const image = useAsyncData(
    () => question.image_material_id ? api.materials.readDataUrl(question.image_material_id) : Promise.resolve(null),
    [question.image_material_id]
  )
  const screenshotCount = question.image_materials?.length ?? (question.image_material_id ? 1 : 0)

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await api.entities.update('questions', question.id, { clean_latex: prompt, topic_id: topicId || null })
    setEditing(false)
    await onChanged()
  }

  return (
    <article
      className={selected ? 'linear-card group relative h-16 p-3 ring-1 ring-ghost-200/40' : 'linear-card group relative h-16 p-3'}
      onClick={onFocus}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          className={selected ? 'opacity-100' : 'opacity-0 transition group-hover:opacity-100'}
          onClick={(event) => {
            event.stopPropagation()
            onToggleSelect()
          }}
        >
          <input type="checkbox" checked={selected} readOnly />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <StatusDot status={question.last_result} />
          <div className="truncate text-[12px] font-semibold text-ghost-100">
            P{question.paper_number} {question.year ?? question.collection_name ?? question.source_type} Q{question.question_number}{question.subquestion ?? ''}
          </div>
        </div>
      </div>

      <div
        className={
          showDrop
            ? 'absolute left-2 top-12 z-20 hidden w-[320px] rounded-md border border-ghost-800 bg-ghost-950 p-3 shadow-xl group-hover:block opacity-40'
            : 'absolute left-2 top-12 z-20 hidden w-[320px] rounded-md border border-ghost-800 bg-ghost-950 p-3 shadow-xl group-hover:block'
        }
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-2 text-[11px] uppercase text-ghost-500">{buildBreadcrumbs(question)}</div>
        {image.data?.dataUrl ? (
          <div className="aspect-[4/3] overflow-hidden rounded-md border border-ghost-800 bg-ghost-900">
            <img src={image.data.dataUrl} alt={question.image_material_title ?? 'Question screenshot'} className="h-full w-full object-contain" />
          </div>
        ) : (
          <div className="line-clamp-4 min-h-[88px] rounded-md border border-ghost-800 bg-ghost-900 p-2 text-[12px] leading-5 text-ghost-200">
            <LatexText fallback="No prompt yet.">{question.clean_latex}</LatexText>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className="button"
            onClick={async (event) => {
              event.stopPropagation()
              setShowDrop(true)
            }}
          >
            <Camera size={13} />
            Paste
          </button>
          <button
            className="button"
            onClick={(event) => {
              event.stopPropagation()
              setScreenshotsOpen(true)
            }}
          >
            <Images size={13} />
            {screenshotCount ? `${screenshotCount} shots` : 'Shots'}
          </button>
          <button
            className="button"
            onClick={(event) => {
              event.stopPropagation()
              navigate(`/questions/${question.id}`)
            }}
          >
            Open
          </button>
          <button
            className="button-primary"
            onClick={async (event) => {
              event.stopPropagation()
              await api.activeWork.startQuestion({ question_id: question.id })
              window.dispatchEvent(new Event('schols-active-work-changed'))
              navigate(`/questions/${question.id}`)
            }}
          >
            <Play size={13} />
            Start
          </button>
        </div>
        {status ? <div className="mt-2 text-[11px] text-ghost-500">{status}</div> : null}
      </div>

      <PasteDropZone
        visible={showDrop}
        onPasteImage={async (dataUrl) => {
          try {
            setStatus('saving screenshot')
            await api.materials.attachClipboardImage(dataUrl, 'question', question.id)
            setStatus('saved')
            setShowDrop(false)
            await onChanged()
          } catch (error) {
            setStatus(error instanceof Error ? error.message : 'paste failed')
          }
        }}
        onClose={() => setShowDrop(false)}
      />
      <details className="mt-2" onClick={(event) => event.stopPropagation()}>
        <summary className="cursor-pointer list-none text-[11px] uppercase text-ghost-500">More</summary>
        <div className="mt-2 grid gap-2 border-t border-ghost-800 pt-2 sm:grid-cols-3">
          <button
            className="button"
            onClick={async () => {
              await api.errors.tally({
                question_id: question.id,
                topic_id: question.topic_id,
                error_type: 'formula_recall_failure',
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
            className="button"
            onClick={(event) => {
              event.stopPropagation()
              setScreenshotsOpen(true)
            }}
          >
            <Images size={13} />
            Screenshots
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
        <form className="mt-3 space-y-2 border-t border-ghost-800 pt-3" onClick={(event) => event.stopPropagation()} onSubmit={saveEdit}>
          <select className="select w-full" value={topicId} onChange={(event) => setTopicId(event.target.value)}>
            <option value="">untagged</option>
            {topics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.topic_name}
              </option>
            ))}
          </select>
          <textarea className="textarea min-h-[90px] w-full" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
          <button className="button-primary w-full" type="submit">Save <kbd>Enter</kbd></button>
        </form>
      ) : null}
      {screenshotsOpen ? (
        <QuestionScreenshotManager
          question={question}
          onClose={() => setScreenshotsOpen(false)}
          onChanged={onChanged}
        />
      ) : null}
    </article>
  )
}

function QuestionScreenshotManager({
  question,
  onClose,
  onChanged
}: {
  question: QuestionRow
  onClose: () => void
  onChanged: () => Promise<unknown>
}) {
  const detail = useAsyncData(() => api.vault.questionDetail(question.id), [question.id])
  const [status, setStatus] = React.useState('')
  const materials = (detail.data as QuestionDetail | null)?.materials ?? []
  const images = materials.filter((material) => material.material_type === 'image').sort(materialOrder)

  async function refresh(message: string) {
    await Promise.all([detail.reload(), onChanged()])
    setStatus(message)
  }

  async function addFromClipboard() {
    setStatus('reading clipboard')
    const dataUrl = await readClipboardImageDataUrl().catch(() => null)
    await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', question.id)
    await refresh('screenshot added')
  }

  async function importFiles() {
    setStatus('importing files')
    await api.materials.chooseAndImport('question', question.id)
    await refresh('file import added')
  }

  async function moveImage(index: number, direction: -1 | 1) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= images.length) return
    const ordered = [...images]
    const [picked] = ordered.splice(index, 1)
    ordered.splice(nextIndex, 0, picked)
    setStatus('saving order')
    await Promise.all(
      ordered.map((material, sortOrder) =>
        api.entities.update(materialTable(material), material.id, { sort_order: sortOrder })
      )
    )
    await refresh('order saved')
  }

  async function archiveImage(material: VaultMaterial) {
    setStatus('archiving screenshot')
    await api.entities.archive(materialTable(material), material.id)
    await refresh('screenshot archived')
  }

  async function deleteImage(material: VaultMaterial) {
    const ok = window.confirm('Delete this screenshot record and its stored image file?')
    if (!ok) return
    setStatus('deleting screenshot')
    await api.entities.delete(materialTable(material), material.id, { deleteStoredFile: true })
    await refresh('screenshot deleted')
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 px-4 pt-[6vh]" onMouseDown={onClose}>
      <div
        className="mx-auto flex max-h-[88vh] w-full max-w-5xl flex-col rounded-md border border-ghost-800 bg-ghost-950 p-4"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="chrome-label">Question Screenshots</div>
            <div className="mt-1 text-[12px] text-ghost-500">
              P{question.paper_number} Q{question.question_number}{question.subquestion ?? ''} - {images.length} screenshot{images.length === 1 ? '' : 's'}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="button" onClick={addFromClipboard}>
              <Camera size={13} />
              Paste
            </button>
            <button className="button" onClick={importFiles}>
              <Upload size={13} />
              Import
            </button>
            <button className="button" onClick={onClose}>Close</button>
          </div>
        </div>

        {detail.loading ? (
          <div className="grid min-h-[260px] place-items-center text-sm text-ghost-500">Loading screenshots...</div>
        ) : detail.error ? (
          <ErrorState message={detail.error} />
        ) : (
          <div className="min-h-0 overflow-y-auto pr-1">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {images.map((material, index) => (
                <div key={material.id} className="rounded-md border border-ghost-800 bg-ghost-900 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2 text-[11px] uppercase text-ghost-500">
                    <span>#{index + 1}</span>
                    <span className="truncate">{material.title}</span>
                  </div>
                  <ScreenshotThumb material={material} />
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button className="button" disabled={index === 0} onClick={() => moveImage(index, -1)}>
                      <ArrowUp size={13} />
                      Up
                    </button>
                    <button className="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)}>
                      <ArrowDown size={13} />
                      Down
                    </button>
                    <button className="button" onClick={() => archiveImage(material)}>
                      Archive
                    </button>
                    <button className="button-danger" onClick={() => deleteImage(material)}>
                      Delete file
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {!images.length ? (
              <div className="grid min-h-[260px] place-items-center rounded-md border border-ghost-800 bg-ghost-900 text-center text-sm text-ghost-500">
                Paste or import screenshots for this question.
              </div>
            ) : null}
          </div>
        )}

        {status ? <div className="mt-3 text-[12px] text-ghost-500">{status}</div> : null}
      </div>
    </div>
  )
}

function ScreenshotThumb({ material }: { material: VaultMaterial }) {
  const image = useAsyncData(() => api.materials.readDataUrl(material.id), [material.id])
  if (image.loading) {
    return <div className="grid aspect-[4/3] place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-[12px] text-ghost-500">Loading</div>
  }
  if (image.error || !image.data?.dataUrl) {
    return <div className="grid aspect-[4/3] place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-[12px] text-ghost-500">Preview unavailable</div>
  }
  return (
    <div className="aspect-[4/3] overflow-hidden rounded-md border border-ghost-800 bg-ghost-950">
      <img src={image.data.dataUrl} alt={material.title} className="h-full w-full object-contain" />
    </div>
  )
}

function PasteDropZone({
  visible,
  onPasteImage,
  onClose
}: {
  visible: boolean
  onPasteImage: (dataUrl: string) => Promise<void>
  onClose: () => void
}) {
  const [active, setActive] = React.useState(false)
  if (!visible) return null
  return (
    <div
      className={active
        ? 'absolute left-2 top-12 z-30 w-[320px] rounded-md border border-linear-blue bg-linear-blue/10 p-2 text-center text-[11px] text-ghost-300'
        : 'absolute left-2 top-12 z-30 w-[320px] rounded-md border border-ghost-800 bg-ghost-950 p-2 text-center text-[11px] text-ghost-500'
      }
      tabIndex={0}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onClick={(event) => event.stopPropagation()}
      onPaste={async (event) => {
        const dataUrl = await clipboardFileToDataUrl(event)
        if (!dataUrl) return
        event.preventDefault()
        await onPasteImage(dataUrl)
      }}
    >
      click here then Ctrl+V to paste screenshot
      <button className="button ml-2" onClick={onClose}>Close</button>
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
  const navigate = useNavigate()
  const [open, setOpen] = React.useState(false)
  const [pasteScreenshot, setPasteScreenshot] = React.useState(true)
  const [pendingImages, setPendingImages] = React.useState<string[]>([])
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
      if (pendingImages.length) {
        for (const dataUrl of pendingImages) {
          await api.materials.attachClipboardImage(dataUrl, 'question', created.id)
        }
      } else {
        const dataUrl = await readClipboardImageDataUrl().catch(() => null)
        await api.materials.attachClipboardImage(dataUrl ?? undefined, 'question', created.id)
      }
    }
    setPendingImages([])
    setPasteStatus('')
    setOpen(false)
    await onChanged()
    navigate(`/questions/${created.id}`)
  }

  return (
    <>
      <button className="button-primary" onClick={() => setOpen(true)}>
        <Plus size={14} />
        New Question <kbd>N</kbd>
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-black/70 px-4 pt-[7vh]"
          onMouseDown={() => {
            setPendingImages([])
            setPasteStatus('')
            setOpen(false)
          }}
        >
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
                setPendingImages((items) => [...items, dataUrl])
                setPasteScreenshot(true)
                setPasteStatus('screenshot staged')
              }}
            >
              {pendingImages.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {pendingImages.map((dataUrl, index) => (
                    <div key={`${dataUrl.slice(0, 32)}-${index}`} className="rounded-md border border-ghost-800 bg-ghost-900 p-2">
                      <div className="mb-2 flex items-center justify-between text-[11px] uppercase text-ghost-500">
                        <span>Screenshot {index + 1}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            className="button px-2 py-1"
                            disabled={index === 0}
                            onClick={() => setPendingImages((items) => moveItem(items, index, -1))}
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            className="button px-2 py-1"
                            disabled={index === pendingImages.length - 1}
                            onClick={() => setPendingImages((items) => moveItem(items, index, 1))}
                          >
                            <ArrowDown size={12} />
                          </button>
                          <button
                            type="button"
                            className="button px-2 py-1"
                            onClick={() => setPendingImages((items) => items.filter((_, itemIndex) => itemIndex !== index))}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                      <img src={dataUrl} alt={`Staged screenshot ${index + 1}`} className="mx-auto max-h-64 rounded border border-ghost-800 object-contain" />
                    </div>
                  ))}
                </div>
              ) : 'click here then Ctrl+V to stage prompt screenshots'}
            </div>
            {pasteStatus ? <div className="mt-2 text-[12px] text-ghost-500">{pasteStatus}</div> : null}
            <label className="mt-3 flex items-center gap-2 text-[12px] text-ghost-400">
              <input type="checkbox" checked={pasteScreenshot} onChange={(event) => setPasteScreenshot(event.target.checked)} />
              attach staged screenshots, or paste one from clipboard after create
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="button"
                onClick={() => {
                  setPendingImages([])
                  setPasteStatus('')
                  setOpen(false)
                }}
              >
                Cancel
              </button>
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

function materialOrder(a: VaultMaterial, b: VaultMaterial) {
  const aOrder = a.sort_order ?? Number.MAX_SAFE_INTEGER
  const bOrder = b.sort_order ?? Number.MAX_SAFE_INTEGER
  return (
    aOrder - bOrder ||
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) ||
    a.title.localeCompare(b.title)
  )
}

function materialTable(material: VaultMaterial): 'resource_attachments' | 'materials' {
  return material.id.startsWith('ATTACH') ? 'resource_attachments' : 'materials'
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const nextIndex = index + direction
  if (nextIndex < 0 || nextIndex >= items.length) return items
  const next = [...items]
  const [picked] = next.splice(index, 1)
  next.splice(nextIndex, 0, picked)
  return next
}

function matchesQuery(question: QuestionRow, topicMap: Map<string, VaultTopic>, query: string) {
  const normalized = query.toLowerCase().trim()
  if (!normalized) return true
  const topicName = question.topic_id ? topicMap.get(question.topic_id)?.topic_name ?? '' : ''
  const haystack = [
    question.clean_latex,
    question.subject_id,
    question.topic_id,
    topicName,
    String(question.paper_number ?? ''),
    String(question.year ?? ''),
    question.question_number,
    question.subquestion ?? ''
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(normalized)
}

function buildBreadcrumbs(question: QuestionRow) {
  const year = question.year ?? question.collection_name ?? question.source_type
  return `Engineering > Paper ${question.paper_number} > ${year}`
}

function StatusDot({ status }: { status?: string }) {
  const tone = statusTone(status)
  return <span className={`h-2.5 w-2.5 rounded-full ${tone}`} title={status ?? 'new'} />
}

function statusTone(status?: string) {
  if (status === 'solved') return 'bg-green-400'
  if (status === 'shaky') return 'bg-amber-400'
  if (status === 'failed' || status === 'abandoned') return 'bg-red-400'
  return 'bg-ghost-600'
}


function groupQuestionFolders(questions: QuestionRow[], paperLabels: Map<number, string>) {
  const map = new Map<string, typeof questions>()
  for (const question of questions) {
    const paperName = paperLabels.get(question.paper_number) ?? `Paper ${question.paper_number}`
    const folder = `${paperName} / ${question.source_type.toUpperCase()} / ${question.year ?? question.collection_name ?? 'UNSORTED'}`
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
