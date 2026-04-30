import React from 'react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import { EXTRACTION_PLAN_SEED } from '../extractionPlanSeed'
import type { PlanBlock } from '@shared/types'

const HOUR_START = 7
const HOUR_END = 22
const SLOT_HEIGHT = 54

export default function Calendar() {
  const days = React.useMemo(() => weekDays(), [])
  const blocks = useAsyncData(() => api.plan.listBlocks(weekRange(days[0])), [days])
  const allBlocks = useAsyncData(() => api.plan.listBlocks({}), [])
  const [editing, setEditing] = React.useState<PlanBlock | null>(null)
  const [importOpen, setImportOpen] = React.useState(false)

  if (blocks.loading) return <LoadingState />
  if (blocks.error) return <div className="page"><ErrorState message={blocks.error} /></div>

  async function saveBlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const date = String(form.get('date') || today())
    const start = String(form.get('start') || '09:00')
    const end = String(form.get('end') || '10:00')
    const payload = {
      title: String(form.get('title') || 'Study block'),
      start_at: new Date(`${date}T${start}:00`).toISOString(),
      end_at: new Date(`${date}T${end}:00`).toISOString(),
      linked_type: String(form.get('linked_type') || '') || undefined,
      linked_id: String(form.get('linked_id') || '') || undefined,
      plan_level: String(form.get('plan_level') || 'block'),
      notes: String(form.get('notes') || '') || undefined,
      status: 'planned'
    }
    if (editing) {
      await api.plan.updateBlock(editing.id, payload)
    } else {
      await api.plan.createBlock(payload)
    }
    setEditing(null)
    event.currentTarget.reset()
    await Promise.all([blocks.reload(), allBlocks.reload()])
  }

  const planBlocks = (blocks.data as PlanBlock[] | null) ?? []

  return (
    <section className="page">
      <PageHeader eyebrow="Calendar" title="Total plan">
        <button
          className="button"
          onClick={async () => {
            const existing = (allBlocks.data as PlanBlock[] | null) ?? []
            for (const block of EXTRACTION_PLAN_SEED) {
              if (existing.some((item) => item.title === block.title && item.start_at === block.start_at)) continue
              await api.plan.createBlock({ ...block, status: 'planned' })
            }
            await Promise.all([blocks.reload(), allBlocks.reload()])
          }}
        >
          Seed Extraction Plan <kbd>S</kbd>
        </button>
        <button className="button-primary" onClick={() => setImportOpen(true)}>Import CSV <kbd>I</kbd></button>
      </PageHeader>

      <PlanOverview
        blocks={(allBlocks.data as Array<PlanBlock & { plan_level?: string }> | null) ?? []}
        onEdit={(block) => setEditing(block)}
        onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
      />

      <form key={editing?.id ?? 'new'} className="mb-4 grid gap-2 rounded-md border border-ghost-800 bg-ghost-900 p-3 lg:grid-cols-[120px_minmax(220px,1fr)_150px_110px_110px_150px_180px_auto]" onSubmit={saveBlock}>
        <select className="select w-full" name="plan_level" defaultValue={String((editing as PlanBlock & { plan_level?: string } | null)?.plan_level ?? 'block')}>
          <option value="arc">Arc</option>
          <option value="week">Week</option>
          <option value="day">Day</option>
          <option value="block">Block</option>
        </select>
        <input className="input w-full" name="title" placeholder="Paper I vectors" defaultValue={editing?.title ?? ''} />
        <input className="input w-full" name="date" type="date" defaultValue={editing ? dateOnly(editing.start_at) : today()} />
        <input className="input w-full" name="start" type="time" defaultValue={editing ? inputTime(editing.start_at) : '09:00'} />
        <input className="input w-full" name="end" type="time" defaultValue={editing ? inputTime(editing.end_at) : '10:00'} />
        <select className="select w-full" name="linked_type" defaultValue={editing?.linked_type ?? ''}>
          <option value="">No link</option>
          <option value="paper">Paper</option>
          <option value="topic">Topic</option>
          <option value="question">Question</option>
          <option value="drill">Drill</option>
          <option value="material">Material</option>
        </select>
        <input className="input w-full" name="linked_id" placeholder="/ topic id" defaultValue={editing?.linked_id ?? ''} />
        <button className="button-primary" type="submit">{editing ? 'Update' : 'Block'} <kbd>B</kbd></button>
        <input className="input w-full lg:col-span-7" name="notes" placeholder="higher-level intent / tomorrow's first task" defaultValue={editing?.notes ?? ''} />
        {editing ? <button className="button" type="button" onClick={() => setEditing(null)}>Cancel Edit</button> : null}
      </form>

      <div className="overflow-x-auto rounded-md border border-ghost-800 bg-ghost-950">
        <div className="min-w-[980px]">
          <div className="grid grid-cols-[64px_repeat(7,minmax(120px,1fr))] border-b border-ghost-800">
            <div className="border-r border-ghost-800 p-3" />
            {days.map((day) => (
              <div key={day.toISOString()} className="border-r border-ghost-800 p-3 last:border-r-0">
                <div className="chrome-label">{day.toLocaleDateString([], { weekday: 'short' })}</div>
                <div className="mt-1 font-mono text-[12px] text-ghost-100">{day.toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[64px_repeat(7,minmax(120px,1fr))]">
            <div className="border-r border-ghost-800">
              {hours().map((hour) => (
                <div key={hour} className="h-[54px] border-b border-ghost-800 px-3 py-2 font-mono text-[11px] text-ghost-500">
                  {String(hour).padStart(2, '0')}:00
                </div>
              ))}
            </div>
            {days.map((day) => (
              <DayColumn
                key={day.toISOString()}
                day={day}
                blocks={planBlocks.filter((block) => sameDay(new Date(block.start_at), day))}
                onEdit={(block) => setEditing(block)}
                onDone={(block) => api.plan.updateBlock(block.id, { status: 'done' }).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
                onDelete={(block) => api.plan.deleteBlock(block.id).then(() => Promise.all([blocks.reload(), allBlocks.reload()]))}
              />
            ))}
          </div>
        </div>
      </div>
      {importOpen ? (
        <PlanCsvImport
          onClose={() => setImportOpen(false)}
          onImported={async () => {
            setImportOpen(false)
            await Promise.all([blocks.reload(), allBlocks.reload()])
          }}
        />
      ) : null}
    </section>
  )
}

function PlanOverview({
  blocks,
  onEdit,
  onDelete
}: {
  blocks: Array<PlanBlock & { plan_level?: string }>
  onEdit: (block: PlanBlock) => void
  onDelete: (block: PlanBlock) => Promise<unknown>
}) {
  const highLevel = blocks
    .filter((block) => ['arc', 'reset', 'week'].includes(String(block.plan_level ?? '')))
    .sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)))
  return (
    <div className="mb-4 grid gap-3 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="linear-card p-4">
        <div className="chrome-label mb-3">Extraction Roadmap</div>
        <div className="grid gap-2 md:grid-cols-2">
          {highLevel.slice(0, 10).map((block) => (
            <div key={block.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="truncate text-sm font-semibold text-ghost-100">{block.title}</div>
                <div className="rounded border border-ghost-800 px-1.5 py-0.5 text-[10px] uppercase text-ghost-500">{block.plan_level}</div>
              </div>
              <div className="mt-2 font-mono text-[11px] text-ghost-500">{dateOnly(block.start_at)} {'->'} {dateOnly(block.end_at)}</div>
              {block.notes ? <div className="mt-2 line-clamp-2 text-[12px] text-ghost-500">{block.notes}</div> : null}
              <div className="mt-3 flex gap-2">
                <button className="button" onClick={() => onEdit(block)}>Edit</button>
                <button className="button-danger" onClick={() => onDelete(block)}>Delete</button>
              </div>
            </div>
          ))}
          {!highLevel.length ? <div className="rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[12px] text-ghost-500">Seed or import the master plan.</div> : null}
        </div>
      </section>
      <section className="linear-card p-4">
        <div className="chrome-label mb-3">CSV Contract</div>
        <pre className="overflow-auto rounded-md border border-ghost-800 bg-ghost-950 p-3 text-[11px] leading-5 text-ghost-500">
title,date,start,end,plan_level,linked_type,linked_id,notes{'\n'}
P2 Mechanics Deep Day,2026-05-12,09:00,21:15,day,topic,TOP-...,Hardest block first
        </pre>
      </section>
    </div>
  )
}

function PlanCsvImport({ onClose, onImported }: { onClose: () => void; onImported: () => Promise<void> }) {
  const [csvText, setCsvText] = React.useState('')
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    for (const row of parsePlanCsv(csvText)) {
      await api.plan.createBlock({
        title: row.title || 'Study block',
        start_at: new Date(`${row.date}T${row.start || '09:00'}:00`).toISOString(),
        end_at: new Date(`${row.date}T${row.end || '10:00'}:00`).toISOString(),
        plan_level: row.plan_level || 'block',
        linked_type: row.linked_type || undefined,
        linked_id: row.linked_id || undefined,
        notes: row.notes || undefined,
        status: 'planned'
      })
    }
    await onImported()
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/70 px-4 pt-[8vh]" onMouseDown={onClose}>
      <form className="mx-auto w-full max-w-3xl rounded-md border border-ghost-800 bg-ghost-950 p-4" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
        <div className="chrome-label mb-3">Import Plan CSV</div>
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept=".csv,text/csv"
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0]
            if (file) setCsvText(await file.text())
          }}
        />
        <textarea
          className="textarea min-h-[300px] w-full font-mono"
          value={csvText}
          onChange={(event) => setCsvText(event.target.value)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={async (event) => {
            event.preventDefault()
            const file = event.dataTransfer.files.item(0)
            if (file) setCsvText(await file.text())
          }}
          placeholder="title,date,start,end,plan_level,linked_type,linked_id,notes"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button className="button" type="button" onClick={() => inputRef.current?.click()}>File</button>
          <button className="button" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">Import <kbd>Enter</kbd></button>
        </div>
      </form>
    </div>
  )
}

