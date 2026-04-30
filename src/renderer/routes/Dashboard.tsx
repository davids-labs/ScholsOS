import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, Layers, ListRestart, Play, Radar } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { AnalyticsSnapshot, ReattemptItem } from '@shared/types'

export default function Dashboard() {
  const analytics = useAsyncData(() => api.analytics.progress(), [])
  const reattempts = useAsyncData(() => api.reattempts.list(), [])

  if (analytics.loading || reattempts.loading) return <LoadingState />
  if (analytics.error) return <div className="page"><ErrorState message={analytics.error} /></div>

  const snapshot = analytics.data as AnalyticsSnapshot | null
  const queue = (reattempts.data as ReattemptItem[] | null) ?? []

  return (
    <section className="page">
      <PageHeader eyebrow="Arena" title="Choose the next study move" />

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-3 md:grid-cols-2">
          <MissionCard icon={Play} title="Continue Timer" to="/questions" detail="Open a question and start the right-panel timer." />
          <MissionCard icon={BookOpen} title="Open Papers" to="/papers" detail="Browse by paper, subject, source, year, then question." />
          <MissionCard icon={Layers} title="Start Topic Queue" to="/topics" detail="Pick a topic battle station and work through linked questions." />
          <MissionCard icon={ListRestart} title="Review Reattempts" to="/reattempts" detail={`${queue.length} questions need another pass.`} />
          <MissionCard icon={CalendarDays} title="Open Calendar" to="/calendar" detail="Plan blocks only when it helps you study." />
        </div>

        <aside className="panel p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <Radar size={16} />
            Neglected radar
          </div>
          <div className="space-y-2">
            {snapshot?.neglectedPapers?.slice(0, 4).map((paper) => (
              <div key={paper.paper_number} className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
                <div className="text-[13px] font-medium text-ghost-100">{paper.label}</div>
                <div className="mt-1 text-[12px] text-ghost-500">
                  {paper.neglected_days >= 999 ? 'Never attempted' : `${paper.neglected_days} days since attempt`} / {paper.attempted} of {paper.questions} attempted
                </div>
              </div>
            ))}
            {!snapshot?.neglectedPapers?.length ? <div className="text-sm text-ghost-500">Import papers and questions to light up radar.</div> : null}
          </div>
        </aside>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Fact label="Attempts today" value={todayAttemptCount(snapshot)} />
        <Fact label="Recent errors" value={snapshot?.recentErrors?.length ?? 0} />
        <Fact label="Due reattempts" value={queue.length} />
      </div>
    </section>
  )
}

function MissionCard({
  icon: Icon,
  title,
  detail,
  to
}: {
  icon: React.ElementType
  title: string
  detail: string
  to: string
}) {
  return (
    <Link to={to} className="rounded-lg border border-ghost-800 bg-ghost-900 p-5 transition hover:border-ghost-700 hover:bg-ghost-850">
      <Icon size={20} className="text-ghost-400" />
      <div className="mt-4 text-lg font-semibold text-ghost-100">{title}</div>
      <div className="mt-2 text-sm leading-6 text-ghost-400">{detail}</div>
    </Link>
  )
}

function Fact({ label, value }: { label: string; value: number }) {
  return (
    <div className="panel p-4">
      <div className="eyebrow">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function todayAttemptCount(snapshot: AnalyticsSnapshot | null) {
  const today = new Date().toISOString().slice(0, 10)
  const row = snapshot?.attemptsByDay?.find((item) => item.date === today)
  if (!row) return 0
  return row.solved + row.shaky + row.failed + row.abandoned
}
