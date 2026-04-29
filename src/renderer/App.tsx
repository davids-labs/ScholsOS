import React from 'react'
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Activity,
  Archive,
  BarChart3,
  BookOpen,
  Boxes,
  CircleDot,
  ClipboardList,
  Command,
  Compass,
  Flame,
  Gauge,
  GitBranch,
  Inbox,
  ListRestart,
  LayoutDashboard,
  Library,
  Play,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  Timer,
  Wrench,
  X
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api, useAsyncData } from './api'
import Dashboard from './routes/Dashboard'
import Sessions from './routes/Sessions'
import Papers from './routes/Papers'
import Topics from './routes/Topics'
import Drills from './routes/Drills'
import Errors from './routes/Errors'
import Materials from './routes/Materials'
import Progress from './routes/Progress'
import Settings from './routes/Settings'
import Questions from './routes/Questions'
import Triage from './routes/Triage'
import FoundingDocs from './routes/FoundingDocs'
import ReattemptQueue from './routes/ReattemptQueue'
import Codebase from './routes/Codebase'
import Onboarding from './routes/Onboarding'

type NavItem = {
  path: string
  name: string
  icon: LucideIcon
}

const workspaceItems: NavItem[] = [
  { path: '/onboarding', name: 'Onboarding', icon: Compass },
  { path: '/', name: 'My Day', icon: LayoutDashboard },
  { path: '/triage', name: 'Inbox / Triage', icon: Inbox },
  { path: '/sessions', name: 'Now Playing', icon: Timer },
  { path: '/reattempts', name: 'Reattempt Queue', icon: ListRestart }
]

const vaultItems: NavItem[] = [
  { path: '/papers', name: 'Papers', icon: BookOpen },
  { path: '/questions', name: 'Questions', icon: ClipboardList },
  { path: '/topics', name: 'Topic Nodes', icon: Boxes },
  { path: '/drills', name: 'Drill Bank', icon: Flame },
  { path: '/materials', name: 'Materials', icon: Library },
  { path: '/founding-docs', name: 'Founding Docs', icon: Archive }
]

const reviewItems: NavItem[] = [
  { path: '/errors', name: 'Error Ledger', icon: ShieldAlert },
  { path: '/progress', name: 'Analytics', icon: BarChart3 },
  { path: '/codebase', name: 'Codebase Panel', icon: Wrench },
  { path: '/settings', name: 'Settings', icon: SettingsIcon }
]

function SidebarSection({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div className="mt-5">
      <div className="mb-2 px-3 text-[11px] font-medium uppercase tracking-normal text-ghost-500">{title}</div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                [
                  'group flex h-8 items-center gap-2 rounded-md px-3 text-[13px] font-medium transition',
                  isActive
                    ? 'bg-ghost-800 text-ghost-100'
                    : 'text-ghost-400 hover:bg-ghost-850 hover:text-ghost-200'
                ].join(' ')
              }
            >
              <Icon size={15} className="shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          )
        })}
      </div>
    </div>
  )
}

