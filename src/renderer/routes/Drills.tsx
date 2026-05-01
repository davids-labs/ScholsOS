import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, Search, Zap } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { DrillKillQueue, DrillKillQueueItem, DrillTopicStation, VaultDrill } from '@shared/types'

type ViewMode = 'bank' | 'battle' | 'kill'
type DrillResult = 'pass' | 'shaky' | 'fail'

const RESULT_OPTIONS: DrillResult[] = ['pass', 'shaky', 'fail']

export default function Drills() {
  const [searchParams] = useSearchParams()
  const stations = useAsyncData(() => api.drills.battleStations() as Promise<DrillTopicStation[]>, [])
  const killQueue = useAsyncData(() => api.drills.killQueue() as Promise<DrillKillQueue>, [])
  const drills = useAsyncData(() => api.drills.list(), [])
  const [view, setView] = React.useState<ViewMode>('bank')
  const [status, setStatus] = React.useState('')
  const [showKillTest, setShowKillTest] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [typeFilter, setTypeFilter] = React.useState('')
  const [topicFilter, setTopicFilter] = React.useState(searchParams.get('topic') ?? '')

  React.useEffect(() => {
    setTopicFilter(searchParams.get('topic') ?? '')
  }, [searchParams])

  if (stations.loading || killQueue.loading || drills.loading) return <LoadingState />
  if (stations.error) return <div className="page"><ErrorState message={stations.error} /></div>
  if (killQueue.error) return <div className="page"><ErrorState message={killQueue.error} /></div>
  if (drills.error) return <div className="page"><ErrorState message={drills.error} /></div>

  const stationRows = (stations.data as DrillTopicStation[] | null) ?? []
  const queue = killQueue.data as DrillKillQueue | null
  const allDrills = (drills.data as VaultDrill[] | null) ?? []
  const killTestItems = showKillTest ? (queue?.items ?? []).slice(0, 5) : []
  const groupedStations = groupStationsByPaper(stationRows)
  const typeOptions = unique(allDrills.map((drill) => drill.drill_type).filter(Boolean))
  const visibleDrills = allDrills.filter((drill) => {
    if (topicFilter && drill.topic_id !== topicFilter) return false
    if (typeFilter && drill.drill_type !== typeFilter) return false
    if (query && !drillMatches(drill, query)) return false
    return true
  })
  const dueCount = visibleDrills.filter(isDue).length

  async function reloadAll() {
    await Promise.all([drills.reload(), killQueue.reload(), stations.reload()])
  }

  async function copyPrompt(topic: DrillTopicStation) {
    const prompt = `Generate 20 targeted drills for ${topic.topic_name}. Split into: 10 flash, 6 recall, 4 derivation. Return ONLY CSV with columns: prompt_latex,answer_latex,drill_type,difficulty.`
    await api.tools.copyToClipboard(prompt)
    setStatus(`CSV prompt copied for ${topic.topic_name}`)
  }

  async function markDrill(id: string, result: DrillResult) {
    setStatus(`saving ${result}`)
    await api.drills.submitResult(id, result)
    await reloadAll()
    setStatus(`${result} saved`)
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Drill Bank" title={view === 'bank' ? 'All Drills' : view === 'battle' ? 'Battle Stations' : 'Kill Queue'}>
        <div className="flex flex-wrap items-center gap-2">
          <button className={view === 'bank' ? 'button-primary' : 'button'} onClick={() => setView('bank')}>All Drills</button>
          <button className={view === 'battle' ? 'button-primary' : 'button'} onClick={() => setView('battle')}>Battle Stations</button>
          <button className={view === 'kill' ? 'button-primary' : 'button'} onClick={() => setView('kill')}>Kill Queue</button>
        </div>
      </PageHeader>

      {status ? <div className="mb-3 text-[12px] text-ghost-400">{status}</div> : null}

      {view === 'bank' ? (
        <section className="space-y-4">
          <div className="rounded-md border border-ghost-800 bg-ghost-900 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2">
                <Search size={14} className="text-ghost-500" />
                <input
                  className="w-full bg-transparent text-[13px] text-ghost-200 outline-none"
                  placeholder="Search prompt, answer, tag, topic"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <select className="select" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="">All types</option>
                {typeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              {topicFilter ? (
                <button className="button" onClick={() => setTopicFilter('')}>
                  Clear topic
                </button>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px] text-ghost-500">
              <span>{visibleDrills.length} drills</span>
              <span>{dueCount} due now</span>
              <span>{allDrills.length} total imported/created</span>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {visibleDrills.map((drill) => (
              <DrillCard key={drill.id} drill={drill} onResult={markDrill} />
            ))}
            {!visibleDrills.length ? (
              <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500 md:col-span-2 2xl:col-span-3">
                No drill records match this view. Import drills.csv or drill_items.csv, or clear the filters.
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {view === 'battle' ? (
        <section className="space-y-4">
          {groupedStations.map(([paperNumber, rows]) => (
            <details key={paperNumber} open className="overflow-x-auto rounded-md border border-ghost-800 bg-ghost-900">
              <summary className="flex cursor-pointer list-none items-center justify-between border-b border-ghost-800 px-4 py-3 text-[12px] uppercase text-ghost-500">
                <span>Paper {paperNumber}</span>
                <span className="font-mono text-[11px] text-ghost-500">{rows.length} topics</span>
              </summary>
              <div className="min-w-[960px]">
                <div className="grid grid-cols-[minmax(240px,1.4fr)_120px_120px_120px_120px_100px_170px] gap-3 border-b border-ghost-800 px-4 py-2 text-[11px] font-semibold uppercase text-ghost-500">
                  <div>Topic</div>
                  <div>Flash</div>
                  <div>Recall</div>
                  <div>Deriv.</div>
                  <div>Health</div>
                  <div>Due</div>
                  <div>Action</div>
                </div>
                {rows.map((station) => {
                  const due = station.flash_due + station.recall_due + station.derivation_due
                  const total = station.flash_total + station.recall_total + station.derivation_total
                  return (
                    <div key={station.topic_id} className="grid grid-cols-[minmax(240px,1.4fr)_120px_120px_120px_120px_100px_170px] items-center gap-3 border-b border-ghost-800 px-4 py-3 text-[13px] text-ghost-200 last:border-b-0 hover:bg-ghost-850">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-ghost-100">{station.topic_name}</div>
                        <div className="text-[11px] text-ghost-500">{station.topic_family ?? 'Unassigned'}</div>
                      </div>
                      <div className="font-mono text-[12px]">{station.flash_mastered}/{station.flash_total}</div>
                      <div className="font-mono text-[12px]">{station.recall_mastered}/{station.recall_total}</div>
                      <div className="font-mono text-[12px]">{station.derivation_mastered}/{station.derivation_total}</div>
                      <div><HealthDots score={station.health_score} /></div>
                      <div className={due > 0 ? 'font-mono text-[12px] text-amber-200' : 'font-mono text-[12px] text-ghost-500'}>{due}</div>
                      <div className="flex gap-2">
                        {total ? (
                          <button
                            className="button"
                            onClick={() => {
                              setTopicFilter(station.topic_id)
                              setView('bank')
                            }}
                          >
                            <Eye size={13} />
                            View
                          </button>
                        ) : null}
                        {station.needs_generation ? (
                          <button className="button" onClick={() => copyPrompt(station)}>CSV</button>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            </details>
          ))}
          {!stationRows.length ? (
            <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
              No topics or drills are loaded yet.
            </div>
          ) : null}
        </section>
      ) : null}

      {view === 'kill' ? (
        <section className="space-y-4">
          <div className="linear-card p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <Zap size={15} />
              Kill Queue - {queue?.total_due ?? 0} due today
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              <button className="button-primary" onClick={() => setShowKillTest(true)}>
                Start Kill Test (5)
              </button>
              <button className="button" onClick={() => setShowKillTest(false)}>
                Run Full Queue ({queue?.total_due ?? 0})
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <QueueMetric label="Flash" value={queue?.by_type.flash ?? 0} />
              <QueueMetric label="Recall" value={queue?.by_type.recall ?? 0} />
              <QueueMetric label="Derivation" value={queue?.by_type.derivation ?? 0} />
            </div>
          </div>

          {showKillTest ? (
            <div className="grid gap-2 lg:grid-cols-5">
              {killTestItems.map((item) => (
                <KillQueueCard key={item.id} item={item} onResolve={reloadAll} />
              ))}
              {!killTestItems.length ? (
                <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500 lg:col-span-5">
                  No due kill-test items.
                </div>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-2 md:grid-cols-2 2xl:grid-cols-3">
              {(queue?.items ?? []).map((item) => (
                <KillQueueCard key={item.id} item={item} onResolve={reloadAll} />
              ))}
              {!queue?.items?.length ? (
                <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
                  Kill queue clear.
                </div>
              ) : null}
            </div>
          )}
        </section>
      ) : null}
    </section>
  )
}

function DrillCard({ drill, onResult }: { drill: VaultDrill; onResult: (id: string, result: DrillResult) => Promise<void> }) {
  const [answerOpen, setAnswerOpen] = React.useState(false)
  const [saving, setSaving] = React.useState<DrillResult | null>(null)

  async function submit(result: DrillResult) {
    setSaving(result)
    try {
      await onResult(drill.id, result)
    } finally {
      setSaving(null)
    }
  }

  return (
    <article className="linear-card p-4">
      <div className="mb-2 flex items-center justify-between gap-3 text-[12px] text-ghost-500">
        <span>{drill.drill_type}</span>
        <span>{drill.paper_number ? `P${drill.paper_number}` : drill.topic_id ?? 'untagged'}</span>
      </div>
      <div className="min-h-[72px] text-[13px] leading-5 text-ghost-100">
        <LatexText fallback="No drill prompt.">{drill.prompt_latex}</LatexText>
      </div>
      {answerOpen ? (
        <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px] leading-5 text-ghost-300">
          <LatexText fallback="No answer stored.">{drill.answer_latex ?? ''}</LatexText>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="button" onClick={() => setAnswerOpen((value) => !value)}>
          {answerOpen ? 'Hide answer' : 'Show answer'}
        </button>
        {drill.parent_question_id ? (
          <Link className="button" to={`/questions/${drill.parent_question_id}`}>Question</Link>
        ) : null}
      </div>
      <div className="mt-3 flex gap-1">
        {RESULT_OPTIONS.map((result) => (
          <button
            key={result}
            className={result === 'pass' ? 'button-primary flex-1 px-2' : 'button flex-1 px-2'}
            disabled={saving !== null}
            onClick={() => void submit(result)}
          >
            {saving === result ? 'saving' : result}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-ghost-500">
        {drill.last_result ? <span>last: {drill.last_result}</span> : null}
        {drill.total_attempts ? <span>{drill.total_attempts} reps</span> : null}
        {drill.next_due_at ? <span>due {String(drill.next_due_at).slice(0, 10)}</span> : <span>due now</span>}
      </div>
    </article>
  )
}

function HealthDots({ score }: { score: number }) {
  const filled = Math.max(0, Math.min(5, Math.round((score / 100) * 5)))
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={index < filled ? 'h-2 w-2 rounded-full bg-green-400' : 'h-2 w-2 rounded-full bg-ghost-700'}
        />
      ))}
    </div>
  )
}

function QueueMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="eyebrow">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function KillQueueCard({ item, onResolve }: { item: DrillKillQueueItem; onResolve: () => Promise<void> }) {
  const [answerOpen, setAnswerOpen] = React.useState(false)
  const [saving, setSaving] = React.useState<DrillResult | null>(null)

  async function submit(result: DrillResult) {
    setSaving(result)
    try {
      await api.drills.submitResult(String(item.id), result)
      await onResolve()
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="linear-card p-4">
      <div className="mb-2 flex items-center justify-between text-[12px] text-ghost-500">
        <span>{item.drill_type}</span>
        <span>{item.paper_number ? `P${item.paper_number}` : '-'}</span>
      </div>
      <div className="min-h-[64px] text-[13px] leading-5 text-ghost-200">
        <LatexText fallback="No drill prompt.">{item.prompt}</LatexText>
      </div>
      {answerOpen ? (
        <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[13px] leading-5 text-ghost-300">
          <LatexText fallback="No answer stored.">{item.answer ?? ''}</LatexText>
        </div>
      ) : null}
      <button className="button mt-3 w-full" onClick={() => setAnswerOpen((value) => !value)}>
        {answerOpen ? 'Hide answer' : 'Show answer'}
      </button>
      <div className="mt-3 flex gap-1">
        {RESULT_OPTIONS.map((result) => (
          <button
            key={result}
            className={result === 'pass' ? 'button-primary flex-1 px-2' : 'button flex-1 px-2'}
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

function groupStationsByPaper(rows: DrillTopicStation[]) {
  const map = new Map<number, DrillTopicStation[]>()
  for (const row of rows) {
    const key = row.paper_number ?? 0
    map.set(key, [...(map.get(key) ?? []), row])
  }
  return [...map.entries()].sort(([a], [b]) => a - b)
}

function unique(values: string[]) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))
}

function drillMatches(drill: VaultDrill, query: string) {
  const normalized = query.toLowerCase().trim()
  if (!normalized) return true
  return [
    drill.prompt_latex,
    drill.answer_latex ?? '',
    drill.drill_type,
    drill.topic_id ?? '',
    drill.parent_question_id ?? '',
    drill.tags.join(' ')
  ]
    .join(' ')
    .toLowerCase()
    .includes(normalized)
}

function isDue(drill: VaultDrill) {
  if (!drill.next_due_at) return true
  return String(drill.next_due_at).slice(0, 10) <= new Date().toISOString().slice(0, 10)
}
