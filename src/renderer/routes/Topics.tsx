import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, Layers, Pencil, Play, Upload } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { seedTopicsCsv, TOPIC_SEED_ENTITY } from '../scholsSeed'
import type { TopicDetail, VaultTopic } from '@shared/types'

const PAPER_FOLDERS = [
  { paper: 1, code: 'XSCH3101', name: 'Mathematics & Computer Science' },
  { paper: 2, code: 'XSCH3102', name: 'General Mechanics & Materials' },
  { paper: 3, code: 'XSCH3103', name: 'Electronics & Instrumentation' }
]

export default function Topics() {
  const { topicId } = useParams()
  const topics = useAsyncData(() => api.vault.topics(), [])
  const detail = useAsyncData(() => (topicId ? api.vault.topicDetail(topicId) : Promise.resolve(null)), [topicId])
  const [paper, setPaper] = React.useState<number | 'all'>('all')

  if (topics.loading || detail.loading) return <LoadingState />
  if (topics.error) return <div className="page"><ErrorState message={topics.error} /></div>
  if (detail.error) return <div className="page"><ErrorState message={detail.error} /></div>

  if (topicId && detail.data) return <TopicPage detail={detail.data as TopicDetail} reload={detail.reload} />

  const allTopics = (topics.data as VaultTopic[] | null) ?? []
  const visibleTopics = paper === 'all' ? allTopics : allTopics.filter((topic) => topic.paper_number === paper)
  const grouped = groupByPaperAndFamily(visibleTopics)

  return (
    <section className="page">
      <PageHeader eyebrow="Topics Vault" title="Battle stations">
        <button
          className="button-primary"
          onClick={async () => {
            await api.imports.importCsv(TOPIC_SEED_ENTITY, seedTopicsCsv(), 'update')
            await topics.reload()
          }}
        >
          Seed Topics <kbd>S</kbd>
        </button>
      </PageHeader>

      <div className="mb-5 grid gap-3 md:grid-cols-4">
        <button className={paper === 'all' ? 'linear-card p-4 text-left ring-1 ring-ghost-100' : 'linear-card p-4 text-left'} onClick={() => setPaper('all')}>
          <div className="chrome-label">All Papers</div>
          <div className="mt-2 text-xl font-semibold text-ghost-100">{allTopics.length}</div>
        </button>
        {PAPER_FOLDERS.map((folder) => (
          <button
            key={folder.paper}
            className={paper === folder.paper ? 'linear-card p-4 text-left ring-1 ring-ghost-100' : 'linear-card p-4 text-left'}
            onClick={() => setPaper(folder.paper)}
          >
            <div className="chrome-label">{folder.code}</div>
            <div className="mt-2 text-sm font-semibold text-ghost-100">{folder.name}</div>
            <div className="mt-2 text-[12px] text-ghost-500">{allTopics.filter((topic) => topic.paper_number === folder.paper).length} stations</div>
          </button>
        ))}
      </div>

      <div className="space-y-7">
        {grouped.map(([paperKey, families]) => (
          <details key={paperKey} open className="rounded-md border border-ghost-800 bg-ghost-900">
            <summary className="flex cursor-pointer list-none items-center gap-2 border-b border-ghost-800 px-4 py-3 text-[12px] uppercase text-ghost-500">
              <BookOpen size={15} className="text-ghost-500" />
              {paperLabel(Number(paperKey))}
            </summary>
            <div className="space-y-4 p-4">
              {families.map(([family, items]) => (
                <details key={`${paperKey}-${family}`} open className="rounded-md border border-ghost-800 bg-ghost-950 p-4">
                  <summary className="cursor-pointer list-none text-[12px] uppercase text-ghost-500">{family}</summary>
                  <div className="mt-3 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                    {items.map((topic) => (
                      <Link key={topic.id} to={`/topics/${topic.id}`} className="linear-card block p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="grid h-10 w-10 place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-ghost-100">
                            <Layers size={18} />
                          </div>
                          <div className="text-right font-mono text-[11px] leading-5 text-ghost-500">
                            <div>ROI {formatRoi(topic.roi)}</div>
                            <div>ROTE {topic.rote_score ?? '--'}</div>
                          </div>
                        </div>
                        <div className="mt-4 text-lg font-semibold text-ghost-100">{topic.topic_name}</div>
                        <div className="mt-2 line-clamp-2 min-h-10 text-[12px] leading-5 text-ghost-500">
                          {topic.notes || topicMode(topic.rote_score)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </details>
        ))}
        {!grouped.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Seed or import topic_nodes.csv to create battle stations.
          </div>
        ) : null}
      </div>
    </section>
  )
}

function TopicPage({ detail, reload }: { detail: TopicDetail; reload: () => Promise<unknown> }) {
  const [tab, setTab] = React.useState<'overview' | 'strategy'>('overview')

  return (
    <section className="page">
      <PageHeader eyebrow="Topic" title={detail.topic.topic_name}>
        <Link className="button-primary" to={`/questions?topic=${detail.topic.id}`}>
          <Play size={14} />
          Start <kbd>S</kbd>
        </Link>
        <button
          className="button"
          onClick={async () => {
            await api.materials.chooseAndImport('topic', detail.topic.id)
            await reload()
          }}
        >
          <Upload size={14} />
          Link Material <kbd>U</kbd>
        </button>
      </PageHeader>

      <div className="mb-4 flex gap-2">
        <button className={tab === 'overview' ? 'button-primary' : 'button'} onClick={() => setTab('overview')}>Overview</button>
        <button className={tab === 'strategy' ? 'button-primary' : 'button'} onClick={() => setTab('strategy')}>Strategy</button>
      </div>

      {tab === 'strategy' ? (
        <StrategyPanel detail={detail} />
      ) : (
        <>
          <div className="metric-grid mb-4">
            <Metric label="Questions" value={detail.metrics.questions} />
            <Metric label="Attempts" value={detail.metrics.attempted} />
            <Metric label="Errors" value={detail.metrics.errors} />
            <Metric label="Neglected" value={detail.metrics.neglected_days ?? 0} />
          </div>

          <details className="linear-card mb-4 p-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ghost-100">
              <Pencil size={15} />
              Edit Topic
            </summary>
            <TopicEditForm detail={detail} reload={reload} />
          </details>

          <div className="grid gap-4 xl:grid-cols-2">
            <Panel title="Questions">
              {detail.questions.map((question) => (
                <Link key={question.id} className="block rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm hover:border-ghost-700" to={`/questions/${question.id}`}>
                  <span className="font-medium text-ghost-100">Q{question.question_number}{question.subquestion ?? ''}</span>
                  <span className="ml-2 text-ghost-500">{question.question_type ?? ''}</span>
                </Link>
              ))}
            </Panel>
            <Panel title="Materials">
              {detail.materials.map((material) => (
                <div key={material.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{material.title}</div>
              ))}
            </Panel>
            <Panel title="Errors">
              {detail.errors.map((error) => (
                <div key={error.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{error.error_type}: {error.comment}</div>
              ))}
            </Panel>
            <Panel title="Drills">
              {detail.drills.map((drill) => (
                <div key={drill.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-300">{drill.drill_type}</div>
              ))}
            </Panel>
          </div>
        </>
      )}
    </section>
  )
}

function StrategyPanel({ detail }: { detail: TopicDetail }) {
  const rote = detail.topic.rote_score ?? 0
  const roi = detail.topic.roi ?? 0
  const roiBand = roi >= 70 ? 'HIGH' : roi >= 40 ? 'MED' : 'LOW'
  const killStandard = detail.topic.notes ?? 'Kill standard not set yet.'
  const recommended = strategyActions(rote)

  return (
    <section className="space-y-4">
      <div className="linear-card p-5">
        <div className="mb-2 text-sm font-semibold text-ghost-100">Strategy Assessment</div>
        <div className="grid gap-2 text-[13px] text-ghost-300">
          <div>Rote score: <span className="text-ghost-100">{rote}/100</span></div>
          <div>ROI band: <span className="text-ghost-100">{roiBand}</span></div>
          <div>Kill standard: <span className="text-ghost-100">{killStandard}</span></div>
          <div>Current status: <span className="text-ghost-100">Not yet hit kill standard</span></div>
        </div>
      </div>

      <div className="linear-card p-5">
        <div className="mb-3 text-sm font-semibold text-ghost-100">Recommended action</div>
        <ul className="space-y-2 text-[13px] text-ghost-300">
          {recommended.map((line) => (
            <li key={line} className="rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2">{line}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function strategyActions(rote: number) {
  if (rote >= 80) {
    return [
      'Run 10 flash drills on triggers and definitions (5 min).',
      'Run 5 timed attempts from recent past papers.',
      'Move to maintenance once under time.'
    ]
  }
  if (rote >= 50) {
    return [
      'Run 6 recall drills focused on method skeletons.',
      'Attempt 3 past-paper questions under timer.',
      'Log errors and repair before next retest.'
    ]
  }
  return [
    'Run 4 derivation drills from first principles.',
    'Attempt 2 past-paper questions without notes.',
    'Build a kill-standard checklist before retest.'
  ]
}

function TopicEditForm({ detail, reload }: { detail: TopicDetail; reload: () => Promise<unknown> }) {
  const [rote, setRote] = React.useState(String(detail.topic.rote_score ?? ''))
  const [roi, setRoi] = React.useState(String(detail.topic.roi ?? ''))
  const [notes, setNotes] = React.useState(detail.topic.notes ?? '')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await api.entities.update(tableForTopicId(detail.topic.id), detail.topic.id, {
      rote_mark: Number(rote),
      rote_score: Number(rote),
      roi_score: Number(roi),
      roi: Number(roi),
      notes
    })
    await reload()
  }

  return (
    <form className="mt-4 grid gap-3 lg:grid-cols-[120px_120px_1fr_auto]" onSubmit={submit}>
      <input className="input w-full" value={roi} onChange={(event) => setRoi(event.target.value)} placeholder="ROI" type="number" />
      <input className="input w-full" value={rote} onChange={(event) => setRote(event.target.value)} placeholder="Rote" type="number" />
      <input className="input w-full" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Logic / kill standard" />
      <button className="button-primary" type="submit">Save <kbd>Enter</kbd></button>
    </form>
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
    <section className="linear-card p-4">
      <div className="chrome-label mb-3">{title}</div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function groupByPaperAndFamily(topics: VaultTopic[]) {
  const paperMap = new Map<number, Map<string, VaultTopic[]>>()
  for (const topic of topics) {
    const paper = topic.paper_number ?? 0
    const family = topic.topic_family ?? 'General'
    const familyMap = paperMap.get(paper) ?? new Map<string, VaultTopic[]>()
    familyMap.set(family, [...(familyMap.get(family) ?? []), topic])
    paperMap.set(paper, familyMap)
  }
  return [...paperMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([paper, families]) => [
      String(paper),
      [...families.entries()].sort(([a], [b]) => a.localeCompare(b))
    ] as [string, Array<[string, VaultTopic[]]>])
}

function paperLabel(paper: number) {
  const folder = PAPER_FOLDERS.find((item) => item.paper === paper)
  return folder ? `${folder.code} / ${folder.name}` : 'Unassigned'
}

function topicMode(rote?: number) {
  if (rote === undefined) return 'Unscored'
  if (rote >= 85) return 'Tier 1 Automation: five-second rote plus blank-page derivation.'
  if (rote >= 55) return 'Tier 2 Setup Trainer: timed method selection.'
  if (rote >= 30) return 'Tier 3 First-Principles Arena: slow reasoning and diagrams.'
  return 'Tier 4 Insight Lab: opening protocols for lateral problems.'
}

function formatRoi(score?: number) {
  if (score === undefined || score === null) return '--'
  if (score >= 80) return 'HIGH'
  if (score >= 50) return 'MED'
  return 'LOW'
}

function tableForTopicId(id: string) {
  return id.startsWith('TOP-') || id.startsWith('TOP_') ? 'topic_nodes' : 'topics'
}
