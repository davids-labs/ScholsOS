import React from 'react'
import { ClipboardCopy, FolderOpen, Upload } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { ImportEntity } from '@shared/types'

const cards: Array<{ entity: ImportEntity; title: string; required: boolean }> = [
  { entity: 'papers', title: '1. Papers', required: true },
  { entity: 'topics', title: '2. Topics', required: true },
  { entity: 'questions', title: '3. Questions', required: true },
  { entity: 'drills', title: '4. Drills', required: true },
  { entity: 'materials', title: '5. Materials', required: false }
]

export default function Onboarding() {
  const workspace = useAsyncData(() => api.workspace.get(), [])
  const [selected, setSelected] = React.useState<ImportEntity>('papers')
  const [csv, setCsv] = React.useState('')
  const [report, setReport] = React.useState<unknown>(null)

  if (workspace.loading) return <LoadingState />
  if (workspace.error) return <div className="page"><ErrorState message={workspace.error} /></div>

  async function loadTemplate(entity: ImportEntity) {
    const template = await api.imports.templateContent(`${entity}.csv`)
    setSelected(entity)
    setCsv(template.content)
    await navigator.clipboard.writeText(template.content)
    setReport({ copied: `${entity}.csv` })
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Onboarding" title="Import the paper library">
        <button className="button" onClick={() => api.workspace.reveal()}>
          <FolderOpen size={14} />
          Reveal Workspace
        </button>
      </PageHeader>

      <div className="mb-4 rounded-lg border border-ghost-800 bg-ghost-900 p-4 text-sm leading-6 text-ghost-400">
        Baseline data comes from AI-tagged CSVs. Import order is papers, topics, questions, drills, then optional materials.
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="grid gap-3">
          {cards.map((card) => (
            <div key={card.entity} className={selected === card.entity ? 'panel border-ghost-600 p-4' : 'panel p-4'}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-[180px] flex-1">
                  <div className="text-sm font-semibold text-ghost-100">{card.title}</div>
                  <div className="mt-1 text-[12px] text-ghost-500">{card.required ? 'Required' : 'Optional'} CSV baseline.</div>
                </div>
                <button className="button" onClick={() => loadTemplate(card.entity)}>
                  <ClipboardCopy size={14} />
                  Copy schema
                </button>
                <button className="button-primary" onClick={() => api.imports.chooseCsvAndImport(card.entity, 'update').then(setReport)}>
                  <Upload size={14} />
                  Choose CSV
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="panel p-4">
          <div className="mb-3 text-sm font-semibold text-ghost-100">Preview and import pasted CSV</div>
          <select className="select mb-3 w-full" value={selected} onChange={(event) => setSelected(event.target.value as ImportEntity)}>
            {cards.map((card) => <option key={card.entity} value={card.entity}>{card.entity}</option>)}
          </select>
          <textarea className="textarea min-h-[280px] w-full font-mono" value={csv} onChange={(event) => setCsv(event.target.value)} />
          <div className="mt-3 flex gap-2">
            <button className="button" onClick={() => api.imports.previewCsv(selected, csv).then(setReport)}>Preview</button>
            <button className="button-primary" onClick={() => api.imports.importCsv(selected, csv, 'update').then(setReport)}>Import</button>
          </div>
          <pre className="mt-4 max-h-[260px] overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-400">
            {report ? JSON.stringify(report, null, 2) : 'Import reports appear here.'}
          </pre>
        </div>
      </div>
    </section>
  )
}
