import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChevronRight } from 'lucide-react'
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
  const { data, loading, error } = useAsyncData(() => api.vault.paperTree(filters), [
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
            <VaultCard
              key={paper.paper_number}
              to={`/papers/${paper.paper_number}`}
              title={`Paper ${paper.paper_number}`}
              subtitle={paper.paper_name}
              metric={`${paper.questions} questions`}
              detail={`${paper.attempted} attempted / ${paper.errors} error tallies / ${neglectedLabel(paper.neglected_days)}`}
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
              detail={`${subject.attempted} attempted / ${subject.errors} error tallies`}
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
              detail={`${source.attempted} attempted / ${source.errors} error tallies`}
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
              detail={`${collection.attempted} attempted / ${collection.errors} error tallies`}
            />
          ))}
        </CardGrid>
      ) : null}

      {level === 'questions' ? (
        <div className="grid gap-3">
          {tree.questions.map((question) => (
            <Link key={question.id} to={`/questions/${question.id}`} className="panel flex flex-wrap items-center gap-4 p-4 transition hover:border-ghost-700 hover:bg-ghost-850">
              <div className="grid h-12 w-12 place-items-center rounded-md border border-ghost-800 bg-ghost-950 font-mono text-sm text-ghost-100">
                Q{question.question_number}{question.subquestion ?? ''}
              </div>
              <div className="min-w-[240px] flex-1">
                <div className="text-sm font-semibold text-ghost-100">{question.question_type ?? 'Question'}</div>
                <div className="mt-1 line-clamp-2 text-[12px] text-ghost-500">{question.clean_latex || 'No prompt text imported yet.'}</div>
              </div>
              <div className="text-[12px] text-ghost-500">
                {question.attempt_count} attempts / {question.error_count} errors / {question.last_result ?? 'new'}
              </div>
              <ChevronRight size={16} className="text-ghost-500" />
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
  to
}: {
  title: string
  subtitle: string
  metric: string
  detail: string
  to: string
}) {
  return (
    <Link to={to} className="rounded-lg border border-ghost-800 bg-ghost-900 p-5 transition hover:border-ghost-700 hover:bg-ghost-850">
      <BookOpen size={20} className="text-ghost-400" />
      <div className="mt-4 text-xl font-semibold text-ghost-100">{title}</div>
      <div className="mt-1 text-sm text-ghost-400">{subtitle}</div>
      <div className="mt-5 text-sm font-medium text-ghost-100">{metric}</div>
      <div className="mt-1 text-[12px] text-ghost-500">{detail}</div>
    </Link>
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
