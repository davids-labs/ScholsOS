import React from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Radar } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { AnalyticsSnapshot } from '@shared/types'

export default function Progress() {
  const analytics = useAsyncData(() => api.analytics.progress(), [])

  if (analytics.loading) return <LoadingState />
  if (analytics.error) return <div className="page"><ErrorState message={analytics.error} /></div>

  const data = analytics.data as AnalyticsSnapshot | null

  return (
    <section className="page">
      <PageHeader eyebrow="Analytics" title="Neglect and error concentration" />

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
    </section>
  )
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
