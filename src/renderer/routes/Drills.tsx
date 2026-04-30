import React from 'react'
import { Zap } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { LatexText } from '../LatexText'
import type { DrillKillQueue, DrillKillQueueItem, DrillTopicStation } from '@shared/types'

type ViewMode = 'battle' | 'kill'

export default function Drills() {
  const stations = useAsyncData(() => api.drills.battleStations() as Promise<DrillTopicStation[]>, [])
  const killQueue = useAsyncData(() => api.drills.killQueue() as Promise<DrillKillQueue>, [])
  const [view, setView] = React.useState<ViewMode>('battle')
  const [status, setStatus] = React.useState('')
  const [showKillTest, setShowKillTest] = React.useState(false)

  if (stations.loading || killQueue.loading) return <LoadingState />
  if (stations.error) return <div className="page"><ErrorState message={stations.error} /></div>
  if (killQueue.error) return <div className="page"><ErrorState message={killQueue.error} /></div>

  const stationRows = (stations.data as DrillTopicStation[] | null) ?? []
  const queue = killQueue.data as DrillKillQueue | null
  const killTestItems = showKillTest ? (queue?.items ?? []).slice(0, 5) : []
  const groupedStations = groupStationsByPaper(stationRows)

  async function copyPrompt(topic: DrillTopicStation) {
    const prompt = `Generate 20 targeted drills for ${topic.topic_name}. Split into: 10 flash, 6 recall, 4 derivation. Return ONLY CSV with columns: prompt_latex,answer_latex,drill_type,difficulty.`
    await api.tools.copyToClipboard(prompt)
    setStatus(`Prompt copied for ${topic.topic_name}`)
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Drill Bank" title={view === 'battle' ? 'Battle Stations' : 'Kill Queue'}>
        <div className="flex flex-wrap items-center gap-2">
          <button className={view === 'battle' ? 'button-primary' : 'button'} onClick={() => setView('battle')}>Battle Stations</button>
          <button className={view === 'kill' ? 'button-primary' : 'button'} onClick={() => setView('kill')}>Kill Queue</button>
        </div>
      </PageHeader>

      {status ? <div className="mb-3 text-[12px] text-ghost-400">{status}</div> : null}

      {view === 'battle' ? (
        <section className="space-y-4">
          {groupedStations.map(([paperNumber, rows]) => (
            <details key={paperNumber} open className="rounded-md border border-ghost-800 bg-ghost-900">
              <summary className="flex cursor-pointer list-none items-center justify-between border-b border-ghost-800 px-4 py-3 text-[12px] uppercase text-ghost-500">
                <span>Paper {paperNumber}</span>
                <span className="font-mono text-[11px] text-ghost-500">{rows.length} topics</span>
              </summary>
              <div className="min-w-[960px]">
                <div className="grid grid-cols-[minmax(240px,1.4fr)_120px_120px_120px_120px_100px_120px] gap-3 border-b border-ghost-800 px-4 py-2 text-[11px] font-semibold uppercase text-ghost-500">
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
                  return (
                    <div key={station.topic_id} className="grid grid-cols-[minmax(240px,1.4fr)_120px_120px_120px_120px_100px_120px] items-center gap-3 border-b border-ghost-800 px-4 py-3 text-[13px] text-ghost-200 last:border-b-0 hover:bg-ghost-850">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-ghost-100">{station.topic_name}</div>
                        <div className="text-[11px] text-ghost-500">{station.topic_family ?? 'Unassigned'}</div>
                      </div>
                      <div className="font-mono text-[12px]">{station.flash_mastered}/{station.flash_total}</div>
                      <div className="font-mono text-[12px]">{station.recall_mastered}/{station.recall_total}</div>
                      <div className="font-mono text-[12px]">{station.derivation_mastered}/{station.derivation_total}</div>
                      <div><HealthDots score={station.health_score} /></div>
                      <div className={due > 0 ? 'font-mono text-[12px] text-amber-200' : 'font-mono text-[12px] text-ghost-500'}>{due}</div>
                      <div>
                        {station.needs_generation ? (
                          <button className="button" onClick={() => copyPrompt(station)}>Generate</button>
                        ) : (
                          <span className="text-[11px] text-ghost-500">Ready</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </details>
          ))}
          {!stationRows.length ? (
            <div className="grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
              Import drill_items.csv to populate battle stations.
            </div>
          ) : null}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="linear-card p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <Zap size={15} />
              Kill Queue — {queue?.total_due ?? 0} due today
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
                <KillQueueCard key={item.id} item={item} onResolve={killQueue.reload} />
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
                <KillQueueCard key={item.id} item={item} onResolve={killQueue.reload} />
              ))}
              {!queue?.items?.length ? (
                <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
                  Kill queue clear.
                </div>
              ) : null}
            </div>
          )}
        </section>
      )}
    </section>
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

function KillQueueCard({ item, onResolve }: { item: DrillKillQueueItem; onResolve: () => void }) {
  return (
    <div className="linear-card p-4">
      <div className="mb-2 flex items-center justify-between text-[12px] text-ghost-500">
        <span>{item.drill_type}</span>
        <span>{item.paper_number ? `P${item.paper_number}` : '—'}</span>
      </div>
      <div className="min-h-[64px] text-[13px] leading-5 text-ghost-200">
        <LatexText>{item.prompt}</LatexText>
      </div>
      <div className="mt-3 flex gap-1">
        {(['pass', 'shaky', 'fail'] as const).map((result) => (
          <button
            key={result}
            className={result === 'pass' ? 'button-primary flex-1 px-2' : 'button flex-1 px-2'}
            onClick={() => api.drills.submitResult(String(item.id), result).then(onResolve)}
          >
            {result}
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
