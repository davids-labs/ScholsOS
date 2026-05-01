import React from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LeftControlPanel } from './LeftControlPanel'
import { RightActionPanel } from './RightActionPanel'
import { api } from '../../api'
import { readWorkTraySettings, WORK_TRAY_SETTINGS_EVENT } from '../../workTraySettings'

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [traySettings, setTraySettings] = React.useState(() => readWorkTraySettings())
  const [leftCollapsed, setLeftCollapsed] = React.useState(() => readBool('schols.leftCollapsed', false))
  const [rightCollapsed, setRightCollapsed] = React.useState(() => readBool('schols.rightCollapsed', traySettings.defaultCollapsed))
  const hideRightPanel =
    location.pathname === '/onboarding' ||
    (!traySettings.showOnQuestionPages && /^\/questions(?:\/[^/]+)?/.test(location.pathname))

  React.useEffect(() => {
    window.localStorage.setItem('schols.leftCollapsed', String(leftCollapsed))
  }, [leftCollapsed])

  React.useEffect(() => {
    window.localStorage.setItem('schols.rightCollapsed', String(rightCollapsed))
  }, [rightCollapsed])

  React.useEffect(() => {
    const reload = () => setTraySettings(readWorkTraySettings())
    window.addEventListener(WORK_TRAY_SETTINGS_EVENT, reload)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener(WORK_TRAY_SETTINGS_EVENT, reload)
      window.removeEventListener('storage', reload)
    }
  }, [])

  React.useEffect(() => {
    const routes: Record<string, string> = {
      a: '/',
      c: '/calendar',
      y: '/analytics',
      p: '/papers',
      t: '/topics',
      m: '/materials',
      q: '/questions',
      d: '/drills',
      r: '/reattempts',
      ',': '/settings'
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select')) return
      const route = routes[event.key.toLowerCase()]
      if (!route) return
      event.preventDefault()
      navigate(route)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  React.useEffect(() => {
    return window.schols.onFocusEvent((eventType) => {
      api.focus.logEvent({
        event_type: eventType,
        route: location.pathname,
        occurred_at: new Date().toISOString()
      }).catch(() => undefined)
    })
  }, [location.pathname])

  return (
    <div className="paper-first-shell">
      <LeftControlPanel collapsed={leftCollapsed} onToggle={() => setLeftCollapsed((value) => !value)} />
      <main className="arena-screen">
        <Outlet />
      </main>
      {!hideRightPanel ? (
        <RightActionPanel collapsed={rightCollapsed} onToggle={() => setRightCollapsed((value) => !value)} />
      ) : null}
    </div>
  )
}

function readBool(key: string, fallback: boolean) {
  try {
    return window.localStorage.getItem(key) === 'true'
  } catch {
    return fallback
  }
}
