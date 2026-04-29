import React from 'react'
import { Check, Pause, Play, Square } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, QuickCreate, StatusBadge } from '../components'
import { Session } from '@shared/types'

export default function Sessions() {
  const { data, loading, error, reload } = useAsyncData(() => api.entities.list<Session>('sessions'), [])
  const active = data?.find((session) => session.status === 'active' || session.status === 'paused')
  const [nowMs, setNowMs] = React.useState(Date.now())
  const alertedRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const timerState = React.useMemo(() => {
    if (!active?.started_at) return null
    const targetSeconds = Math.max(60, Number(active.planned_duration_minutes ?? 50) * 60)
    const started = new Date(active.started_at).getTime()
    const elapsedSeconds = active.status === 'paused' && active.paused_at
      ? Math.max(0, Math.round((new Date(active.paused_at).getTime() - started) / 1000))
      : Math.max(0, Math.round((nowMs - started) / 1000))
    const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds)
    return {
      targetSeconds,
      elapsedSeconds,
      remainingSeconds,
      progress: Math.min(100, Math.round((elapsedSeconds / targetSeconds) * 100)),
      overrun: elapsedSeconds > targetSeconds
    }
  }, [active?.id, active?.started_at, active?.paused_at, active?.planned_duration_minutes, active?.status, nowMs])

  React.useEffect(() => {
    if (!active || !timerState || !timerState.overrun || alertedRef.current === active.id) return
    alertedRef.current = active.id
    try {
      const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextCtor) return
      const context = new AudioContextCtor()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.frequency.value = 880
      gain.gain.value = 0.035
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.25)
    } catch {
      // Audio can be blocked until user gesture; the red timer state is the reliable fallback.
    }
  }, [active, timerState])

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
          {timerState ? (
            <div className="mt-5 rounded-md border border-ghost-800 bg-ghost-950 p-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="eyebrow">{timerState.overrun ? 'Overrun' : active?.status === 'paused' ? 'Paused' : 'Time left'}</div>
                  <div className={timerState.overrun ? 'mt-1 text-[42px] font-semibold text-red-300' : 'mt-1 text-[42px] font-semibold text-ghost-100'}>
                    {formatSeconds(timerState.overrun ? timerState.elapsedSeconds - timerState.targetSeconds : timerState.remainingSeconds)}
                  </div>
                </div>
                <div className="text-right text-[12px] text-ghost-500">
                  <div>Elapsed {formatSeconds(timerState.elapsedSeconds)}</div>
                  <div>Target {formatSeconds(timerState.targetSeconds)}</div>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-ghost-800">
                <div className={timerState.overrun ? 'h-full bg-red-400' : 'h-full bg-emerald-400'} style={{ width: `${timerState.progress}%` }} />
              </div>
            </div>
          ) : null}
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

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
