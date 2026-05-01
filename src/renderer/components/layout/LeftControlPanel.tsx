import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Home,
  Layers,
  Library,
  ListRestart,
  Settings,
  Sigma
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api, useAsyncData } from '../../api'

type NavItem = {
  path: string
  label: string
  icon: LucideIcon
  shortcut: string
}

type NavGroup = {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Learning',
    items: [
      { path: '/', label: 'Arena', icon: Home, shortcut: 'A' },
      { path: '/questions', label: 'Question Bank', icon: Sigma, shortcut: 'Q' },
      { path: '/drills', label: 'Drill Bank', icon: Dumbbell, shortcut: 'D' },
      { path: '/reattempts', label: 'Reattempts', icon: ListRestart, shortcut: 'R' }
    ]
  },
  {
    label: 'Management',
    items: [
      { path: '/papers', label: 'Papers', icon: BookOpen, shortcut: 'P' },
      { path: '/topics', label: 'Topics', icon: Layers, shortcut: 'T' },
      { path: '/materials', label: 'Materials', icon: Library, shortcut: 'M' },
      { path: '/calendar', label: 'Calendar', icon: CalendarDays, shortcut: 'C' },
      { path: '/analytics', label: 'Analytics', icon: BarChart3, shortcut: 'Y' }
    ]
  },
  {
    label: 'Personal',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings, shortcut: ',' }
    ]
  }
]

export function LeftControlPanel({
  collapsed,
  onToggle
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const dashboard = useAsyncData(() => api.analytics.dashboard(), [])
  const floor = dashboard.data?.paperHealth ?? []

  return (
    <aside className={collapsed ? 'control-panel control-panel-collapsed' : 'control-panel'}>
      <div className="flex h-14 items-center gap-3 border-b border-ghost-800 px-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-sm font-bold text-ghost-100">
          S
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ghost-100">Schols OS</div>
            <div className="truncate text-[11px] uppercase text-ghost-500">War Room</div>
          </div>
        ) : null}
        <button className="icon-button ml-auto" onClick={onToggle} aria-label="Toggle control panel">
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col overflow-auto px-2 py-3">
        <div className={collapsed ? 'space-y-2' : 'space-y-6'}>
          {collapsed ? (
            navGroups.map((group) => (
              <div key={group.label} className="space-y-1 border-b border-ghost-900 pb-2 last:border-b-0">
                {group.items.map((item) => (
                  <NavRow key={item.path} item={item} collapsed={collapsed} />
                ))}
              </div>
            ))
          ) : (
            navGroups.map((group) => (
              <details key={group.label} open className="group">
                <summary className="chrome-label mb-2 cursor-pointer list-none px-2">{group.label}</summary>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavRow key={item.path} item={item} collapsed={collapsed} />
                  ))}
                </div>
              </details>
            ))
          )}
        </div>
        <div className="mt-auto space-y-3">
          {!collapsed ? <FloorStatus rows={floor} /> : null}
        </div>
      </nav>
    </aside>
  )
}

function FloorStatus({ rows }: { rows: Array<{ paper_number: number; label: string; health: number }> }) {
  return (
    <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
      <div className="mb-2 text-[11px] font-semibold uppercase text-ghost-500">Floor Status</div>
      <div className="space-y-2">
        {rows.map((paper) => (
          <NavLink key={paper.paper_number} to={`/questions?paper=${paper.paper_number}`} className="block">
            <div className="flex items-center justify-between text-[12px] text-ghost-300">
              <span>P{paper.paper_number}</span>
              <span>{paper.health}%</span>
            </div>
            <div className="mt-1 h-1.5 rounded bg-ghost-800">
              <div
                className={healthClass(paper.health)}
                style={{ width: `${Math.max(6, paper.health)}%` }}
              />
            </div>
          </NavLink>
        ))}
        {!rows.length ? <div className="text-[11px] text-ghost-500">No paper health yet.</div> : null}
      </div>
    </div>
  )
}

function healthClass(health: number) {
  if (health >= 65) return 'h-1.5 rounded bg-green-400'
  if (health >= 40) return 'h-1.5 rounded bg-amber-400'
  return 'h-1.5 rounded bg-red-400'
}

function NavRow({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        [
          'group flex h-8 items-center gap-2 rounded-md px-2 text-[13px] font-medium transition',
          isActive
            ? 'bg-ghost-850 text-ghost-100'
            : 'text-ghost-500 hover:bg-ghost-850 hover:text-ghost-200',
          collapsed ? 'justify-center' : ''
        ].join(' ')
      }
      title={item.label}
    >
      <Icon size={15} className="shrink-0" />
      {!collapsed ? (
        <>
          <span className="truncate">{item.label}</span>
          <kbd className="ml-auto">{item.shortcut}</kbd>
        </>
      ) : null}
    </NavLink>
  )
}
