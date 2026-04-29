import React from 'react'
import { Brain, ClipboardCopy, Play, Timer } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, QuickCreate, StatusBadge } from '../components'
import { LatexText } from '../LatexText'
import { Attempt, ErrorRecord, Question } from '@shared/types'

export default function Questions() {
  const [selected, setSelected] = React.useState<Question | null>(null)
  const [search, setSearch] = React.useState('')
  const { data, loading, error, reload } = useAsyncData(
    () => api.entities.list<Question>('questions', search ? { search } : undefined),
    [search]
  )
  const attempts = useAsyncData(
    () => (selected ? api.entities.list<Attempt>('attempts', { question_id: selected.id }) : Promise.resolve([])),
    [selected?.id]
  )
  const errors = useAsyncData(
    () => (selected ? api.entities.list<ErrorRecord>('errors', { question_id: selected.id }) : Promise.resolve([])),
    [selected?.id]
  )

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Vault / Questions" title="Question bank">
        <input className="input w-64" placeholder="Filter questions..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <QuickCreate
          title="New Question"
          fields={[
            { name: 'year', label: 'Year', type: 'number' },
            { name: 'paper_number', label: 'Paper', type: 'number' },
            { name: 'question_number', label: 'Question number' },
            { name: 'subquestion', label: 'Sub-question' },
            { name: 'clean_text', label: 'Question text', type: 'textarea' },
            { name: 'topic_tags', label: 'Topic tags (semicolon separated)' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('questions', values)
            await reload()
          }}
        />
      </PageHeader>

      <div className="grid min-h-[640px] gap-4 xl:grid-cols-[1fr_420px]">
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
              {(data ?? []).map((question) => (
                <tr
                  key={question.id}
                  className={selected?.id === question.id ? 'bg-ghost-850' : ''}
                  onClick={() => setSelected(question)}
                >
                  <td className="font-mono text-[12px] text-ghost-300">{question.title}</td>
                  <td>P{question.paper_number} {question.year}</td>
                  <td>{question.topic_tags?.join(', ') || question.topic_family || 'Untagged'}</td>
                  <td><StatusBadge status={question.status} /></td>
                  <td><PriorityBadge priority={question.priority} /></td>
                  <td>{question.retest_due_at ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data?.length ? <div className="p-8 text-center text-sm text-ghost-500">No questions yet. Use Settings / Imports to bulk load CSVs.</div> : null}
        </div>

        <aside className="panel overflow-hidden">
          {selected ? (
            <div>
              <div className="border-b border-ghost-800 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="eyebrow">Question detail</div>
                    <h2 className="mt-1 text-lg font-semibold text-ghost-100">{selected.title}</h2>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="button-primary"
                    onClick={async () => {
                      await api.attempts.start({ question_id: selected.id, mode: 'kill_zone' })
                      await reload()
                      await attempts.reload()
                    }}
                  >
                    <Timer size={14} />
                    Start Attempt
                  </button>
                  <button
                    className="button"
                    onClick={async () => {
                      const attempt = attempts.data?.[0]
                      if (!attempt) return
                      const bundle = await api.attempts.exportAiBundle(attempt.id)
                      await navigator.clipboard.writeText(bundle.bundle)
                    }}
                  >
                    <ClipboardCopy size={14} />
                    Copy AI Bundle
                  </button>
                </div>
              </div>
              <div className="space-y-4 p-4">
                <Detail label="Paper" value={`Paper ${selected.paper_number}, ${selected.year ?? 'unknown'}`} />
                <Detail label="Tags" value={(selected.topic_tags ?? []).join(', ') || 'Needs triage'} />
                <Detail label="Techniques" value={(selected.technique_tags ?? []).join(', ') || 'None'} />
                <div>
                  <div className="eyebrow">Schols twist</div>
                  <div className="mt-1 text-sm text-ghost-300">
                    <LatexText fallback="Not captured yet">{selected.schols_twist}</LatexText>
                  </div>
                </div>
                <div>
                  <div className="eyebrow mb-2">Prompt</div>
                  <div className="max-h-44 overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm leading-6 text-ghost-300">
                    <LatexText fallback="No text yet. Attach screenshot or import OCR text.">
                      {selected.clean_text || selected.raw_text || selected.prompt_text}
                    </LatexText>
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
                    <Play size={15} />
                    Attempts
                  </div>
                  <div className="space-y-2">
                    {attempts.data?.map((attempt) => (
                      <div key={attempt.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px]">
                        {attempt.status} - {attempt.score_percent ?? 'unmarked'}% - {attempt.duration_seconds ?? 0}s
                      </div>
                    )) || null}
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ghost-100">
                    <Brain size={15} />
                    Errors
                  </div>
                  <div className="space-y-2">
                    {errors.data?.map((error) => (
                      <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px]">
                        <span className="text-ghost-500">{error.error_type}: </span>
                        <LatexText>{error.root_cause}</LatexText>
                      </div>
                    )) || null}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid min-h-[640px] place-items-center p-8 text-center text-sm text-ghost-500">
              Select a row to open the Linear-style detail pane.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow">{label}</div>
      <div className="mt-1 text-sm text-ghost-300">{value}</div>
    </div>
  )
}
