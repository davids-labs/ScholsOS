import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, Layers, ListRestart, Radar } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ActiveWork, AnalyticsSnapshot, DashboardSummary, PlanBlock, ReattemptItem } from '@shared/types'

export default function Dashboard() {
  const analytics = useAsyncData(() => api.analytics.progress(), [])
  const summary = useAsyncData(() => api.analytics.dashboard(), [])
  const reattempts = useAsyncData(() => api.reattempts.list(), [])
  const active = useAsyncData(() => api.activeWork.get(), [])
  const plan = useAsyncData(() => api.plan.listBlocks(todayRange()), [])

  if (analytics.loading || summary.loading || reattempts.loading || active.loading || plan.loading) return <LoadingState />
  if (analytics.error) return <div className="page"><ErrorState message={analytics.error} /></div>
  if (summary.error) return <div className="page"><ErrorState message={summary.error} /></div>

  const snapshot = analytics.data as AnalyticsSnapshot | null
  const dashboard = summary.data as DashboardSummary | null
  const queue = (reattempts.data as ReattemptItem[] | null) ?? []
  const activeWork = active.data as ActiveWork | null
  const blocks = (plan.data as PlanBlock[] | null) ?? []
  const currentBlock = blocks.find((block) => isNow(block))

  return (
    <section className="page">
      <PageHeader eyebrow="Arena" title="The War Room">
        <Link className="button-primary" to="/questions">
          Launch <kbd>Q</kbd>
        </Link>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <main className="space-y-4">
          <section className="linear-card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="chrome-label">Next Action</div>
              <Link className="button-ghost" to="/calendar">
                Calendar <kbd>C</kbd>
              </Link>
            </div>
            <div className="mb-3 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm font-medium text-ghost-100">
              {dashboard?.nextAction ?? 'Import questions and start the first timed attempt'}
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {blocks.slice(0, 3).map((block) => (
                <TimelineBlock key={block.id} block={block} active={currentBlock?.id === block.id} />
              ))}
              {!blocks.length ? (
                <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500 md:col-span-3">
                  No blocks scheduled.
                </div>
              ) : null}
            </div>
          </section>

          <section className="linear-card p-5">
            <div className="chrome-label">Active Work</div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
              <div>
                <div className="text-xl font-semibold text-ghost-100">
                  {activeWork?.question
                    ? `Q${activeWork.question.question_number}${activeWork.question.subquestion ?? ''}`
                    : currentBlock?.title ?? 'No active mission'}
                </div>
                <div className="mt-2 line-clamp-2 text-sm leading-6 text-ghost-500">
                  {activeWork?.question?.clean_latex || activeWork?.session?.title || currentBlock?.linked_type || 'Pick one sharp target and start the timer.'}
                </div>
              </div>
              <div className="flex items-end justify-start lg:justify-end">
                {activeWork?.question ? (
                  <Link className="button-primary" to={`/questions/${activeWork.question.id}`}>
                    Re-enter <kbd>Enter</kbd>
                  </Link>
                ) : (
                  <Link className="button" to="/reattempts">
                    Queue <kbd>R</kbd>
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="grid gap-3 md:grid-cols-3">
            <Fact label="Valid Hours Today" value={Math.round((dashboard?.focusedHoursToday ?? 0) * 10) / 10} values={[dashboard?.focusedHoursToday ?? 0, dashboard?.dailyTargetHours ?? 12]} />
            <Fact label="Due Errors" value={dashboard?.dueErrors ?? 0} values={[dashboard?.dueErrors ?? 0, dashboard?.openAwardKillers ?? 0]} />
            <Fact label="Due Reattempts" value={dashboard?.reattemptsDue ?? queue.length} values={[queue.length, snapshot?.reattemptLoad?.overdue ?? 0, snapshot?.reattemptLoad?.dueToday ?? 0]} />
          </section>

          <section className="linear-card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="chrome-label">Paper Health</div>
              {dashboard?.weakPaper ? <span className="text-[12px] text-ghost-500">weak: {dashboard.weakPaper.label}</span> : null}
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {(dashboard?.paperHealth ?? []).map((paper) => (
                <Link key={paper.paper_number} to={`/papers/${paper.paper_number}`} className="rounded-md border border-ghost-800 bg-ghost-950 p-3 hover:border-ghost-700">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-ghost-100">{paper.label}</span>
                    <span className="font-mono text-[12px] text-ghost-400">{paper.health}%</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded bg-ghost-800">
                    <div className="h-1.5 rounded bg-linear-blue" style={{ width: `${paper.health}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-ghost-500">{paper.reason}</div>
                </Link>
              ))}
              {!dashboard?.paperHealth?.length ? <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500 md:col-span-3">No paper health yet.</div> : null}
            </div>
          </section>

          <section className="grid gap-3 md:grid-cols-4">
            <MissionLink icon={BookOpen} label="Papers" to="/papers" shortcut="P" />
            <MissionLink icon={Layers} label="Topics" to="/topics" shortcut="T" />
            <MissionLink icon={ListRestart} label="Reattempts" to="/reattempts" shortcut="R" />
            <MissionLink icon={CalendarDays} label="Plan" to="/calendar" shortcut="C" />
          </section>
        </main>

        <aside className="linear-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <Radar size={15} className="text-ghost-500" />
            <div className="chrome-label">Neglected Radar</div>
          </div>
          <div className="space-y-2">
            {snapshot?.neglectedTopics?.slice(0, 7).map((topic) => (
              <HeatRow
                key={topic.topic_id}
                title={topic.topic_name}
                days={topic.neglected_days}
                detail={`${topic.attempted}/${topic.questions} attempted`}
              />
            ))}
            {!snapshot?.neglectedTopics?.length
              ? snapshot?.neglectedPapers?.slice(0, 7).map((paper) => (
                  <HeatRow
                    key={paper.paper_number}
                    title={paper.label}
                    days={paper.neglected_days}
                    detail={`${paper.attempted}/${paper.questions} attempted`}
                  />
                ))
              : null}
            {!snapshot?.neglectedTopics?.length && !snapshot?.neglectedPapers?.length ? (
              <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">
                Import attempts to light the radar.
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </section>
  )
}

function MissionLink({
  icon: Icon,
  label,
  to,
  shortcut
}: {
  icon: React.ElementType
  label: string
  to: string
  shortcut: string
}) {
  return (
    <Link to={to} className="linear-card flex h-16 items-center gap-3 px-4">
      <Icon size={17} className="text-ghost-500" />
      <span className="text-sm font-medium text-ghost-100">{label}</span>
      <kbd className="ml-auto">{shortcut}</kbd>
    </Link>
  )
}

function TimelineBlock({ block, active }: { block: PlanBlock; active: boolean }) {
  return (
    <div className={['rounded-md border p-3', active ? 'border-linear-blue bg-linear-blue/20' : 'border-ghost-800 bg-ghost-950'].join(' ')}>
      <div className="text-[12px] font-semibold text-ghost-100">{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</div>
      <div className="mt-1 truncate text-[12px] text-ghost-500">{block.title}</div>
    </div>
  )
}

function HeatRow({ title, days, detail }: { title: string; days: number; detail: string }) {
  const hot = days >= 8 || days >= 999
  return (
    <div className="grid grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <span className={hot ? 'h-2.5 w-2.5 rounded-full bg-linear-red' : 'h-2.5 w-2.5 rounded-full bg-ghost-700'} />
      <div className="min-w-0">
        <div className="truncate text-[13px] font-medium text-ghost-100">{title}</div>
        <div className="mt-1 text-[11px] text-ghost-500">{detail}</div>
      </div>
      <div className={hot ? 'font-mono text-[12px] text-red-200' : 'font-mono text-[12px] text-ghost-500'}>
        {days >= 999 ? 'never' : `${days}d`}
      </div>
    </div>
  )
}

function Fact({ label, value, values }: { label: string; value: number; values: number[] }) {
  return (
    <div className="linear-card p-4">
      <div className="chrome-label">{label}</div>
      <div className="mt-2 text-3xl font-semibold tabular-nums text-ghost-100">{value}</div>
      <Sparkline values={values} />
    </div>
  )
}

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values)
  return (
    <div className="mt-4 flex h-8 items-end gap-1">
      {values.slice(-10).map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="w-full rounded-sm bg-ghost-700"
          style={{ height: `${Math.max(12, (value / max) * 32)}px` }}
        />
      ))}
    </div>
  )
}

function todayRange() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start_at: start.toISOString(), end_at: end.toISOString() }
}

function isNow(block: PlanBlock) {
  const now = Date.now()
  return now >= new Date(block.start_at).getTime() && now <= new Date(block.end_at).getTime()
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
