import React from 'react'
import { Dumbbell } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { VaultDrill, VaultTopic } from '@shared/types'

export default function Drills() {
  const drills = useAsyncData(() => api.entities.list<VaultDrill>('drills'), [])
  const legacy = useAsyncData(() => api.entities.list<Record<string, unknown>>('drill_items'), [])
  const topics = useAsyncData(() => api.vault.topics(), [])
  const [topic, setTopic] = React.useState('')

  const allDrills = React.useMemo(() => {
    const paperFirst = drills.data ?? []
    const old = (legacy.data ?? []).map((item) => ({
      id: String(item.id),
      parent_question_id: String(item.question_id ?? ''),
      topic_id: String(item.topic_node_id ?? ''),
      paper_number: item.paper_number ? Number(item.paper_number) : undefined,
      subject_id: String(item.subject_id ?? ''),
      drill_type: String(item.drill_type ?? 'drill'),
      prompt_latex: String(item.prompt ?? ''),
      answer_latex: String(item.answer ?? ''),
      difficulty: item.difficulty ? Number(item.difficulty) : undefined,
      tags: [],
      source: String(item.source_type ?? ''),
      created_at: String(item.created_at),
      updated_at: String(item.updated_at)
    }))
    return [...paperFirst, ...old].filter((item) => !topic || item.topic_id === topic)
  }, [drills.data, legacy.data, topic])

  if (drills.loading || legacy.loading || topics.loading) return <LoadingState />
  if (drills.error) return <div className="page"><ErrorState message={drills.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Drills" title="AI-generated practice linked to real questions">
        <select className="select" value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option value="">All topics</option>
          {(topics.data as VaultTopic[] | null)?.map((item) => <option key={item.id} value={item.id}>{item.topic_name}</option>)}
        </select>
      </PageHeader>

      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {allDrills.map((drill) => (
          <div key={drill.id} className="rounded-lg border border-ghost-800 bg-ghost-900 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <Dumbbell size={15} />
              {drill.drill_type}
            </div>
            <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm leading-6 text-ghost-300">
              <LatexText>{drill.prompt_latex}</LatexText>
            </div>
            {drill.answer_latex ? (
              <details className="mt-3 text-[12px] text-ghost-400">
                <summary>Answer</summary>
                <div className="mt-2"><LatexText>{drill.answer_latex}</LatexText></div>
              </details>
            ) : null}
            <div className="mt-3 text-[12px] text-ghost-500">
              {drill.parent_question_id ? `Parent ${drill.parent_question_id}` : drill.topic_id ? `Topic ${drill.topic_id}` : 'Unlinked drill'}
            </div>
          </div>
        ))}
        {!allDrills.length ? <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">Import drills.csv to populate practice.</div> : null}
      </div>
    </section>
  )
}
