import React from 'react'
import { Archive, CheckCircle2, GitBranch, ShieldCheck, Terminal, Wrench } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, StatusBadge } from '../components'

const planRows = [
  ['00', 'Full Integration Commander', 'Build law and repo lock doctrine', 'In repo'],
  ['01', 'Foundation Kernel', 'Workspace, persistence, typed IPC, shell', 'Field usable'],
  ['02', 'Linear Object Model/UI', 'Status, priority, activity, command menu', 'Field usable'],
  ['03', 'Import/Triage/Materials', 'CSV/JSON imports, templates, backups, material vault', 'Field usable'],
  ['04', 'Study Graph/Proof Layer', 'Papers, questions, topics, derivations, LaTeX', 'Field usable'],
  ['05', 'Execution Loop', 'Timer, attempts, marking, errors, retests, next action', 'Minimum lock'],
  ['06', 'Review Engine/AI Handoffs', 'Drills, repair queue, AI artifacts without API calls', 'Operational'],
  ['07', 'Backup/Event Replay/Sync', 'Snapshots, JSONL events, Git sync scaffold', 'Operational'],
  ['08', 'Repo Lock/Field Release', 'QA, release docs, focus safety, freeze checklist', 'In progress']
] as const

const lockChecklist = [
  'Open app and see next task in under 60 seconds',
  'Import or create tagged LaTeX questions',
  'Start a timed attempt linked to a session',
  'Mark the attempt and preserve contamination flags',
  'Log at least one error and auto-schedule retest',
  'See due retests on dashboard and queue',
  'Run Morning Kill Test from due drills',
  'Create manual backup before leaving the build',
  'Sync workspace events or export JSON backup',
  'Read known limitations before repo freeze'
]

export default function Codebase() {
  const workspace = useAsyncData(() => api.workspace.get(), [])
  const dashboard = useAsyncData(() => api.analytics.dashboard(), [])
  const sync = useAsyncData(() => api.sync.status(), [])
  const [report, setReport] = React.useState<unknown>(null)

  if (workspace.loading || dashboard.loading || sync.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Field Release" title="Codebase panel and repo-lock control">
        <button className="button" onClick={() => api.sync.run().then(setReport)}>
          <GitBranch size={14} />
          Sync Now
        </button>
        <button className="button-primary" onClick={() => api.backup.createSnapshot('manual-field-release').then(setReport)}>
          <Archive size={14} />
          Final Backup
        </button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel overflow-hidden">
          <div className="panel-header">
            <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
              <Terminal size={16} />
              Plan stack status
            </div>
          </div>
          <table className="dense-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Name</th>
                <th>Purpose</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {planRows.map(([id, name, purpose, state]) => (
                <tr key={id}>
                  <td className="font-mono text-[12px] text-ghost-400">PLAN_{id}</td>
                  <td className="font-medium text-ghost-100">{name}</td>
                  <td>{purpose}</td>
                  <td><StatusBadge status={state} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <ShieldCheck size={16} />
            Lock readiness
          </div>
          <div className="mt-4 grid gap-2">
            {lockChecklist.map((item) => (
              <div key={item} className="flex items-start gap-2 rounded-md border border-ghost-800 bg-ghost-950 px-3 py-2 text-[13px] text-ghost-300">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
            <Wrench size={16} />
            Diagnostics
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Diag label="Workspace" value={workspace.data?.path ?? '-'} />
            <Diag label="Storage" value={workspace.data?.storage_mode ?? '-'} />
            <Diag label="Device" value={workspace.data?.device_id ?? '-'} />
            <Diag label="Git remote" value={(sync.data as { remote?: string | null } | null)?.remote ?? 'not configured'} />
            <Diag label="Next action" value={dashboard.data?.nextAction ?? '-'} />
            <Diag label="Daily progress" value={`${dashboard.data?.dailyProgressPercent ?? 0}% of 12h`} />
          </div>
        </div>

        <div className="panel p-5">
          <div className="text-sm font-semibold text-ghost-100">Last release action</div>
          <pre className="mt-4 max-h-[280px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-400">
            {report ? JSON.stringify(report, null, 2) : 'Run a backup or sync to see the result here.'}
          </pre>
        </div>
      </div>
    </section>
  )
}

function Diag({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="eyebrow">{label}</div>
      <div className="mt-1 truncate text-sm text-ghost-200">{value}</div>
    </div>
  )
}
