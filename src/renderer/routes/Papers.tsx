import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChevronRight, Cpu, DraftingCompass, Zap } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader } from '../components'
import type { PaperTree, PaperTreeFilters } from '@shared/types'

export default function Papers() {
  const params = useParams()
  const filters: PaperTreeFilters = {
    paper_number: params.paperNumber ? Number(params.paperNumber) : undefined,
    subject_id: params.subjectId,
    source_type: params.sourceType,
    year_or_collection: params.yearOrCollection
  }
  const { data, loading, error, reload } = useAsyncData(() => api.vault.paperTree(filters), [
    filters.paper_number,
    filters.subject_id,
    filters.source_type,
    filters.year_or_collection
  ])

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  const tree = data as PaperTree
  const level = getLevel(params)

  return (
    <section className="page">
      <PageHeader eyebrow="Papers Vault" title={titleFor(level, params)}>
        {level !== 'paper' ? <BackLink level={level} params={params} /> : null}
      </PageHeader>

      {level === 'paper' ? (
        <CardGrid>
          {tree.papers.map((paper) => (
            <PaperVaultCard
              key={paper.paper_number}
              to={`/papers/${paper.paper_number}`}
              paperId={paper.id}
              paperNumber={paper.paper_number}
              title={paperIdentity(paper.paper_number).code}
              subtitle={paper.paper_name || paperIdentity(paper.paper_number).name}
              metric={`${paper.questions} questions`}
              coverage={coverage(paper.attempted, paper.questions)}
              detail={`PAPER ${paper.paper_number} / ${paper.errors} tallies / ${neglectedLabel(paper.neglected_days)}`}
              icon={paperIdentity(paper.paper_number).icon}
              onChanged={reload}
            />
          ))}
        </CardGrid>
      ) : null}

      {level === 'subject' ? (
        <CardGrid>
          {tree.subjects.map((subject) => (
            <VaultCard
              key={subject.id}
              to={`/papers/${params.paperNumber}/${subject.id}`}
              title={subject.name}
              subtitle={`Paper ${subject.paper_number ?? params.paperNumber}`}
              metric={`${subject.questions} questions`}
              coverage={coverage(subject.attempted, subject.questions)}
              detail={`${subject.attempted} attempted / ${subject.errors} tallies`}
            />
          ))}
        </CardGrid>
      ) : null}

      {level === 'source' ? (
        <CardGrid>
          {tree.sources.map((source) => (
            <VaultCard
              key={source.source_type}
              to={`/papers/${params.paperNumber}/${params.subjectId}/${source.source_type}`}
              title={source.label}
              subtitle={source.source_type}
              metric={`${source.questions} questions`}
              coverage={coverage(source.attempted, source.questions)}
              detail={`${source.attempted} attempted / ${source.errors} tallies`}
            />
          ))}
        </CardGrid>
      ) : null}

      {level === 'collection' ? (
        <CardGrid>
          {tree.collections.map((collection) => (
            <VaultCard
              key={collection.key}
              to={`/papers/${params.paperNumber}/${params.subjectId}/${params.sourceType}/${encodeURIComponent(collection.key)}`}
              title={collection.label}
              subtitle={params.sourceType ?? 'source'}
              metric={`${collection.questions} questions`}
              coverage={coverage(collection.attempted, collection.questions)}
              detail={`${collection.attempted} attempted / ${collection.errors} tallies`}
            />
          ))}
        </CardGrid>
      ) : null}

      {level === 'questions' ? (
        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {tree.questions.map((question) => (
            <Link key={question.id} to={`/questions/${question.id}`} className="linear-card block p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-sm font-semibold text-ghost-100">
                  Q{question.question_number}{question.subquestion ?? ''}
                </div>
                <ChevronRight size={15} className="text-ghost-500" />
              </div>
              <div className="mt-3 line-clamp-3 min-h-[60px] text-[13px] leading-5 text-ghost-300">
                {question.clean_latex || 'No prompt text imported.'}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-ghost-500">
                <span>{question.attempt_count} attempts</span>
                <span>{question.error_count} errors</span>
                <span>{question.last_result ?? 'new'}</span>
              </div>
            </Link>
          ))}
          {!tree.questions.length ? (
            <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
              Import questions.csv for this paper path.
            </div>
          ) : null}
        </div>
      ) : null}

      {!tree.papers.length && level === 'paper' ? (
        <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
          Import papers.csv, topics.csv, questions.csv, then browse the vault by paper.
        </div>
      ) : null}
    </section>
  )
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{children}</div>
}

