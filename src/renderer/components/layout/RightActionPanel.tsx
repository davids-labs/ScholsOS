import React from 'react'
import { ChevronLeft, ChevronRight, Clock, ListChecks, Pause, Play, Square, Upload, XCircle } from 'lucide-react'
import { api, useAsyncData } from '../../api'
import type { ActiveWork, ErrorType, PlanBlock, ReattemptItem } from '@shared/types'

const ERROR_TYPES: ErrorType[] = ['concept', 'setup', 'algebra', 'memory', 'speed', 'misread', 'units', 'blanked']

export function RightActionPanel({
  collapsed,
  onToggle
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const active = useAsyncData(() => api.activeWork.get(), [])
  const plan = useAsyncData(() => api.plan.listBlocks(todayRange()), [])
  const reattempts = useAsyncData(() => api.reattempts.list(), [])
  const [nowMs, setNowMs] = React.useState(Date.now())
  const activeWork = active.data as ActiveWork | null
  const session = activeWork?.session ?? null
  const question = activeWork?.question ?? null
  const elapsedSeconds = React.useMemo(() => {
    if (!session?.started_at) return session?.elapsed_seconds ?? 0
    if (session.status === 'paused') return session.elapsed_seconds ?? 0
    return Math.max(0, Math.floor((nowMs - new Date(session.started_at).getTime()) / 1000))
  }, [nowMs, session?.elapsed_seconds, session?.started_at, session?.status])

  React.useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  React.useEffect(() => {
    const reload = () => {
      active.reload().catch(() => undefined)
      plan.reload().catch(() => undefined)
      reattempts.reload().catch(() => undefined)
    }
    window.addEventListener('schols-active-work-changed', reload)
    return () => window.removeEventListener('schols-active-work-changed', reload)
  }, [active, plan, reattempts])

  if (collapsed) {
    return (
      <aside className="action-panel action-panel-collapsed">
        <button className="icon-button mt-3" onClick={onToggle} aria-label="Expand action panel">
          <ChevronLeft size={15} />
        </button>
        <CompactPill title="Timer" value={session ? formatSeconds(elapsedSeconds) : '--'} />
        <CompactPill title="Plan" value={String(plan.data?.length ?? 0)} />
        <CompactPill title="Queue" value={String((reattempts.data as ReattemptItem[] | null)?.length ?? 0)} />
      </aside>
    )
  }

  return (
    <aside className="action-panel">
      <div className="flex h-14 items-center justify-between border-b border-ghost-800 px-4">
        <div>
          <div className="text-sm font-semibold text-ghost-100">Action Panel</div>
          <div className="text-[11px] text-ghost-500">timer, plan, quick tally</div>
        </div>
        <button className="icon-button" onClick={onToggle} aria-label="Collapse action panel">
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="space-y-4 overflow-auto p-4">
        <section className="rounded-lg border border-ghost-800 bg-ghost-950 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <Clock size={15} />
            Now
          </div>
          <div className="text-[12px] text-ghost-500">{question ? `${question.source_ref ?? 'Question'} / Q${question.question_number}${question.subquestion ?? ''}` : 'No active question'}</div>
          <div className="mt-2 line-clamp-2 text-sm font-medium text-ghost-100">{question?.clean_latex || session?.title || 'Open a question and start the timer.'}</div>
          <div className="mt-4 text-[36px] font-semibold text-ghost-100">{session ? formatSeconds(elapsedSeconds) : '00:00'}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {session?.status === 'paused' ? (
              <button className="button-primary" onClick={() => api.activeWork.resume().then(active.reload)}>
                <Play size={14} />
                Resume
              </button>
            ) : session ? (
              <button className="button" onClick={() => api.activeWork.pause().then(active.reload)}>
                <Pause size={14} />
                Pause
              </button>
            ) : null}
            {session ? (
              <>
                <button className="button-primary" onClick={() => api.activeWork.complete().then(active.reload)}>
                  <Square size={14} />
                  Complete
                </button>
                <button className="button-danger" onClick={() => api.activeWork.abandon().then(active.reload)}>
                  <XCircle size={14} />
                  Abandon
                </button>
              </>
            ) : null}
          </div>
        </section>

        <section className="rounded-lg border border-ghost-800 bg-ghost-950 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <ListChecks size={15} />
            Today
          </div>
          <div className="space-y-2">
            {(plan.data as PlanBlock[] | null)?.slice(0, 5).map((block) => (
              <div key={block.id} className="rounded-md border border-ghost-800 bg-ghost-900 p-2">
                <div className="text-[12px] font-medium text-ghost-200">{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</div>
                <div className="mt-1 text-[12px] text-ghost-500">{block.title}</div>
              </div>
            ))}
            {!plan.data?.length ? <div className="text-[12px] text-ghost-500">No blocks planned. Calendar stays optional.</div> : null}
          </div>
        </section>

        <section className="rounded-lg border border-ghost-800 bg-ghost-950 p-4">
          <div className="mb-3 text-sm font-semibold text-ghost-100">Quick tally</div>
          <QuickErrorForm
            disabled={!question}
            onSave={async (payload) => {
              if (!question) return
              await api.errors.tally({ ...payload, question_id: question.id, topic_id: question.topic_id })
              await Promise.all([reattempts.reload(), active.reload()])
            }}
          />
          <button
            className="button mt-3 w-full"
            disabled={!question || !session}
            onClick={async () => {
              const attempt = await api.attempts.create({
                question_id: question?.id,
                result: 'shaky',
                duration_seconds: elapsedSeconds,
                comment: 'Screenshot uploaded before final result'
              }) as { id?: string }
              await api.attempts.attachScreenshot({ attempt_id: attempt.id, question_id: question?.id })
            }}
          >
            <Upload size={14} />
            Upload attempt screenshot
          </button>
        </section>
      </div>
    </aside>
  )
}

function QuickErrorForm({
  disabled,
  onSave
}: {
  disabled?: boolean
  onSave: (payload: { error_type: ErrorType; comment: string; reattempt_due_at?: string }) => Promise<void>
}) {
  const [errorType, setErrorType] = React.useState<ErrorType>('concept')
  const [comment, setComment] = React.useState('')
  const [due, setDue] = React.useState('tomorrow')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!comment.trim()) return
    await onSave({ error_type: errorType, comment: comment.trim(), reattempt_due_at: dueDate(due) })
    setComment('')
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <select className="select w-full" value={errorType} onChange={(event) => setErrorType(event.target.value as ErrorType)} disabled={disabled}>
        {ERROR_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
      </select>
      <input className="input w-full" placeholder="one-line error" value={comment} onChange={(event) => setComment(event.target.value)} disabled={disabled} />
      <select className="select w-full" value={due} onChange={(event) => setDue(event.target.value)} disabled={disabled}>
        <option value="">No reattempt</option>
        <option value="today">Today</option>
        <option value="tomorrow">Tomorrow</option>
        <option value="3">3 days</option>
        <option value="7">1 week</option>
      </select>
      <button className="button-primary w-full" type="submit" disabled={disabled}>Save tally</button>
    </form>
  )
}

function CompactPill({ title, value }: { title: string; value: string }) {
  return (
    <div className="mt-3 grid min-h-12 place-items-center rounded-md border border-ghost-800 bg-ghost-950 px-1 text-center">
      <div className="text-[10px] text-ghost-500">{title}</div>
      <div className="text-[11px] font-semibold text-ghost-100">{value}</div>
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

function dueDate(value: string) {
  if (!value) return undefined
  const date = new Date()
  if (value === 'tomorrow') date.setDate(date.getDate() + 1)
  if (value === '3') date.setDate(date.getDate() + 3)
  if (value === '7') date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