function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = React.useState('')
  const commands = [
    { label: 'Start next block', icon: Play, action: () => navigate('/sessions') },
    { label: 'Open Onboarding', icon: Compass, action: () => navigate('/onboarding') },
    { label: 'Import CSV', icon: Inbox, action: () => navigate('/settings?panel=imports') },
    { label: 'Open Questions', icon: ClipboardList, action: () => navigate('/questions') },
    { label: 'Open Error Ledger', icon: ShieldAlert, action: () => navigate('/errors') },
    { label: 'Open Reattempt Queue', icon: ListRestart, action: () => navigate('/reattempts') },
    { label: 'Run Morning Kill Test', icon: Flame, action: () => navigate('/drills') },
    { label: 'Open Git Sync', icon: GitBranch, action: () => navigate('/settings?panel=sync') },
    { label: 'Open Codebase Panel', icon: Wrench, action: () => navigate('/codebase') },
    { label: 'Create backup', icon: Archive, action: () => api.backup.createSnapshot('manual') },
    { label: 'Emergency unlock', icon: Wrench, action: () => api.focus.emergencyUnlock({ reason: 'manual command menu unlock' }) }
  ]
  const filtered = commands.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))

  React.useEffect(() => {
    if (open) setQuery('')
  }, [open])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/50 px-4 pt-[12vh]" onMouseDown={onClose}>
      <div
        className="mx-auto w-full max-w-2xl overflow-hidden rounded-lg border border-ghost-700 bg-ghost-900 shadow-command"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex h-12 items-center gap-3 border-b border-ghost-800 px-4">
          <Command size={17} className="text-ghost-400" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type a command or search..."
            className="h-full flex-1 bg-transparent text-sm text-ghost-100 outline-none placeholder:text-ghost-500"
          />
          <button className="icon-button" onClick={onClose} aria-label="Close command menu">
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[360px] overflow-auto p-2">
          {filtered.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm text-ghost-200 hover:bg-ghost-800"
                onClick={() => {
                  item.action()
                  onClose()
                }}
              >
                <Icon size={16} className="text-ghost-400" />
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function RightRail() {
  const { data } = useAsyncData(() => api.analytics.dashboard(), [])
  return (
    <aside className="hidden w-[340px] shrink-0 border-l border-ghost-800 bg-ghost-900/60 xl:block">
      <div className="border-b border-ghost-800 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ghost-200">
          <CircleDot size={16} className="text-emerald-400" />
          Operational Truth
        </div>
        <div className="mt-3 rounded-md border border-ghost-800 bg-ghost-950 p-3">
          <div className="text-[11px] uppercase tracking-normal text-ghost-500">Next action</div>
          <div className="mt-1 text-sm font-medium text-ghost-100">{data?.nextAction ?? 'Loading command queue...'}</div>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="rail-metric">
          <Gauge size={15} />
          <span>Weak paper</span>
          <strong>{data?.weakPaper?.label ?? 'No data'}</strong>
        </div>
        <div className="rail-metric">
          <ShieldAlert size={15} />
          <span>Due errors</span>
          <strong>{data?.dueErrors ?? 0}</strong>
        </div>
        <div className="rail-metric">
          <Flame size={15} />
          <span>Due drills</span>
          <strong>{data?.dueDrills ?? 0}</strong>
        </div>
        <div className="rail-metric">
          <Activity size={15} />
          <span>Marked this week</span>
          <strong>{data?.markedAttemptsThisWeek ?? 0}</strong>
        </div>
      </div>
    </aside>
  )
}

export default function App() {
  const [commandOpen, setCommandOpen] = React.useState(false)
  const { data: workspace } = useAsyncData(() => api.workspace.get(), [])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
      if (event.key === 'Escape') setCommandOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  React.useEffect(() => {
    return window.schols.onFocusEvent((eventType) => {
      if (eventType === 'blur') {
        api.focus.logEvent({ event_type: 'window_blur', notes: 'App lost focus' }).catch(() => undefined)
      }
    })
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-ghost-950 text-ghost-200">
      <aside className="flex w-[260px] shrink-0 flex-col border-r border-ghost-800 bg-ghost-900">
        <div className="flex h-14 items-center gap-3 border-b border-ghost-800 px-4">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-ghost-200 text-[13px] font-bold text-ghost-950">
            S
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ghost-100">Schols OS</div>
            <div className="truncate text-[11px] text-ghost-500">{workspace?.storage_mode ?? 'local-first'}</div>
          </div>
        </div>
        <button
          className="mx-3 mt-3 flex h-9 items-center gap-2 rounded-md border border-ghost-800 bg-ghost-850 px-3 text-left text-[13px] text-ghost-400 hover:border-ghost-700 hover:text-ghost-200"
          onClick={() => setCommandOpen(true)}
        >
          <Search size={15} />
          Search or press Ctrl+K
        </button>
        <nav className="flex-1 overflow-auto px-2 pb-4">
          <SidebarSection title="Workspace" items={workspaceItems} />
          <SidebarSection title="Vault" items={vaultItems} />
          <SidebarSection title="Review" items={reviewItems} />
        </nav>
      </aside>

      <main className="min-w-0 flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-day" element={<Dashboard />} />
          <Route path="/triage" element={<Triage />} />
          <Route path="/inbox" element={<Triage />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/now-playing" element={<Sessions />} />
          <Route path="/papers" element={<Papers />} />
          <Route path="/questions" element={<Questions />} />
          <Route path="/topics" element={<Topics />} />
          <Route path="/drills" element={<Drills />} />
          <Route path="/materials" element={<Materials />} />
          <Route path="/founding-docs" element={<FoundingDocs />} />
          <Route path="/errors" element={<Errors />} />
          <Route path="/reattempts" element={<ReattemptQueue />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/analytics" element={<Progress />} />
          <Route path="/codebase" element={<Codebase />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>

      <RightRail />
      <CommandMenu open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  )
}
