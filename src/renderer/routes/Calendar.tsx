import React from 'react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { PlanBlock } from '@shared/types'

export default function Calendar() {
  const blocks = useAsyncData(() => api.plan.listBlocks(weekRange()), [])

  if (blocks.loading) return <LoadingState />
  if (blocks.error) return <div className="page"><ErrorState message={blocks.error} /></div>

  async function createBlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const date = String(form.get('date') || today())
    const start = String(form.get('start') || '09:00')
    const end = String(form.get('end') || '10:00')
    await api.plan.createBlock({
      title: String(form.get('title') || 'Study block'),
      start_at: new Date(`${date}T${start}:00`).toISOString(),
      end_at: new Date(`${date}T${end}:00`).toISOString(),
      linked_type: String(form.get('linked_type') || '') || undefined,
      linked_id: String(form.get('linked_id') || '') || undefined,
      status: 'planned'
    })
    event.currentTarget.reset()
    await blocks.reload()
  }

  return (
    <section className="page">
      <PageHeader eyebrow="Calendar" title="Day and week blocks" />
      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <form className="panel p-4" onSubmit={createBlock}>
          <div className="mb-3 text-sm font-semibold text-ghost-100">Create block</div>
          <input className="input mb-2 w-full" name="title" placeholder="Paper I vectors" />
          <input className="input mb-2 w-full" name="date" type="date" defaultValue={today()} />
          <div className="mb-2 grid grid-cols-2 gap-2">
            <input className="input w-full" name="start" type="time" defaultValue="09:00" />
            <input className="input w-full" name="end" type="time" defaultValue="10:00" />
          </div>
          <select className="select mb-2 w-full" name="linked_type">
            <option value="">No link</option>
            <option value="paper">Paper</option>
            <option value="topic">Topic</option>
            <option value="question">Question</option>
            <option value="drill">Drill</option>
            <option value="material">Material</option>
          </select>
          <input className="input mb-3 w-full" name="linked_id" placeholder="optional linked id" />
          <button className="button-primary w-full" type="submit">Save block</button>
        </form>

        <div className="grid gap-3">
          {(blocks.data as PlanBlock[] | null)?.map((block) => (
            <div key={block.id} className="panel flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-[120px] text-sm font-semibold text-ghost-100">{timeOnly(block.start_at)} - {timeOnly(block.end_at)}</div>
              <div className="flex-1">
                <div className="text-sm text-ghost-100">{block.title}</div>
                <div className="mt-1 text-[12px] text-ghost-500">{block.linked_type ? `${block.linked_type}:${block.linked_id}` : 'Unlinked'}</div>
              </div>
              <button className="button" onClick={() => api.plan.updateBlock(block.id, { status: 'done' }).then(blocks.reload)}>Done</button>
              <button className="button-danger" onClick={() => api.plan.deleteBlock(block.id).then(blocks.reload)}>Delete</button>
            </div>
          ))}
          {!blocks.data?.length ? <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">Plan only when it helps. The right panel will show today’s blocks.</div> : null}
        </div>
      </div>
    </section>
  )
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function weekRange() {
  const start = new Date()
  start.setDate(start.getDate() - 1)
  const end = new Date()
  end.setDate(end.getDate() + 7)
  return { start_at: start.toISOString(), end_at: end.toISOString() }
}

function timeOnly(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
