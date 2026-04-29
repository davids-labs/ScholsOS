import React from 'react'
import { AlertTriangle, Archive, CheckCircle2, Flame, Play, ShieldAlert, Timer, Wrench } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'

export default function Dashboard() {
  const { data, loading, error, reload } = useAsyncData(() => api.analytics.dashboard(), [])

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="My Day" title="What exact rep moves Schols forward?">
        <button className="button" onClick={() => api.backup.createSnapshot('manual').then(reload)}>
          <Archive size={14} />
          Backup
        </button>
        <button
          className="button-primary"
          onClick={() =>
            api.sessions
              .start({
                title: data?.nextAction ?? 'Deep Block',
                session_type: 'Deep Work',
                planned_duration_minutes: 50
              })
              .then(reload)
          }
        >
          <Play size={14} />
          Start Next Block
        </button>
        <button
          className="button"
          onClick={() =>
            api.sessions
              .start({
                title: 'Salvage Mode',
                session_type: 'Salvage Mode',
                planned_duration_minutes: 30,
                focus_strictness: 'soft',
                subtasks: [
                  { title: 'One due drill or formula recall', target_minutes: 5 },
                  { title: 'Review one open error and write the fix rule', target_minutes: 8 },
                  { title: 'Attempt one small sub-question', target_minutes: 12 },
                  { title: 'Log the output and choose tomorrow first task', target_minutes: 5 }
                ]
              })
              .then(reload)
          }
        >
          <Wrench size={14} />
          Salvage
        </button>
      </PageHeader>

      <div className="grid gap-4 2xl:grid-cols-[1.25fr_0.75fr]">
        <div className="panel overflow-hidden">
          <div className="border-b border-ghost-800 p-5">
            <div className="eyebrow">Next Action</div>
            <div className="mt-2 text-2xl font-semibold text-ghost-100">{data?.nextAction}</div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ghost-400">
              The dashboard is intentionally not a vanity page. Every number below should point back to an
              attempt, marked attempt, resolved error, reattempt, or drill.
            </p>
          </div>
          <div className="metric-grid p-4">
            <Metric icon={<ShieldAlert size={16} />} label="Due errors" value={data?.dueErrors ?? 0} tone="red" />
            <Metric icon={<Flame size={16} />} label="Due drills" value={data?.dueDrills ?? 0} tone="amber" />
            <Metric icon={<Timer size={16} />} label="Reattempts due" value={data?.reattemptsDue ?? 0} tone="blue" />
            <Metric
              icon={<CheckCircle2 size={16} />}
              label="Marked attempts"
              value={data?.markedAttemptsThisWeek ?? 0}
              tone="green"
            />
          </div>
          <div className="border-t border-ghost-850 p-4">
            <div className="mb-2 flex items-center justify-between text-[12px] text-ghost-400">
              <span>Daily focused-output progress</span>
              <span>{(data?.focusedHoursToday ?? 0).toFixed(1)} / {data?.dailyTargetHours ?? 12}h</span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-ghost-800">
              <div className="h-full bg-emerald-400" style={{ width: `${data?.dailyProgressPercent ?? 0}%` }} />
            </div>
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <AlertTriangle size={17} className="text-amber-300" />
            Weak Paper Monitor
          </div>
          <div className="mt-5">
            <div className="text-[34px] font-semibold text-ghost-100">{data?.weakPaper?.label ?? 'No paper yet'}</div>
            <div className="mt-1 text-sm text-ghost-400">{data?.weakPaper?.reason ?? 'Import papers and attempts to activate floor-risk tracking.'}</div>
            <div className="mt-4 h-2 overflow-hidden rounded bg-ghost-800">
              <div className="h-full bg-amber-400" style={{ width: `${data?.weakPaper?.health ?? 0}%` }} />
            </div>
            <div className="mt-2 text-[12px] text-ghost-500">Health {data?.weakPaper?.health ?? 0}/100</div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <div className="text-sm font-semibold text-ghost-100">Reattempt queue</div>
              <div className="text-[12px] text-ghost-500">Old errors become tomorrow&apos;s first work.</div>
            </div>
          </div>
          <div className="divide-y divide-ghost-850">
            {data?.reattemptQueue?.length ? (
              data.reattemptQueue.map((question) => (
                <div key={question.id} className="flex items-center gap-3 px-4 py-3 text-[13px]">
                  <span className="badge badge-muted">{question.priority ?? 'P2'}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-ghost-100">{question.title}</div>
                    <div className="text-[12px] text-ghost-500">P{question.paper_number ?? '-'} · due {question.retest_due_at ?? 'now'}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-10 text-center text-sm text-ghost-500">No retests due yet.</div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="text-sm font-semibold text-ghost-100">Recent activity</div>
              <div className="text-[12px] text-ghost-500">The evidence trail, not a diary.</div>
            </div>
          </div>
          <div className="divide-y divide-ghost-850">
            {data?.recentActivity?.length ? (
              data.recentActivity.map((event) => (
                <div key={event.id} className="px-4 py-3 text-[13px] text-ghost-300">
                  <span className="font-medium text-ghost-100">{event.event_type}</span>
                  <span className="ml-2 text-ghost-500">{event.entity_type}</span>
                </div>
              ))
            ) : (
              <div className="px-4 py-10 text-center text-sm text-ghost-500">No activity yet. Import a question and start the loop.</div>
            )}
          </div>
        </div>

        <div className="panel p-5">
          <div className="text-sm font-semibold text-ghost-100">Operational rule</div>
          <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-4 text-sm leading-6 text-ghost-300">
            A good day is not measured by hours alone. A good day creates timed attempts, marked attempts,
            logged errors, resolved errors, and a clearer first task for tomorrow.
          </div>
        </div>
      </div>
    </section>
  )
}

function Metric({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  const toneClass =
    tone === 'red'
      ? 'text-red-300'
      : tone === 'amber'
        ? 'text-amber-300'
        : tone === 'green'
          ? 'text-emerald-300'
          : 'text-sky-300'
  return (
    <div className="metric">
      <div className={`metric-label ${toneClass}`}>
        {icon}
        {label}
      </div>
      <div className="metric-value">{value}</div>
    </div>
  )
}