function DayColumn({
  day,
  blocks,
  onDone,
  onDelete,
  onEdit
}: {
  day: Date
  blocks: PlanBlock[]
  onDone: (block: PlanBlock) => Promise<unknown>
  onDelete: (block: PlanBlock) => Promise<unknown>
  onEdit: (block: PlanBlock) => void
}) {
  return (
    <div className="relative border-r border-ghost-800 last:border-r-0" style={{ height: `${(HOUR_END - HOUR_START) * SLOT_HEIGHT}px` }}>
      {hours().map((hour) => (
        <div
          key={`${day.toISOString()}-${hour}`}
          className="h-[54px] border-b border-ghost-800"
          style={hour >= 8 && hour < 18 ? syncPattern() : undefined}
        />
      ))}
      {blocks.map((block) => (
        <div
          key={block.id}
          className="absolute left-2 right-2 overflow-hidden rounded-md border p-2"
          style={{
            top: `${blockTop(block)}px`,
            height: `${blockHeight(block)}px`,
            ...blockColor(block)
          }}
        >
          <div className="truncate text-[12px] font-semibold text-ghost-100">{block.title}</div>
          <div className="mt-1 font-mono text-[11px] text-ghost-200/80">{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</div>
          <div className="mt-1 text-[10px] uppercase text-ghost-100/70">{String((block as PlanBlock & { plan_level?: string }).plan_level ?? 'block')}</div>
          <div className="mt-2 flex gap-1">
            <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={() => onEdit(block)}>Edit</button>
            <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={() => onDone(block)}>Done</button>
            <button className="rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/80" onClick={() => onDelete(block)}>Del</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function dateOnly(value: string) {
  return new Date(value).toISOString().slice(0, 10)
}

function inputTime(value: string) {
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function weekDays() {
  const start = new Date()
  const day = start.getDay()
  const offset = day === 0 ? -6 : 1 - day
  start.setDate(start.getDate() + offset)
  start.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}

function weekRange(start: Date) {
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  return { start_at: start.toISOString(), end_at: end.toISOString() }
}

function hours() {
  return Array.from({ length: HOUR_END - HOUR_START }, (_, index) => HOUR_START + index)
}

function blockTop(block: PlanBlock) {
  const start = new Date(block.start_at)
  const minutes = (start.getHours() - HOUR_START) * 60 + start.getMinutes()
  return Math.max(0, (minutes / 60) * SLOT_HEIGHT)
}

function blockHeight(block: PlanBlock) {
  const start = new Date(block.start_at).getTime()
  const end = new Date(block.end_at).getTime()
  const minutes = Math.max(30, (end - start) / 60_000)
  return Math.max(34, (minutes / 60) * SLOT_HEIGHT)
}

function blockColor(block: PlanBlock): React.CSSProperties {
  const value = `${block.title} ${block.linked_id ?? ''}`.toLowerCase()
  if (value.includes('math')) return { background: 'rgba(124,140,255,0.34)', borderColor: '#7c8cff' }
  if (value.includes('mechan') || value.includes('material')) return { background: 'rgba(246,184,75,0.32)', borderColor: '#f6b84b' }
  if (value.includes('elect') || value.includes('instrument')) return { background: 'rgba(74,222,128,0.24)', borderColor: '#4ade80' }
  return { background: 'rgba(94,106,210,0.3)', borderColor: '#5e6ad2' }
}

function syncPattern(): React.CSSProperties {
  return {
    backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.035) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.035) 50%, rgba(255,255,255,0.035) 75%, transparent 75%, transparent)',
    backgroundSize: '12px 12px'
  }
}

function sameDay(a: Date, b: Date) {
  return a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10)
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function parsePlanCsv(csvText: string) {
  const rows = csvText
    .split(/\r?\n/)
    .map((line) => splitCsvLine(line))
    .filter((row) => row.some((cell) => cell.trim()))
  if (!rows.length) return []
  const headers = rows[0].map((header) => header.trim())
  return rows.slice(1).map((row) =>
    headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = row[index]?.trim() ?? ''
      return acc
    }, {})
  )
}

function splitCsvLine(line: string) {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const next = line[index + 1]
    if (char === '"' && quoted && next === '"') {
      current += '"'
      index += 1
      continue
    }
    if (char === '"') {
      quoted = !quoted
      continue
    }
    if (char === ',' && !quoted) {
      cells.push(current)
      current = ''
      continue
    }
    current += char
  }
  cells.push(current)
  return cells
}
