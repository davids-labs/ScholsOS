import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import 'katex/dist/katex.min.css'
import './styles/globals.css'

function BootError({ error }: { error: string }) {
  return (
    <div style={{ minHeight: '100vh', padding: '24px', color: '#fca5a5', background: '#08090c', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
      <div style={{ marginBottom: 12, color: '#f8fafc', fontWeight: 700 }}>Renderer failed to boot</div>
      <div>{error}</div>
    </div>
  )
}

const root = createRoot(document.getElementById('root')!)

function renderError(error: unknown) {
  const message = error instanceof Error ? `${error.name}: ${error.message}\n${error.stack ?? ''}` : String(error)
  root.render(<BootError error={message} />)
}

window.addEventListener('error', (event) => {
  renderError(event.error ?? event.message)
})

window.addEventListener('unhandledrejection', (event) => {
  renderError(event.reason)
})

void import('./App')
  .then(({ default: App }) => {
    root.render(
      <React.StrictMode>
        <HashRouter>
          <App />
        </HashRouter>
      </React.StrictMode>
    )
  })
  .catch(renderError)