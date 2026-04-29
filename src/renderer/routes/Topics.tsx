import React from 'react'
import { Network } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, PriorityBadge, QuickCreate, StatusBadge } from '../components'
import { TopicNode } from '@shared/types'

export default function Topics() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<TopicNode>('topic_nodes'), [])
  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Topic Nodes" title="ROI, rote, insight, and floor risk">
        <QuickCreate
          title="New Topic"
          fields={[
            { name: 'topic_name', label: 'Topic name' },
            { name: 'paper_number', label: 'Paper number', type: 'number' },
            { name: 'topic_type', label: 'Topic type', type: 'select', options: ['formula', 'derivation', 'algorithm', 'concept', 'problem_type', 'proof', 'fbd', 'circuit_model'] },
            { name: 'roi_score', label: 'ROI score 0-100', type: 'number' },
            { name: 'rote_mark', label: 'Rote mark 0-100', type: 'number' },
            { name: 'friction_score', label: 'Friction score 0-100', type: 'number' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('topic_nodes', values)
            await reload()
          }}
        />
      </PageHeader>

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
              <th>Status</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((topic) => (
              <tr key={topic.id}>
                <td className="font-medium text-ghost-100">{topic.topic_name}</td>
                <td>P{topic.paper_number ?? '-'}</td>
                <td>{strategy(topic.rote_mark ?? 50)}</td>
                <td>{topic.epi_score ?? 0}</td>
                <td>{topic.rote_mark ?? 0}</td>
                <td>{topic.insight_demand ?? 0}</td>
                <td><StatusBadge status={topic.status} /></td>
                <td><PriorityBadge priority={topic.priority} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length ? (
          <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            <div>
              <Network size={20} className="mx-auto mb-3" />
              Import topic_nodes.csv to activate the recommendation engine.
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function strategy(roteMark: number) {
  if (roteMark >= 85) return 'Automate'
  if (roteMark >= 60) return 'Setup Trainer'
  if (roteMark >= 35) return 'First Principles'
  return 'Insight Lab'
}
