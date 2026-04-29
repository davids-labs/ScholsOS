import React from 'react'
import { AlertTriangle, CheckCircle2, Plus, RefreshCw } from 'lucide-react'

export function PageHeader({
  eyebrow,
  title,
  children
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <header className="page-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="h1">{title}</h1>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  )
}

export function LoadingState() {
  return (
    <div className="grid min-h-[300px] place-items-center text-sm text-ghost-500">
      <RefreshCw size={18} className="mb-3 animate-spin" />
      Loading local workspace...
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="panel p-4 text-sm text-red-200">
      <div className="flex items-center gap-2 font-medium">
        <AlertTriangle size={16} />
        Something needs attention
      </div>
      <p className="mt-2 text-red-200/80">{message}</p>
    </div>
  )
}

export function EmptyState({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="panel grid min-h-[220px] place-items-center p-8 text-center">
      <div>
        <CheckCircle2 size={22} className="mx-auto text-ghost-500" />
        <div className="mt-3 text-sm font-medium text-ghost-200">{title}</div>
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </div>
  )
}

export function PriorityBadge({ priority }: { priority?: string | null }) {
  if (priority === 'P0') return <span className="badge badge-p0">P0</span>
  if (priority === 'P1') return <span className="badge badge-p1">P1</span>
  return <span className="badge badge-muted">{priority ?? 'P2'}</span>
}

export function StatusBadge({ status }: { status?: string | null }) {
  const good = ['Ready', 'Marked', 'Resolved', 'Kill Ready', 'Mastered', 'completed'].includes(status ?? '')
  return <span className={good ? 'badge badge-good' : 'badge badge-muted'}>{status ?? 'Open'}</span>
}

export function QuickCreate({
  title,
  fields,
  onSubmit
}: {
  title: string
  fields: Array<{ name: string; label: string; placeholder?: string; type?: 'text' | 'number' | 'textarea' | 'select'; options?: string[] }>
  onSubmit: (data: Record<string, unknown>) => Promise<void>
}) {
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const data: Record<string, unknown> = {}
    for (const field of fields) {
      const value = form.get(field.name)
      data[field.name] = field.type === 'number' ? Number(value) : String(value ?? '')
    }
    setBusy(true)
    try {
      await onSubmit(data)
      setOpen(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button className="button-primary" onClick={() => setOpen(true)}>
        <Plus size={14} />
        {title}
      </button>
      {open ? (
        <div className="fixed inset-0 z-40 bg-black/50 px-4 pt-[10vh]" onMouseDown={() => setOpen(false)}>
          <form
            className="mx-auto w-full max-w-xl rounded-lg border border-ghost-700 bg-ghost-900 p-4 shadow-command"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={submit}
          >
            <div className="mb-4 text-sm font-semibold text-ghost-100">{title}</div>
            <div className="space-y-3">
              {fields.map((field) => (
                <label key={field.name} className="block">
                  <span className="mb-1 block text-[12px] text-ghost-400">{field.label}</span>
                  {field.type === 'textarea' ? (
                    <textarea name={field.name} placeholder={field.placeholder} className="textarea w-full" />
                  ) : field.type === 'select' ? (
                    <select name={field.name} className="select w-full">
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={field.name}
                      type={field.type ?? 'text'}
                      placeholder={field.placeholder}
                      className="input w-full"
                    />
                  )}
                </label>
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="button-primary" disabled={busy}>
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  )
}
