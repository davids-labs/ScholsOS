import React from 'react'
import { IPC_CHANNELS } from '@shared/ipc'
import {
  ActiveWork,
  AnalyticsSnapshot,
  DashboardSummary,
  EntityTable,
  ErrorTally,
  ImportEntity,
  ImportReport,
  PaperTree,
  PaperTreeFilters,
  PlanBlock,
  QuestionDetail,
  ReattemptItem,
  TopicDetail,
  VaultDrill,
  VaultPaper,
  VaultQuestion,
  VaultSubject,
  VaultTopic,
  WorkspaceInfo
} from '@shared/types'

export const api = {
  app: {
    healthCheck: () => window.schols.invoke(IPC_CHANNELS.app.healthCheck)
  },
  workspace: {
    get: () => window.schols.invoke<WorkspaceInfo>(IPC_CHANNELS.workspace.get),
    createDefault: () => window.schols.invoke<WorkspaceInfo>(IPC_CHANNELS.workspace.createDefault),
    setPath: (path: string) => window.schols.invoke<WorkspaceInfo>(IPC_CHANNELS.workspace.setPath, { path }),
    reveal: () => window.schols.invoke(IPC_CHANNELS.workspace.reveal)
  },
  entities: {
    list: <T = Record<string, unknown>>(table: EntityTable, filters?: Record<string, unknown>) =>
      window.schols.invoke<T[]>(IPC_CHANNELS.entities.list, { table, filters }),
    get: <T = Record<string, unknown>>(table: EntityTable, id: string) =>
      window.schols.invoke<T | null>(IPC_CHANNELS.entities.get, { table, id }),
    create: <T = Record<string, unknown>>(table: EntityTable, data: Record<string, unknown>) =>
      window.schols.invoke<T>(IPC_CHANNELS.entities.create, { table, data }),
    update: <T = Record<string, unknown>>(table: EntityTable, id: string, patch: Record<string, unknown>) =>
      window.schols.invoke<T>(IPC_CHANNELS.entities.update, { table, id, patch }),
    archive: <T = Record<string, unknown>>(table: EntityTable, id: string) =>
      window.schols.invoke<T>(IPC_CHANNELS.entities.archive, { table, id }),
    delete: <T = { deleted: boolean; fileDeleted?: boolean; filePath?: string }>(
      table: EntityTable,
      id: string,
      options?: { deleteStoredFile?: boolean }
    ) => window.schols.invoke<T>(IPC_CHANNELS.entities.delete, { table, id, ...options })
  },
  vault: {
    subjects: () => window.schols.invoke<VaultSubject[]>(IPC_CHANNELS.vault.subjects),
    papers: () => window.schols.invoke<VaultPaper[]>(IPC_CHANNELS.vault.papers),
    paperTree: (filters?: PaperTreeFilters) =>
      window.schols.invoke<PaperTree>(IPC_CHANNELS.vault.paperTree, filters ?? {}),
    nextQuestion: () => window.schols.invoke(IPC_CHANNELS.vault.nextQuestion),
    questionMatrix: (paper_number?: number) =>
      window.schols.invoke(IPC_CHANNELS.vault.questionMatrix, { paper_number }),
    topics: (filters?: Record<string, unknown>) =>
      window.schols.invoke<VaultTopic[]>(IPC_CHANNELS.vault.topics, filters ?? {}),
    topicClusters: () => window.schols.invoke(IPC_CHANNELS.vault.topicClusters),
    topicDetail: (topicId: string) =>
      window.schols.invoke<TopicDetail>(IPC_CHANNELS.vault.topicDetail, { topicId }),
    questionDetail: (questionId: string) =>
      window.schols.invoke<QuestionDetail>(IPC_CHANNELS.vault.questionDetail, { questionId }),
    similarQuestions: (questionId: string) =>
      window.schols.invoke<VaultQuestion[]>(IPC_CHANNELS.vault.similarQuestions, { questionId }),
    questionDrills: (questionId: string) =>
      window.schols.invoke(IPC_CHANNELS.vault.questionDrills, { questionId }),
    logAttemptWithScreenshot: (payload: Record<string, unknown>) =>
      window.schols.invoke(IPC_CHANNELS.vault.logAttemptWithScreenshot, payload)
  },
  imports: {
    templates: () => window.schols.invoke<Array<{ name: string; type: string }>>(IPC_CHANNELS.imports.templates),
    templateContent: (name: string) =>
      window.schols.invoke<{ name: string; content: string }>(IPC_CHANNELS.imports.templateContent, { name }),
    previewCsv: (entity: ImportEntity, csvText: string) =>
      window.schols.invoke(IPC_CHANNELS.imports.previewCsv, { entity, csvText }),
    importCsv: (
      entity: ImportEntity,
      csvText: string,
      conflict: 'skip' | 'update' | 'duplicate' = 'skip',
      options?: { sourceName?: string; sourceType?: 'file' | 'paste' | 'seed' }
    ) =>
      window.schols.invoke<ImportReport>(IPC_CHANNELS.imports.importCsv, { entity, csvText, conflict, ...options }),
    chooseCsvAndImport: (entity: ImportEntity, conflict: 'skip' | 'update' | 'duplicate' = 'skip') =>
      window.schols.invoke<ImportReport | { canceled: true }>(IPC_CHANNELS.imports.chooseCsvAndImport, {
        entity,
        conflict
      }),
    importAiFeedback: (jsonText: string) =>
      window.schols.invoke(IPC_CHANNELS.imports.importAiFeedback, { jsonText }),
    openStoredCsv: (batchId: string) =>
      window.schols.invoke<{ ok: boolean; error?: string; filePath?: string }>(IPC_CHANNELS.imports.openStoredCsv, { batchId }),
    deleteStoredCsv: (batchId: string) =>
      window.schols.invoke<{ ok: boolean; filePath?: string }>(IPC_CHANNELS.imports.deleteStoredCsv, { batchId })
  },
  sessions: {
    start: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.sessions.start, payload),
    pause: (id: string) => window.schols.invoke(IPC_CHANNELS.sessions.pause, { id }),
    resume: (id: string) => window.schols.invoke(IPC_CHANNELS.sessions.resume, { id }),
    completeSubtask: (id: string, actualSeconds?: number) =>
      window.schols.invoke(IPC_CHANNELS.sessions.completeSubtask, { id, actualSeconds }),
    complete: (id: string, summary?: string) => window.schols.invoke(IPC_CHANNELS.sessions.complete, { id, summary }),
    abandon: (id: string, reason?: string) => window.schols.invoke(IPC_CHANNELS.sessions.abandon, { id, reason })
  },
  attempts: {
    start: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.attempts.start, payload),
    create: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.attempts.create, payload),
    attachScreenshot: (payload: Record<string, unknown>) =>
      window.schols.invoke(IPC_CHANNELS.attempts.attachScreenshot, payload),
    listForQuestion: (questionId: string) =>
      window.schols.invoke(IPC_CHANNELS.attempts.listForQuestion, { questionId }),
    mark: (id: string, patch: Record<string, unknown>) =>
      window.schols.invoke(IPC_CHANNELS.attempts.mark, { id, patch }),
    exportAiBundle: (id: string) =>
      window.schols.invoke<{ bundle: string; file: string }>(IPC_CHANNELS.attempts.exportAiBundle, { id })
  },
  errors: {
    tally: (payload: Record<string, unknown>) => window.schols.invoke<ErrorTally>(IPC_CHANNELS.errors.tally, payload),
    listTallies: (filters?: Record<string, unknown>) =>
      window.schols.invoke<ErrorTally[]>(IPC_CHANNELS.errors.listTallies, filters ?? {}),
    listForQuestion: (questionId: string) =>
      window.schols.invoke<ErrorTally[]>(IPC_CHANNELS.errors.listForQuestion, { questionId }),
    resolve: (id: string, resolutionAttemptId?: string, overrideReason?: string) =>
      window.schols.invoke(IPC_CHANNELS.errors.resolve, { id, resolutionAttemptId, overrideReason }),
    reopen: (id: string) => window.schols.invoke(IPC_CHANNELS.errors.reopen, { id })
  },
  reattempts: {
    list: () => window.schols.invoke<ReattemptItem[]>(IPC_CHANNELS.reattempts.list),
    snooze: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.reattempts.snooze, payload)
  },
  drills: {
    list: () => window.schols.invoke<VaultDrill[]>(IPC_CHANNELS.drills.list),
    queueDue: (limit?: number) => window.schols.invoke(IPC_CHANNELS.drills.queueDue, { limit }),
    submitResult: (id: string, result: 'pass' | 'fail' | 'shaky', durationSeconds?: number) =>
      window.schols.invoke(IPC_CHANNELS.drills.submitResult, { id, result, durationSeconds }),
    morningKillTest: () => window.schols.invoke(IPC_CHANNELS.drills.morningKillTest),
    battleStations: () => window.schols.invoke(IPC_CHANNELS.drills.battleStations),
    killQueue: () => window.schols.invoke(IPC_CHANNELS.drills.killQueue)
  },
  materials: {
    listForContext: (payload: Record<string, unknown>) =>
      window.schols.invoke(IPC_CHANNELS.materials.listForContext, payload),
    readDataUrl: (id: string) =>
      window.schols.invoke<{ dataUrl: string; mimeType: string; filename: string; filePath?: string }>(
        IPC_CHANNELS.materials.readDataUrl,
        { id }
      ),
    openPath: (id: string) => window.schols.invoke(IPC_CHANNELS.materials.openPath, { id }),
    chooseAndImport: (linkedType?: string, linkedId?: string) =>
      window.schols.invoke(IPC_CHANNELS.materials.chooseAndImport, { linkedType, linkedId }),
    attachClipboardImage: (dataUrl: string | undefined, linkedType: string, linkedId: string) =>
      window.schols.invoke(IPC_CHANNELS.materials.attachClipboardImage, { dataUrl, linkedType, linkedId }),
    readAttachmentDataUrl: (id: string) =>
      window.schols.invoke<{ dataUrl: string; mimeType: string; filename: string; filePath?: string }>(
        IPC_CHANNELS.materials.readAttachmentDataUrl,
        { id }
      ),
    link: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.materials.link, payload)
  },
  plan: {
    listBlocks: (filters?: Record<string, unknown>) =>
      window.schols.invoke<PlanBlock[]>(IPC_CHANNELS.plan.listBlocks, filters ?? {}),
    createBlock: (payload: Record<string, unknown>) => window.schols.invoke<PlanBlock>(IPC_CHANNELS.plan.createBlock, payload),
    updateBlock: (id: string, patch: Record<string, unknown>) =>
      window.schols.invoke<PlanBlock>(IPC_CHANNELS.plan.updateBlock, { id, patch }),
    deleteBlock: (id: string) => window.schols.invoke(IPC_CHANNELS.plan.deleteBlock, { id })
  },
  activeWork: {
    get: () => window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.get),
    startQuestion: (payload: Record<string, unknown>) =>
      window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.startQuestion, payload),
    pause: () => window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.pause),
    resume: () => window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.resume),
    complete: () => window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.complete),
    abandon: () => window.schols.invoke<ActiveWork>(IPC_CHANNELS.activeWork.abandon)
  },
  analytics: {
    dashboard: () => window.schols.invoke<DashboardSummary>(IPC_CHANNELS.analytics.dashboard),
    progress: () => window.schols.invoke<AnalyticsSnapshot>(IPC_CHANNELS.analytics.progress)
  },
  tools: {
    copyToClipboard: (text: string) => window.schols.invoke(IPC_CHANNELS.tools.copyToClipboard, { text })
  },
  backup: {
    createSnapshot: (reason?: string) => window.schols.invoke(IPC_CHANNELS.backup.createSnapshot, { reason }),
    exportFull: () => window.schols.invoke<string>(IPC_CHANNELS.backup.exportFull),
    importFull: (jsonText: string) => window.schols.invoke(IPC_CHANNELS.backup.importFull, { jsonText })
  },
  sync: {
    status: () => window.schols.invoke(IPC_CHANNELS.sync.status),
    configureRemote: (remote: string) => window.schols.invoke(IPC_CHANNELS.sync.configureRemote, { remote }),
    run: () => window.schols.invoke(IPC_CHANNELS.sync.run),
    replayEvents: () => window.schols.invoke(IPC_CHANNELS.sync.replayEvents)
  },
  focus: {
    logEvent: (payload: Record<string, unknown>) => window.schols.invoke(IPC_CHANNELS.focus.logEvent, payload),
    emergencyUnlock: (payload: Record<string, unknown>) =>
      window.schols.invoke(IPC_CHANNELS.focus.emergencyUnlock, payload)
  }
}

export function useAsyncData<T>(loader: () => Promise<T>, deps: React.DependencyList) {
  const [data, setData] = React.useState<T | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    loader()
      .then((value) => {
        if (alive) setData(value)
      })
      .catch((err) => {
        if (alive) setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, deps)

  return { data, loading, error, reload: () => loader().then(setData) }
}
