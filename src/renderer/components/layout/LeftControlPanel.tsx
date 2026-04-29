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

type NavItem = {
  path: string
  label: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { path: '/', label: 'Arena', icon: Home },
  { path: '/papers', label: 'Papers', icon: BookOpen },
  { path: '/topics', label: 'Topics', icon: Layers },
  { path: '/questions', label: 'Question Bank', icon: Sigma },
  { path: '/drills', label: 'Drills', icon: Dumbbell },
  { path: '/reattempts', label: 'Reattempts', icon: ListRestart },
  { path: '/calendar', label: 'Calendar', icon: CalendarDays },
  { path: '/materials', label: 'Materials', icon: Library },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings }
]

export function LeftControlPanel({
  collapsed,
  onToggle
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  return (
    <aside className={collapsed ? 'control-panel control-panel-collapsed' : 'control-panel'}>
      <div className="flex h-14 items-center gap-3 border-b border-ghost-800 px-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-ghost-100 text-sm font-bold text-ghost-950">
          S
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ghost-100">Schols OS</div>
            <div className="truncate text-[11px] text-ghost-500">paper-first vault</div>
          </div>
        ) : null}
        <button className="icon-button ml-auto" onClick={onToggle} aria-label="Toggle control panel">
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
      <nav className="space-y-1 overflow-auto px-2 py-3">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                [
                  'group flex h-9 items-center gap-2 rounded-md px-2 text-[13px] font-medium transition',
                  isActive
                    ? 'bg-ghost-800 text-ghost-100'
                    : 'text-ghost-400 hover:bg-ghost-850 hover:text-ghost-200',
                  collapsed ? 'justify-center' : ''
                ].join(' ')
              }
              title={item.label}
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
