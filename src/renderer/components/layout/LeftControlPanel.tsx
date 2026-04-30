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
  shortcut: string
}

type NavGroup = {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { path: '/', label: 'Arena', icon: Home, shortcut: 'A' },
      { path: '/calendar', label: 'Calendar', icon: CalendarDays, shortcut: 'C' },
      { path: '/analytics', label: 'Analytics', icon: BarChart3, shortcut: 'Y' }
    ]
  },
  {
    label: 'Vaults',
    items: [
      { path: '/papers', label: 'Papers', icon: BookOpen, shortcut: 'P' },
      { path: '/topics', label: 'Topics', icon: Layers, shortcut: 'T' },
      { path: '/materials', label: 'Materials', icon: Library, shortcut: 'M' }
    ]
  },
  {
    label: 'Queues',
    items: [
      { path: '/questions', label: 'Question Bank', icon: Sigma, shortcut: 'Q' },
      { path: '/drills', label: 'Drill Bank', icon: Dumbbell, shortcut: 'D' },
      { path: '/reattempts', label: 'Reattempts', icon: ListRestart, shortcut: 'R' }
    ]
  }
]

const settingsItem: NavItem = { path: '/settings', label: 'Settings', icon: Settings, shortcut: ',' }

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
        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed ? <div className="chrome-label mb-2 px-2">{group.label}</div> : null}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavRow key={item.path} item={item} collapsed={collapsed} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto border-t border-ghost-800 pt-3">
          <NavRow item={settingsItem} collapsed={collapsed} />
        </div>
      </nav>
    </aside>
  )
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
