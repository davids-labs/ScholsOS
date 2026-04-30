import React from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Radar } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { AnalyticsSnapshot, DashboardSummary } from '@shared/types'

export default function Progress() {
  const analytics = useAsyncData(() => api.analytics.progress(), [])
  const dashboard = useAsyncData(() => api.analytics.dashboard(), [])
  const [tab, setTab] = React.useState<'overview' | 'weekly'>('overview')
  const [stopNote, setStopNote] = React.useState(() => window.localStorage.getItem('weekly-stop-note') ?? '')

  React.useEffect(() => {
    window.localStorage.setItem('weekly-stop-note', stopNote)
  }, [stopNote])

  if (analytics.loading || dashboard.loading) return <LoadingState />
  if (analytics.error) return <div className="page"><ErrorState message={analytics.error} /></div>
  if (dashboard.error) return <div className="page"><ErrorState message={dashboard.error} /></div>

  const data = analytics.data as AnalyticsSnapshot | null
  const summary = dashboard.data as DashboardSummary | null

  return (
    <section className="page">
      <PageHeader eyebrow="Analytics" title={tab === 'overview' ? 'Neglect and error concentration' : 'Weekly audit'}>
        <div className="flex gap-2">
          <button className={tab === 'overview' ? 'button-primary' : 'button'} onClick={() => setTab('overview')}>Analytics</button>
          <button className={tab === 'weekly' ? 'button-primary' : 'button'} onClick={() => setTab('weekly')}>Weekly Audit</button>
        </div>
      </PageHeader>

      {tab === 'weekly' ? (
        <section className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <AuditMetric label="Hours banked" value={`${round(summary?.focusedHoursThisWeek ?? 0, 1)}h`} target="63h" warn={summary?.focusedHoursThisWeek ? summary.focusedHoursThisWeek < 45 : false} />
            <AuditMetric label="Timed attempts" value={String(summary?.attemptsThisWeek ?? 0)} target="20" warn={(summary?.attemptsThisWeek ?? 0) < 20} />
            <AuditMetric label="Marked attempts" value={String(summary?.markedAttemptsThisWeek ?? 0)} target="14" warn={(summary?.markedAttemptsThisWeek ?? 0) < 14} />
            <AuditMetric label="Errors resolved" value={String(summary?.errorsResolvedThisWeek ?? 0)} target="12" warn={false} />
          </div>

          <div className="linear-card p-5">
            <div className="grid gap-3 text-[13px] text-ghost-300">
              <div>Most common error: <span className="text-ghost-100">{summary?.mostCommonErrorType ?? topError(data)}</span></div>
              <div>Weakest paper: <span className="text-ghost-100">{summary?.weakPaper?.label ?? 'Unknown'}</span></div>
              <div>Best block: <span className="text-ghost-100">{summary?.bestBlockSummary ?? bestBlock(summary)}</span></div>
              <div>Next week priority: <span className="text-ghost-100">{summary?.nextWeekPriority ?? nextPriority(summary, data)}</span></div>
            </div>
          </div>

          <div className="linear-card p-5">
            <div className="mb-2 text-sm font-semibold text-ghost-100">One thing to stop</div>
            <textarea
              className="input h-24"
              value={stopNote}
              onChange={(event) => setStopNote(event.target.value)}
              placeholder="Write the one thing to stop next week"
            />
          </div>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title="Neglected papers" icon={Radar}>
            {data?.neglectedPapers?.map((paper) => (
              <Link key={paper.paper_number} to={`/papers/${paper.paper_number}`} className="block rounded-md border border-ghost-800 bg-ghost-950 p-3 hover:border-ghost-700">
                <div className="text-sm font-medium text-ghost-100">{paper.label}</div>
                <div className="mt-1 text-[12px] text-ghost-500">{paper.neglected_days >= 999 ? 'Never attempted' : `${paper.neglected_days} days neglected`} / {paper.attempted} of {paper.questions} attempted</div>
              </Link>
            ))}
          </Panel>

          <Panel title="Error types" icon={BarChart3}>
            {data?.errorsByType?.map((item) => (
              <Bar key={item.error_type} label={item.error_type} value={item.count} max={max(data.errorsByType.map((row) => row.count))} />
            ))}
            {!data?.errorsByType?.length ? <Empty text="No error tallies yet." /> : null}
          </Panel>

          <Panel title="Error topics" icon={BarChart3}>
            {data?.errorsByTopic?.map((item) => (
              <Bar key={item.topic_id} label={item.topic_name} value={item.count} max={max(data.errorsByTopic.map((row) => row.count))} />
            ))}
            {!data?.errorsByTopic?.length ? <Empty text="No topic error concentration yet." /> : null}
          </Panel>

          <Panel title="Reattempt load" icon={Radar}>
            <div className="grid grid-cols-3 gap-2">
              <Metric label="Overdue" value={data?.reattemptLoad.overdue ?? 0} />
              <Metric label="Due today" value={data?.reattemptLoad.dueToday ?? 0} />
              <Metric label="High tally" value={data?.reattemptLoad.highTally ?? 0} />
            </div>
            <Link className="button-primary mt-4" to="/reattempts">Open Queue <kbd>R</kbd></Link>
          </Panel>
        </div>
      )}
    </section>
  )
}

function AuditMetric({ label, value, target, warn }: { label: string; value: string; target: string; warn: boolean }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-4">
      <div className="eyebrow">{label}</div>
      <div className={warn ? 'mt-1 text-2xl font-semibold text-amber-200' : 'mt-1 text-2xl font-semibold text-ghost-100'}>{value}</div>
      <div className="mt-1 text-[11px] text-ghost-500">Target {target}</div>
    </div>
  )
}

function topError(data: AnalyticsSnapshot | null) {
  const list = data?.errorsByType ?? []
  if (!list.length) return 'None logged'
  const sorted = [...list].sort((a, b) => b.count - a.count)
  return sorted[0]?.error_type ?? 'None logged'
}

function bestBlock(summary: DashboardSummary | null) {
  if (!summary?.recentActivity?.length) return 'No sessions logged'
  const recent = summary.recentActivity.find((item) => item.event_type?.includes('session'))
  return recent ? `${recent.title ?? 'Session'} (${recent.created_at.slice(0, 10)})` : 'No sessions logged'
}

function nextPriority(summary: DashboardSummary | null, data: AnalyticsSnapshot | null) {
  const weak = summary?.weakPaper?.label
  const error = topError(data)
  if (weak) return `${weak} + ${error}`
  return error
}

function round(value: number, digits: number) {
  const factor = Math.pow(10, digits)
  return Math.round(value * factor) / factor
}

function Panel({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <section className="linear-card p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ghost-100">
        <Icon size={16} />
        {title}
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[12px] text-ghost-400">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 rounded bg-ghost-800">
        <div className="h-2 rounded bg-red-300" style={{ width: `${Math.max(8, (value / max) * 100)}%` }} />
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="eyebrow">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-ghost-100">{value}</div>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-sm text-ghost-500">{text}</div>
}

function max(values: number[]) {
  return Math.max(1, ...values)
}