function VaultCard({
  title,
  subtitle,
  metric,
  detail,
  coverage: coverageLabel,
  to,
  icon: Icon = BookOpen
}: {
  title: string
  subtitle: string
  metric: string
  detail: string
  coverage: string
  to: string
  icon?: React.ElementType
}) {
  return (
    <Link to={to} className="linear-card block p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-10 w-10 place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-ghost-100">
          <Icon size={18} />
        </div>
        <div className="font-mono text-[13px] text-ghost-100">{coverageLabel}</div>
      </div>
      <div className="mt-4 text-xl font-semibold text-ghost-100">{title}</div>
      <div className="mt-1 text-sm text-ghost-500">{subtitle}</div>
      <div className="mt-5 text-sm font-medium text-ghost-100">{metric}</div>
      <div className="mt-1 text-[12px] text-ghost-500">{detail}</div>
    </Link>
  )
}

function PaperVaultCard({
  paperId,
  paperNumber,
  title,
  subtitle,
  metric,
  detail,
  coverage: coverageLabel,
  to,
  icon: Icon = BookOpen,
  onChanged
}: {
  paperId: string
  paperNumber: number
  title: string
  subtitle: string
  metric: string
  detail: string
  coverage: string
  to: string
  icon?: React.ElementType
  onChanged: () => Promise<unknown>
}) {
  const [editing, setEditing] = React.useState(false)
  const [name, setName] = React.useState(subtitle)

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = {
      paper_name: name,
      name,
      subject_name: name,
      paper_number: paperNumber,
      subject_id: paperIdentity(paperNumber).code,
      source_type: 'exam'
    }
    if (paperId.startsWith('paper-')) {
      await api.entities.create('papers', payload)
    } else {
      await api.entities.update('papers', paperId, payload)
    }
    setEditing(false)
    await onChanged()
  }

  return (
    <div className="linear-card p-5">
      <Link to={to} className="block">
        <div className="flex items-start justify-between gap-4">
          <div className="grid h-10 w-10 place-items-center rounded-md border border-ghost-800 bg-ghost-950 text-ghost-100">
            <Icon size={18} />
          </div>
          <div className="font-mono text-[13px] text-ghost-100">{coverageLabel}</div>
        </div>
        <div className="mt-4 text-xl font-semibold text-ghost-100">{title}</div>
        <div className="mt-1 text-sm text-ghost-500">{subtitle}</div>
        <div className="mt-5 text-sm font-medium text-ghost-100">{metric}</div>
        <div className="mt-1 text-[12px] text-ghost-500">{detail}</div>
      </Link>
      <details className="mt-3">
        <summary className="cursor-pointer list-none text-[11px] uppercase text-ghost-500" onClick={() => setEditing((value) => !value)}>Edit label</summary>
      </details>
      {editing ? (
        <form className="mt-2 flex gap-2" onSubmit={save}>
          <input className="input min-w-0 flex-1" value={name} onChange={(event) => setName(event.target.value)} />
          <button className="button-primary" type="submit">Save</button>
        </form>
      ) : null}
    </div>
  )
}

function BackLink({ level, params }: { level: string; params: Record<string, string | undefined> }) {
  const to =
    level === 'subject'
      ? '/papers'
      : level === 'source'
        ? `/papers/${params.paperNumber}`
        : level === 'collection'
          ? `/papers/${params.paperNumber}/${params.subjectId}`
          : `/papers/${params.paperNumber}/${params.subjectId}/${params.sourceType}`
  return (
    <Link className="button" to={to}>
      <ArrowLeft size={14} />
      Back
    </Link>
  )
}

function getLevel(params: Record<string, string | undefined>) {
  if (params.yearOrCollection) return 'questions'
  if (params.sourceType) return 'collection'
  if (params.subjectId) return 'source'
  if (params.paperNumber) return 'subject'
  return 'paper'
}

function titleFor(level: string, params: Record<string, string | undefined>) {
  if (level === 'paper') return 'Papers'
  if (level === 'subject') return `Paper ${params.paperNumber}: choose subject`
  if (level === 'source') return `${params.subjectId}: choose source`
  if (level === 'collection') return `${params.sourceType}: choose year or collection`
  return `${params.yearOrCollection}: questions`
}

function neglectedLabel(days?: number) {
  if (!days) return 'fresh'
  if (days >= 999) return 'never attempted'
  return `${days} days neglected`
}

function coverage(attempted: number, questions: number) {
  if (!questions) return '0%'
  return `${Math.round((attempted / questions) * 100)}%`
}

function paperIdentity(paperNumber: number) {
  if (paperNumber === 1) return { code: 'XSCH3101', name: 'Mathematics & Computer Science', icon: Cpu }
  if (paperNumber === 2) return { code: 'XSCH3102', name: 'General Mechanics & Materials', icon: DraftingCompass }
  if (paperNumber === 3) return { code: 'XSCH3103', name: 'Electronics, Electricity & Instrumentation', icon: Zap }
  return { code: `PAPER ${paperNumber}`, name: '', icon: BookOpen }
}
