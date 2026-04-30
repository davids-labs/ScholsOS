import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { LeftControlPanel } from './LeftControlPanel'
import { RightActionPanel } from './RightActionPanel'

export function AppShell() {
  const location = useLocation()
  const [leftCollapsed, setLeftCollapsed] = React.useState(() => readBool('schols.leftCollapsed', false))
  const [rightCollapsed, setRightCollapsed] = React.useState(() => readBool('schols.rightCollapsed', false))
  const hideRightPanel = location.pathname === '/onboarding' || /^\/questions\/[^/]+/.test(location.pathname)

  React.useEffect(() => {
    window.localStorage.setItem('schols.leftCollapsed', String(leftCollapsed))
  }, [leftCollapsed])

  React.useEffect(() => {
    window.localStorage.setItem('schols.rightCollapsed', String(rightCollapsed))
  }, [rightCollapsed])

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
