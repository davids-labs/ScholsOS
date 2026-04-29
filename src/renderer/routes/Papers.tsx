import React from 'react'
import { Grid3X3, Plus } from 'lucide-react'
import { api, useAsyncData } from '../api'
import { ErrorState, LoadingState, PageHeader, QuickCreate, StatusBadge } from '../components'
import { Paper, Question } from '@shared/types'

export default function Papers() {
  const { data: papers, loading, error, reload } = useAsyncData(() => api.entities.list<Paper>('papers'), [])
  const questions = useAsyncData(() => api.entities.list<Question>('questions'), [])

  if (loading) return <LoadingState />
  if (error) return <div className="page"><ErrorState message={error} /></div>

  return (
    <section className="page">
      <PageHeader eyebrow="Papers" title="Kill-Zone matrix">
        <QuickCreate
          title="Add Paper"
          fields={[
            { name: 'name', label: 'Name' },
            { name: 'paper_number', label: 'Paper number', type: 'number' },
            { name: 'year', label: 'Year', type: 'number' },
            { name: 'duration_minutes', label: 'Duration minutes', type: 'number' }
          ]}
          onSubmit={async (values) => {
            await api.entities.create('papers', values)
            await reload()
          }}
        />
      </PageHeader>

      <div className="grid gap-4">
        {(papers ?? []).map((paper) => {
          const cells = (questions.data ?? []).filter((question) => Number(question.paper_number) === Number(paper.paper_number))
          return (
            <div key={paper.id} className="panel overflow-hidden">
              <div className="panel-header">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-ghost-100">
                    <Grid3X3 size={16} />
                    {paper.name}
                  </div>
                  <div className="mt-1 text-[12px] text-ghost-500">
                    {cells.length} questions tracked. Rows collapse to year x question cells once imported.
                  </div>
                </div>
                <button
                  className="button"
                  onClick={() =>
                    api.entities
                      .create('questions', {
                        paper_number: paper.paper_number,
                        year: paper.year,
                        question_number: String(cells.length + 1),
                        status: 'Triage'
                      })
                      .then(() => questions.reload())
                  }
                >
                  <Plus size={14} />
                  Shell Question
                </button>
              </div>
              <div className="overflow-auto p-4">
                <div className="grid min-w-[720px] grid-cols-8 gap-2">
                  {cells.map((question) => (
                    <div key={question.id} className="rounded-md border border-ghost-800 bg-ghost-950 p-3">
                      <div className="text-[12px] font-semibold text-ghost-100">
                        {question.year} Q{question.question_number}{question.subquestion}
                      </div>
                      <div className="mt-2"><StatusBadge status={question.status} /></div>
                      <div className="mt-2 truncate text-[11px] text-ghost-500">{question.topic_tags?.join(', ') || 'Untagged'}</div>
                    </div>
                  ))}
                  {!cells.length ? (
                    <div className="col-span-8 grid min-h-[160px] place-items-center text-sm text-ghost-500">
                      Import questions.csv or create shell questions for this paper.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )
        })}
        {!papers?.length ? (
          <div className="panel grid min-h-[260px] place-items-center text-center text-sm text-ghost-500">
            Import papers.csv first, then questions.csv. The matrix gets useful once every year/question shell exists.
          </div>
        ) : null}
      </div>
    </section>
  )
}
