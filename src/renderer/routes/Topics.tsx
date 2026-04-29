import React from 'react'
import { Link } from 'react-router-dom'
import { Network, Play, Search } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, QuickCreate, StatusBadge } from '../components'
import { LatexText } from '../LatexText'
import { Question, TopicNode } from '@shared/types'

export default function Topics() {
  const [selected, setSelected] = React.useState<TopicNode | null>(null)
  const [query, setQuery] = React.useState('')
  const topics = useAsyncData(() => api.entities.list<TopicNode>('topic_nodes'), [])
  const questions = useAsyncData(() => api.entities.list<Question>('questions'), [])

  const filteredTopics = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return topics.data ?? []
    return (topics.data ?? []).filter((topic) =>
      [
        topic.id,
        topic.topic_name,
        topic.topic_family,
        topic.domain_tag,
        topic.mastery_standard,
        ...asList(topic.technique_tags)
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    )
  }, [query, topics.data])

  const relatedQuestions = React.useMemo(() => {
    if (!selected) return []
    return (questions.data ?? []).filter((question) => questionMatchesTopic(question, selected))
  }, [questions.data, selected])

  if (topics.loading || questions.loading) return <LoadingState />
  if (topics.error) return <div className="page"><ErrorState message={topics.error} /></div>
  if (questions.error) return <div className="page"><ErrorState message={questions.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Topic Nodes" title="ROI, rote, insight, and linked questions">
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-2 text-ghost-500" />
          <input className="input w-72 pl-8" placeholder="Filter topics..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <QuickCreate
          title="New Topic"
          fields={[
            { name: 'topic_name', label: 'Topic name' },
            { name: 'paper_number', label: 'Paper number', type: 'number' },
            { name: 'topic_type', label: 'Topic type', type: 'select', options: ['formula', 'derivation', 'algorithm', 'concept', 'problem_type', 'proof', 'fbd', 'circuit_model'] },
            { name: 'domain_tag', label: 'Domain tag' },
            { name: 'topic_family', label: 'Topic family' },
            { name: 'technique_tags', label: 'Technique tags (semicolon separated)' },
            { name: 'roi_score', label: 'ROI score 0-100', type: 'number' },
            { name: 'rote_mark', label: 'Rote mark 0-100', type: 'number' },
            { name: 'friction_score', label: 'Friction score 0-100', type: 'number' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('topic_nodes', values)
            await topics.reload()
          }}
        />
      </PageHeader>

      <div className="grid min-h-[640px] gap-4 xl:grid-cols-[minmax(0,1fr)_460px]">
        <div className="panel overflow-hidden">
          <table className="dense-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Paper</th>
                <th>Strategy</th>
                <th>EPI</th>
                <th>Rote</th>
                <th>Insight</th>
                <th>Questions</th>
                <th>Status</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {filteredTopics.map((topic) => {
                const relatedCount = (questions.data ?? []).filter((question) => questionMatchesTopic(question, topic)).length
                return (
                  <tr
                    key={topic.id}
                    className={selected?.id === topic.id ? 'bg-ghost-850' : ''}
                    onClick={() => setSelected(topic)}
                  >
                    <td className="font-medium text-ghost-100">{topic.topic_name}</td>
                    <td>P{topic.paper_number ?? '-'}</td>
                    <td>{strategy(topic.rote_mark ?? 50)}</td>
                    <td>{topic.epi_score ?? 0}</td>
                    <td>{topic.rote_mark ?? 0}</td>
                    <td>{topic.insight_demand ?? 0}</td>
                    <td>{relatedCount}</td>
                    <td><StatusBadge status={topic.status} /></td>
                    <td><PriorityBadge priority={topic.priority} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!filteredTopics.length ? (
            <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
              <div>
                <Network size={20} className="mx-auto mb-3" />
                Import topic_nodes.csv to activate the recommendation engine.
              </div>
            </div>
          ) : null}
        </div>

        <aside className="panel overflow-hidden">
          {selected ? (
            <div>
              <div className="border-b border-ghost-800 p-4">
                <div className="eyebrow">Topic detail</div>
                <div className="mt-1 flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-ghost-100">{selected.topic_name}</h2>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="mt-2 text-[12px] text-ghost-500">
                  {selected.id} / {selected.topic_family ?? 'no family'} / {selected.domain_tag ?? 'no domain'}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="button-primary" onClick={() => api.entities.update('topic_nodes', selected.id, { status: 'Drill Ready' }).then(topics.reload)}>
                    <Play size={14} />
                    Mark Drill Ready
                  </button>
                  <Link className="button" to={`/questions?topic=${encodeURIComponent(selected.id)}`}>
                    Open Question Bank
                  </Link>
                </div>
              </div>
              <div className="space-y-4 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <Metric label="EPI" value={selected.epi_score ?? 0} />
                  <Metric label="ROI" value={selected.roi_score ?? 0} />
                  <Metric label="Rote" value={selected.rote_mark ?? 0} />
                  <Metric label="Friction" value={selected.friction_score ?? 0} />
                </div>
                <div>
                  <div className="eyebrow">Crosslink rules used</div>
                  <div className="mt-2 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] leading-5 text-ghost-400">
                    Exact `primary_topic_id`, then `topic_family`, then topic tags containing topic name/id/family, then overlapping technique tags.
                  </div>
                </div>
                <div>
                  <div className="mb-2 text-sm font-semibold text-ghost-100">Related questions ({relatedQuestions.length})</div>
                  <div className="space-y-2">
                    {relatedQuestions.map((question) => (
                      <QuestionMiniRow key={question.id} question={question} />
                    ))}
                    {!relatedQuestions.length ? (
                      <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">
                        No linked questions yet. Add `primary_topic_id={selected.id}` to questions.csv or match this topic family/tags.
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid min-h-[640px] place-items-center p-8 text-center text-sm text-ghost-500">
              Select a topic to see linked questions and the import schema rules.
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

function QuestionMiniRow({ question }: { question: Question }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[13px] font-medium text-ghost-100">{question.title}</div>
          <div className="mt-1 text-[12px] text-ghost-500">P{question.paper_number} / {question.year ?? '-'} / {question.status ?? 'Open'}</div>
        </div>
        <PriorityBadge priority={question.priority} />
      </div>
      <div className="mt-2 line-clamp-3 text-[12px] leading-5 text-ghost-400">
        <LatexText fallback="No prompt text yet">{question.clean_text || question.raw_text || question.prompt_text}</LatexText>
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="eyebrow">{label}</div>
      <div className="mt-1 text-lg font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function questionMatchesTopic(question: Question, topic: TopicNode) {
  if (question.primary_topic_id && question.primary_topic_id === topic.id) return true
  if (question.topic_family && topic.topic_family && normalize(question.topic_family) === normalize(topic.topic_family)) return true
  const topicTokens = new Set(
    [
      topic.id,
      topic.topic_name,
      topic.topic_family,
      topic.domain_tag
    ]
      .filter(Boolean)
      .map((value) => normalize(String(value)))
  )
  if (asList(question.topic_tags).some((tag) => topicTokens.has(normalize(tag)))) return true
  const topicTechniques = new Set(asList(topic.technique_tags).map((tag) => normalize(tag)))
  return asList(question.technique_tags).some((tag) => topicTechniques.has(normalize(tag)))
}

function normalize(value: string) {
  return value.trim().toLowerCase()
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return value.split(/[;|,]/).map((item) => item.trim()).filter(Boolean)
  return []
}

function strategy(roteMark: number) {
  if (roteMark >= 85) return 'Automate'
  if (roteMark >= 60) return 'Setup Trainer'
  if (roteMark >= 35) return 'First Principles'
  return 'Insight Lab'
}
