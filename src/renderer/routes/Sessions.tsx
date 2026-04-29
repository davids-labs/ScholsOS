import React from 'react'
import { Check, Pause, Play, Square } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, QuickCreate, StatusBadge } from '../components'
import { Session } from '@shared/types'

export default function Sessions() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<Session>('sessions'), [])
  const active = data?.find((session) => session.status === 'active' || session.status === 'paused')

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Now Playing" title="Timed sessions and split tracking">
        <QuickCreate
          title="New Session"
          fields={[
            { name: 'title', label: 'Goal title', placeholder: 'Attempt 2021 P3 Q2 and log errors' },
            { name: 'session_type', label: 'Type', type: 'select', options: ['Deep Work', 'Paper Simulation', 'Drill Block', 'Error Review', 'Derivation Practice', 'Salvage Mode'] },
            { name: 'planned_duration_minutes', label: 'Planned minutes', type: 'number' },
            { name: 'focus_strictness', label: 'Focus', type: 'select', options: ['off', 'soft', 'strict', 'nuclear'] }
          ]}
          onSubmit={async (values) => {
            await api.sessions.start(values)
            await reload()
          }}
        />
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <div className="panel p-5">
          <div className="eyebrow">Active block</div>
          <div className="mt-2 text-2xl font-semibold text-ghost-100">{active?.title ?? 'No active timer'}</div>
          <div className="mt-3 text-sm text-ghost-400">
            Timer state is persisted in the session/subtask records. If the app closes, reopen and resume or mark interrupted.
          </div>
          <div className="mt-5 flex gap-2">
            {active?.status === 'paused' ? (
              <button className="button-primary" onClick={() => api.sessions.resume(active.id).then(reload)}>
                <Play size={14} /> Resume
              </button>
            ) : active ? (
              <button className="button" onClick={() => api.sessions.pause(active.id).then(reload)}>
                <Pause size={14} /> Pause
              </button>
            ) : null}
            {active ? (
              <button className="button-primary" onClick={() => api.sessions.complete(active.id, 'Completed from Now Playing').then(reload)}>
                <Check size={14} /> Complete
              </button>
            ) : null}
            {active ? (
              <button className="button-danger" onClick={() => api.sessions.abandon(active.id, 'Abandoned manually').then(reload)}>
                <Square size={14} /> Abandon
              </button>
            ) : null}
          </div>
        </div>

        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div className="text-sm font-semibold text-ghost-100">Session history</div>
          </div>
          <table className="dense-table">
            <thead>
              <tr>
                <th>Session</th>
                <th>Type</th>
                <th>Status</th>
                <th>Minutes</th>
              </tr>
            </thead>
            <tbody>
              {(data ?? []).map((session) => (
                <tr key={session.id}>
                  <td className="font-medium text-ghost-100">{session.title}</td>
                  <td>{session.session_type}</td>
                  <td><StatusBadge status={session.status} /></td>
                  <td>{session.actual_duration_minutes ?? session.planned_duration_minutes ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
