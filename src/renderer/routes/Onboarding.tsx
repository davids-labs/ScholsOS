import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ClipboardCopy, FolderOpen, Play, Upload } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { DashboardSummary, Question } from '@shared/types'

type Step = {
  title: string
  detail: string
  done: boolean
  action: string
  run: () => Promise<unknown>
}

export default function Onboarding() {
  const navigate = useNavigate()
  const workspace = useAsyncData(() => api.workspace.get(), [])
  const questions = useAsyncData(() => api.entities.list<Question>('questions'), [])
  const dashboard = useAsyncData(() => api.analytics.dashboard(), [])
  const [message, setMessage] = React.useState('Ready')

  const summary = dashboard.data as DashboardSummary | null
  const steps = React.useMemo<Step[]>(() => {
    const hasQuestion = Boolean(questions.data?.length)
    const hasAttempt = Number(summary?.attemptsThisWeek ?? 0) > 0
    const hasRetest = Number(summary?.reattemptsDue ?? 0) > 0 || Number(summary?.dueErrors ?? 0) > 0
    const hasBackup = Boolean(workspace.data?.last_backup_at)

    return [
      {
        title: 'Workspace is live',
        detail: workspace.data?.path ?? 'Create the local workspace and templates.',
        done: Boolean(workspace.data?.path),
        action: 'Create default workspace',
        run: () => api.workspace.createDefault().then(() => workspace.reload())
      },
      {
        title: 'Copy the global import schema',
        detail: 'Use this as the master sheet, then split rows into topics, questions, and materials.',
        done: hasQuestion,
        action: 'Copy schema',
        run: async () => {
          const template = await api.imports.templateContent('global_import_schema.csv')
          await navigator.clipboard.writeText(template.content)
          setMessage('Copied global_import_schema.csv')
        }
      },
      {
        title: 'Import or create first questions',
        detail: 'Questions need paper/year/number plus topic tags or a primary topic id.',
        done: hasQuestion,
        action: 'Copy questions template',
        run: async () => {
          const template = await api.imports.templateContent('questions.csv')
          await navigator.clipboard.writeText(template.content)
          setMessage('Copied questions.csv')
        }
      },
      {
        title: 'Run one timed attempt',
        detail: 'A valid study hour needs task, timer, and output.',
        done: hasAttempt,
        action: 'Start sample block',
        run: () =>
          api.sessions.start({
            title: 'First Schols timed attempt',
            session_type: 'Timed Attempt',
            planned_duration_minutes: 25,
            focus_strictness: 'strict'
          })
      },
      {
        title: 'Create repair evidence',
        detail: 'Log at least one real error so the app can schedule a retest.',
        done: hasRetest,
        action: 'Open Error Ledger',
        run: async () => {
          navigate('/errors')
        }
      },
      {
        title: 'Export a backup',
        detail: workspace.data?.last_backup_at ? `Last backup: ${workspace.data.last_backup_at}` : 'Back up before relying on the workspace.',
        done: hasBackup,
        action: 'Create snapshot',
        run: () => api.backup.createSnapshot('manual').then(() => workspace.reload())
      }
    ]
  }, [navigate, questions.data?.length, summary?.attemptsThisWeek, summary?.dueErrors, summary?.reattemptsDue, workspace.data?.last_backup_at, workspace.data?.path])

  async function runStep(step: Step) {
    setMessage(`Running: ${step.title}`)
    await step.run()
    await Promise.all([workspace.reload(), questions.reload(), dashboard.reload()])
    setMessage(`Done: ${step.title}`)
  }

  if (workspace.loading || questions.loading || dashboard.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Onboarding" title="First hour setup">
        <button className="button" onClick={() => api.workspace.reveal()}>
          <FolderOpen size={14} />
          Reveal Workspace
        </button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <div className="text-sm font-semibold text-ghost-100">Field checklist</div>
              <div className="mt-1 text-[12px] text-ghost-500">Set up enough to start real work, then get out of setup mode.</div>
            </div>
          </div>
          <div className="divide-y divide-ghost-800">
            {steps.map((step) => (
              <div key={step.title} className="flex flex-wrap items-center gap-3 p-4">
                <div className={step.done ? 'grid h-7 w-7 place-items-center rounded-md bg-emerald-500/15 text-emerald-200' : 'grid h-7 w-7 place-items-center rounded-md bg-ghost-800 text-ghost-500'}>
                  <CheckCircle2 size={16} />
                </div>
                <div className="min-w-[220px] flex-1">
                  <div className="text-sm font-medium text-ghost-100">{step.title}</div>
                  <div className="mt-1 text-[12px] text-ghost-500">{step.detail}</div>
                </div>
                <button className={step.done ? 'button' : 'button-primary'} onClick={() => runStep(step)}>
                  {step.action.includes('Copy') ? <ClipboardCopy size={14} /> : step.action.includes('Start') ? <Play size={14} /> : <Upload size={14} />}
                  {step.action}
                </button>
              </div>
            ))}
          </div>
        </div>

        <aside className="panel p-5">
          <div className="text-sm font-semibold text-ghost-100">Import rule</div>
          <p className="mt-3 text-sm leading-6 text-ghost-400">
            Use `primary_topic_id` for exact links. Use `topic_family`, `topic_tags`, and `technique_tags` for broad retrieval and weak-node analytics.
          </p>
          <div className="mt-4 rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] leading-5 text-ghost-400">
            Topic detail now shows questions related by exact topic id, family, topic tags, and overlapping techniques.
          </div>
          <div className="mt-4 text-[12px] text-ghost-500">{message}</div>
        </aside>
      </div>
    </section>
  )
}
