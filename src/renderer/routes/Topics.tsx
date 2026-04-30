import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { Layers, Play } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { TopicDetail, VaultTopic } from '@shared/types'

export default function Topics() {
  const { topicId } = useParams()
  const topics = useAsyncData(() => api.vault.topics(), [])
  const detail = useAsyncData(() => (topicId ? api.vault.topicDetail(topicId) : Promise.resolve(null)), [topicId])

  if (topics.loading || detail.loading) return <LoadingState />
  if (topics.error) return <div className="page"><ErrorState message={topics.error} /></div>
  if (detail.error) return <div className="page"><ErrorState message={detail.error} /></div>

  if (topicId && detail.data) return <TopicPage detail={detail.data as TopicDetail} />

  const grouped = groupByFamily((topics.data as VaultTopic[] | null) ?? [])

  return (
    <section className="page">
      <PageHeader eyebrow="Topics Vault" title="Battle stations by family" />
      <div className="space-y-6">
        {grouped.map(([family, items]) => (
          <section key={family}>
            <div className="mb-3 text-sm font-semibold text-ghost-100">{family}</div>
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {items.map((topic) => (
                <Link key={topic.id} to={`/topics/${topic.id}`} className="rounded-lg border border-ghost-800 bg-ghost-900 p-5 transition hover:border-ghost-700 hover:bg-ghost-850">
                  <Layers size={18} className="text-ghost-400" />
                  <div className="mt-4 text-lg font-semibold text-ghost-100">{topic.topic_name}</div>
                  <div className="mt-1 text-sm text-ghost-500">ROI {topic.roi ?? '-'} / Rote {topic.rote_score ?? '-'}</div>
                </Link>
              ))}
            </div>
          </section>
        ))}
        {!grouped.length ? <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">Import topics.csv to create topic battle stations.</div> : null}
      </div>
    </section>
  )
}

function TopicPage({ detail }: { detail: TopicDetail }) {
  return (
    <section className="page">
      <PageHeader eyebrow="Topic" title={detail.topic.topic_name}>
        <Link className="button-primary" to={`/questions?topic=${detail.topic.id}`}>
          <Play size={14} />
          Start Topic Queue
        </Link>
      </PageHeader>

      <div className="metric-grid mb-4">
        <Metric label="Questions" value={detail.metrics.questions} />
        <Metric label="Attempts" value={detail.metrics.attempted} />
        <Metric label="Errors" value={detail.metrics.errors} />
        <Metric label="Neglected" value={detail.metrics.neglected_days ?? 0} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Questions">
          {detail.questions.map((question) => (
            <Link key={question.id} className="block rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm hover:border-ghost-700" to={`/questions/${question.id}`}>
              <span className="font-medium text-ghost-100">Q{question.question_number}{question.subquestion ?? ''}</span>
              <span className="ml-2 text-ghost-500">{question.question_type ?? ''}</span>
            </Link>
          ))}
        </Panel>
        <Panel title="Drills">
          {detail.drills.map((drill) => (
            <div key={drill.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{drill.drill_type}</div>
          ))}
        </Panel>
        <Panel title="Errors">
          {detail.errors.map((error) => (
            <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{error.error_type}: {error.comment}</div>
          ))}
        </Panel>
        <Panel title="Materials">
          {detail.materials.map((material) => (
            <div key={material.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{material.title}</div>
          ))}
        </Panel>
      </div>
    </section>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4">
      <div className="mb-3 text-sm font-semibold text-ghost-100">{title}</div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function groupByFamily(topics: VaultTopic[]) {
  const map = new Map<string, VaultTopic[]>()
  for (const topic of topics) {
    const family = topic.topic_family ?? 'General'
    map.set(family, [...(map.get(family) ?? []), topic])
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
}
