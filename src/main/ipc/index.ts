import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { BrowserWindow, IpcMain, dialog, shell, clipboard } from 'electron'
import { IPC_CHANNELS } from '../../shared/ipc'
import { EntityTable, ImportEntity } from '../../shared/types'
import {
  TEMPLATE_FILES,
  archiveEntity,
  abandonActiveSession,
  completeSession,
  completeSubtask,
  completeActiveSession,
  configureRemote,
  createAttemptSimple,
  createDefaultWorkspace,
  createEntity,
  deleteEntity,
  createErrorTallySimple,
  createPlanBlock,
  createSnapshot,
  dashboardSummary,
  deletePlanBlock,
  emergencyUnlock,
  exportAiBundle,
  exportFull,
  getEntity,
  getActiveSession,
  getQuestionDetail,
  getTopicDetail,
  getWorkspace,
  healthCheck,
  importAiFeedback,
  importCsv,
  importFull,
  listDrills,
  listErrorTallies,
  listEntities,
  listMaterialsForContext,
  listPaperTree,
  listPlanBlocks,
  listQuestionDrills,
  listReattemptQueueSimple,
  listSimilarQuestions,
  listSubjects,
  listVaultPapers,
  listVaultTopics,
  logFocusEvent,
  markAttempt,
  morningKillTest,
  pauseActiveSession,
  pauseSession,
  previewCsv,
  queueDueDrills,
  reopenError,
  replayEvents,
  resolveError,
  resolveErrorTally,
  resumeActiveSession,
  examSimLaunch,
  examSimUpdateQuestion,
  examSimComplete,
  examSimScore,
  examSimHistory,
  examSimResume,
  resumeSession,
  runSync,
  setWorkspacePath,
  simplifiedAnalytics,
  snoozeReattempt,
  startAttempt,
  startSessionForQuestion,
  startSession,
  submitDrillResult,
  syncStatus,
  vaultQuestionMatrix,
  vaultNextQuestion,
  vaultTopicClusters,
  vaultLogAttemptWithScreenshot,
  drillsBattleStations,
  drillsKillQueue,
  updateEntity,
  updatePlanBlock
} from '../db'

type RequestPayload = Record<string, any>

export function registerIpcHandlers(ipcMain: IpcMain) {
  ipcMain.handle(IPC_CHANNELS.app.healthCheck, async () => {
    return { ok: true, ts: Date.now(), db: await healthCheck() }
  })

  ipcMain.handle(IPC_CHANNELS.workspace.get, async () => getWorkspace())
  ipcMain.handle(IPC_CHANNELS.workspace.createDefault, async () => createDefaultWorkspace())
  ipcMain.handle(IPC_CHANNELS.workspace.setPath, async (_evt, payload: { path: string }) =>
    setWorkspacePath(payload.path)
  )
  ipcMain.handle(IPC_CHANNELS.workspace.reveal, async () => {
    await shell.openPath(getWorkspace().path)
    return { ok: true }
  })

  ipcMain.handle(IPC_CHANNELS.entities.list, async (_evt, payload: { table: EntityTable; filters?: RequestPayload }) =>
    listEntities(payload.table, payload.filters)
  )
  ipcMain.handle(IPC_CHANNELS.entities.get, async (_evt, payload: { table: EntityTable; id: string }) =>
    getEntity(payload.table, payload.id)
  )
  ipcMain.handle(IPC_CHANNELS.entities.create, async (_evt, payload: { table: EntityTable; data: RequestPayload }) =>
    createEntity(payload.table, payload.data)
  )
  ipcMain.handle(IPC_CHANNELS.entities.update, async (_evt, payload: { table: EntityTable; id: string; patch: RequestPayload }) =>
    updateEntity(payload.table, payload.id, payload.patch)
  )
  ipcMain.handle(IPC_CHANNELS.entities.archive, async (_evt, payload: { table: EntityTable; id: string }) =>
    archiveEntity(payload.table, payload.id)
  )
  ipcMain.handle(
    IPC_CHANNELS.entities.delete,
    async (_evt, payload: { table: EntityTable; id: string; deleteStoredFile?: boolean }) => {
      const fileResult = payload.deleteStoredFile ? deleteStoredFileForEntity(payload.id) : {}
      const deleteResult = deleteEntity(payload.table, payload.id)
      return { ...deleteResult, ...fileResult }
    }
  )

  ipcMain.handle(IPC_CHANNELS.vault.subjects, async () => listSubjects())
  ipcMain.handle(IPC_CHANNELS.vault.papers, async () => listVaultPapers())
  ipcMain.handle(IPC_CHANNELS.vault.paperTree, async (_evt, payload: RequestPayload) => listPaperTree(payload ?? {}))
  ipcMain.handle(IPC_CHANNELS.vault.questionMatrix, async (_evt, payload: { paper_number?: number }) => vaultQuestionMatrix(payload?.paper_number))
  ipcMain.handle(IPC_CHANNELS.vault.nextQuestion, async () => vaultNextQuestion())
  ipcMain.handle(IPC_CHANNELS.vault.topicClusters, async () => vaultTopicClusters())
  ipcMain.handle(IPC_CHANNELS.vault.topics, async (_evt, payload: RequestPayload) => listVaultTopics(payload ?? {}))
  ipcMain.handle(IPC_CHANNELS.vault.topicDetail, async (_evt, payload: { topicId: string }) =>
    getTopicDetail(payload.topicId)
  )
  ipcMain.handle(IPC_CHANNELS.vault.logAttemptWithScreenshot, async (_evt, payload: RequestPayload) =>
    vaultLogAttemptWithScreenshot(payload)
  )
  ipcMain.handle(IPC_CHANNELS.vault.questionDetail, async (_evt, payload: { questionId: string }) =>
    getQuestionDetail(payload.questionId)
  )
  ipcMain.handle(IPC_CHANNELS.vault.similarQuestions, async (_evt, payload: { questionId: string }) =>
    listSimilarQuestions(payload.questionId)
  )
  ipcMain.handle(IPC_CHANNELS.vault.questionDrills, async (_evt, payload: { questionId: string }) =>
    listQuestionDrills(payload.questionId)
  )

  ipcMain.handle(IPC_CHANNELS.imports.templates, async () =>
    Object.keys(TEMPLATE_FILES).map((name) => ({
      name,
      type: name.endsWith('.json') ? 'json' : name.endsWith('.md') ? 'markdown' : 'csv'
    }))
  )
  ipcMain.handle(IPC_CHANNELS.imports.templateContent, async (_evt, payload: { name: string }) => {
    const content = TEMPLATE_FILES[payload.name]
    if (!content) throw new Error(`Unknown template ${payload.name}`)
    return { name: payload.name, content }
  })
  ipcMain.handle(IPC_CHANNELS.imports.previewCsv, async (_evt, payload: { entity: ImportEntity; csvText: string }) =>
    previewCsv(payload.entity, payload.csvText)
  )
  ipcMain.handle(
    IPC_CHANNELS.imports.importCsv,
    async (
      _evt,
      payload: {
        entity: ImportEntity
        csvText: string
        conflict?: 'skip' | 'update' | 'duplicate'
        sourceName?: string
        sourceType?: 'file' | 'paste' | 'seed'
      }
    ) =>
      importCsv(payload.entity, payload.csvText, payload.conflict, {
        sourceName: payload.sourceName,
        sourceType: payload.sourceType ?? 'paste'
      })
  )
  ipcMain.handle(
    IPC_CHANNELS.imports.chooseCsvAndImport,
    async (_evt, payload: { entity: ImportEntity; conflict?: 'skip' | 'update' | 'duplicate' }) => {
      const result = await dialog.showOpenDialog({
        title: `Import ${payload.entity} CSV`,
        filters: [{ name: 'CSV', extensions: ['csv'] }],
        properties: ['openFile']
      })
      if (result.canceled || !result.filePaths[0]) return { canceled: true }
      const filePath = result.filePaths[0]
      const csvText = fs.readFileSync(filePath, 'utf8')
      return importCsv(payload.entity, csvText, payload.conflict, {
        sourceName: path.basename(filePath),
        sourcePath: filePath,
        sourceType: 'file'
      })
    }
  )
  ipcMain.handle(IPC_CHANNELS.imports.importAiFeedback, async (_evt, payload: { jsonText: string }) =>
    importAiFeedback(payload.jsonText)
  )
  ipcMain.handle(IPC_CHANNELS.imports.openStoredCsv, async (_evt, payload: { batchId: string }) => {
    const { fullPath } = resolveStoredImportCsv(payload.batchId)
    const result = await shell.openPath(fullPath)
    return { ok: result === '', error: result || undefined, filePath: fullPath }
  })
  ipcMain.handle(IPC_CHANNELS.imports.deleteStoredCsv, async (_evt, payload: { batchId: string }) => {
    const { batch, fullPath } = resolveStoredImportCsv(payload.batchId)
    if (fs.existsSync(fullPath)) {
      if (!fs.statSync(fullPath).isFile()) throw new Error('Refusing to delete a non-file import path')
      fs.rmSync(fullPath, { force: true })
    }
    updateEntity('import_batches', batch.id, {
      stored_csv_deleted_at: new Date().toISOString(),
      deleted_csv_path: batch.stored_csv_path,
      stored_csv_path: null
    })
    return { ok: true, filePath: fullPath }
  })

  ipcMain.handle(IPC_CHANNELS.sessions.start, async (_evt, payload: RequestPayload) => startSession(payload))
  ipcMain.handle(IPC_CHANNELS.sessions.pause, async (_evt, payload: { id: string }) => pauseSession(payload.id))
  ipcMain.handle(IPC_CHANNELS.sessions.resume, async (_evt, payload: { id: string }) => resumeSession(payload.id))
  ipcMain.handle(IPC_CHANNELS.sessions.completeSubtask, async (_evt, payload: { id: string; actualSeconds?: number }) =>
    completeSubtask(payload.id, payload.actualSeconds)
  )
  ipcMain.handle(IPC_CHANNELS.sessions.complete, async (_evt, payload: { id: string; summary?: string }) =>
    completeSession(payload.id, payload.summary)
  )
  ipcMain.handle(IPC_CHANNELS.sessions.abandon, async (_evt, payload: { id: string; reason?: string }) =>
    updateEntity('sessions', payload.id, { status: 'abandoned', summary: payload.reason })
  )

  ipcMain.handle(IPC_CHANNELS.attempts.start, async (_evt, payload: RequestPayload) => startAttempt(payload))
  ipcMain.handle(IPC_CHANNELS.attempts.create, async (_evt, payload: RequestPayload) => createAttemptSimple(payload))
  ipcMain.handle(IPC_CHANNELS.attempts.listForQuestion, async (_evt, payload: { questionId: string }) =>
    listEntities('attempts', { question_id: payload.questionId })
  )
  ipcMain.handle(IPC_CHANNELS.attempts.attachScreenshot, async (_evt, payload: RequestPayload) =>
    attachAttemptScreenshot(payload)
  )
  ipcMain.handle(IPC_CHANNELS.attempts.mark, async (_evt, payload: { id: string; patch: RequestPayload }) =>
    markAttempt(payload.id, payload.patch)
  )
  ipcMain.handle(IPC_CHANNELS.attempts.exportAiBundle, async (_evt, payload: { id: string }) =>
    exportAiBundle(payload.id)
  )

  ipcMain.handle(IPC_CHANNELS.errors.tally, async (_evt, payload: RequestPayload) => createErrorTallySimple(payload))
  ipcMain.handle(IPC_CHANNELS.errors.listTallies, async (_evt, payload: RequestPayload) =>
    listErrorTallies(payload ?? {})
  )
  ipcMain.handle(IPC_CHANNELS.errors.listForQuestion, async (_evt, payload: { questionId: string }) =>
    listErrorTallies({ question_id: payload.questionId })
  )
  ipcMain.handle(IPC_CHANNELS.errors.resolve, async (_evt, payload: { id: string; resolutionAttemptId?: string; overrideReason?: string }) =>
    payload.id.startsWith('ETAL') || getEntity('error_tallies', payload.id)
      ? resolveErrorTally(payload.id)
      : resolveError(payload.id, payload.resolutionAttemptId, payload.overrideReason)
  )

  ipcMain.handle(IPC_CHANNELS.reattempts.list, async () => listReattemptQueueSimple())
  ipcMain.handle(IPC_CHANNELS.reattempts.snooze, async (_evt, payload: RequestPayload) => snoozeReattempt(payload))

  ipcMain.handle(IPC_CHANNELS.activeWork.get, async () => getActiveSession())
  ipcMain.handle(IPC_CHANNELS.activeWork.startQuestion, async (_evt, payload: RequestPayload) =>
    startSessionForQuestion(payload)
  )
  ipcMain.handle(IPC_CHANNELS.activeWork.pause, async () => pauseActiveSession())
  ipcMain.handle(IPC_CHANNELS.activeWork.resume, async () => resumeActiveSession())
  ipcMain.handle(IPC_CHANNELS.activeWork.complete, async () => completeActiveSession())
  ipcMain.handle(IPC_CHANNELS.activeWork.abandon, async () => abandonActiveSession())

  ipcMain.handle(IPC_CHANNELS.plan.listBlocks, async (_evt, payload: RequestPayload) =>
    listPlanBlocks(payload ?? {})
  )
  ipcMain.handle(IPC_CHANNELS.plan.createBlock, async (_evt, payload: RequestPayload) => createPlanBlock(payload))
  ipcMain.handle(IPC_CHANNELS.plan.updateBlock, async (_evt, payload: { id: string; patch: RequestPayload }) =>
    updatePlanBlock(payload.id, payload.patch)
  )
  ipcMain.handle(IPC_CHANNELS.plan.deleteBlock, async (_evt, payload: { id: string }) => deletePlanBlock(payload.id))

  ipcMain.handle(IPC_CHANNELS.errors.reopen, async (_evt, payload: { id: string }) => reopenError(payload.id))

  ipcMain.handle(IPC_CHANNELS.drills.queueDue, async (_evt, payload: { limit?: number }) => queueDueDrills(payload?.limit))
  ipcMain.handle(IPC_CHANNELS.drills.list, async () => listDrills())
  ipcMain.handle(
    IPC_CHANNELS.drills.submitResult,
    async (_evt, payload: { id: string; result: 'pass' | 'fail' | 'shaky'; durationSeconds?: number }) =>
      submitDrillResult(payload.id, payload.result, payload.durationSeconds)
  )
  ipcMain.handle(IPC_CHANNELS.drills.morningKillTest, async () => morningKillTest())
  ipcMain.handle(IPC_CHANNELS.drills.battleStations, async () => drillsBattleStations())
  ipcMain.handle(IPC_CHANNELS.drills.killQueue, async () => drillsKillQueue())

  ipcMain.handle(IPC_CHANNELS.materials.listForContext, async (_evt, payload: RequestPayload) =>
    listMaterialsForContext(payload ?? {})
  )
  ipcMain.handle(IPC_CHANNELS.materials.chooseAndImport, async (_evt, payload: { linkedType?: string; linkedId?: string; linked_type?: string; linked_id?: string }) => {
    const result = await dialog.showOpenDialog({
      title: 'Import materials',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Study files', extensions: ['pdf', 'png', 'jpg', 'jpeg', 'md', 'txt', 'csv', 'json'] },
        { name: 'All files', extensions: ['*'] }
      ]
    })
    if (result.canceled) return []
    const workspace = getWorkspace()
    const linkedType = payload.linkedType ?? payload.linked_type
    const linkedId = payload.linkedId ?? payload.linked_id
    const baseSortOrder = nextLinkedMaterialSortOrder(linkedType, linkedId)
    return result.filePaths.map((filePath, index) =>
      importMaterialFile(filePath, workspace.path, linkedType, linkedId, baseSortOrder === undefined ? undefined : baseSortOrder + index)
    )
  })
  ipcMain.handle(
    IPC_CHANNELS.materials.attachClipboardImage,
    async (_evt, payload: { dataUrl?: string; linkedType: string; linkedId: string }) => {
      let buffer: Buffer
      if (payload.dataUrl) {
        const [, base64] = payload.dataUrl.split(',')
        buffer = Buffer.from(base64, 'base64')
      } else {
        const image = clipboard.readImage()
        if (image.isEmpty()) throw new Error('No screenshot image found on clipboard')
        buffer = image.toPNG()
      }
      const hash = crypto.createHash('sha256').update(buffer).digest('hex')
      const workspace = getWorkspace()
      const storedPath = path.join('materials', 'screenshots', `${hash}.png`)
      const fullPath = path.join(workspace.path, storedPath)
      fs.mkdirSync(path.dirname(fullPath), { recursive: true })
      fs.writeFileSync(fullPath, buffer)
      return createEntity('resource_attachments', {
        original_filename: `${hash}.png`,
        stored_path: storedPath,
        file_path: storedPath,
        mime_type: 'image/png',
        hash,
        size_bytes: buffer.length,
        linked_entity_type: payload.linkedType,
        linked_entity_id: payload.linkedId,
        sort_order: nextLinkedMaterialSortOrder(payload.linkedType, payload.linkedId),
        title: 'Clipboard screenshot'
      })
    }
  )
  ipcMain.handle(IPC_CHANNELS.materials.readAttachmentDataUrl, async (_evt, payload: { id: string }) => {
    return readStoredFileDataUrl(payload.id)
  })
  ipcMain.handle(IPC_CHANNELS.materials.readDataUrl, async (_evt, payload: { id: string }) => {
    return readStoredFileDataUrl(payload.id)
  })
  ipcMain.handle(IPC_CHANNELS.materials.openPath, async (_evt, payload: { id: string }) => {
    const { fullPath } = resolveStoredFile(payload.id)
    const result = await shell.openPath(fullPath)
    return { ok: result === '', error: result || undefined }
  })
  ipcMain.handle(IPC_CHANNELS.materials.link, async (_evt, payload: RequestPayload) =>
    createEntity('material_links', {
      material_id: payload.material_id,
      linked_type: payload.linked_type,
      linked_id: payload.linked_id,
      title: `${payload.linked_type}:${payload.linked_id}`
    })
  )

  ipcMain.handle(IPC_CHANNELS.analytics.dashboard, async () => dashboardSummary())
  ipcMain.handle(IPC_CHANNELS.analytics.progress, async () => simplifiedAnalytics())

  // Exam simulation handlers
  ipcMain.handle(IPC_CHANNELS.examSim.launch, async (_evt, payload: RequestPayload) => examSimLaunch(payload))
  ipcMain.handle(IPC_CHANNELS.examSim.updateQuestion, async (_evt, payload: RequestPayload) =>
    examSimUpdateQuestion(payload.simId ?? payload.sim_id ?? payload.sim, payload.patch ?? payload)
  )
  ipcMain.handle(IPC_CHANNELS.examSim.complete, async (_evt, payload: RequestPayload) => examSimComplete(payload.simId ?? payload.sim_id ?? payload.id, payload.patch ?? payload))
  ipcMain.handle(IPC_CHANNELS.examSim.score, async (_evt, payload: RequestPayload) => examSimScore(payload.simId ?? payload.sim_id ?? payload.id, payload.marks ?? payload))
  ipcMain.handle(IPC_CHANNELS.examSim.generateRepairPack, async () => {
    // For now, reuse existing createErrorTallySimple and drill creation heuristics
    // Minimal response: acknowledge and return stub
    return { ok: true, created: 0 }
  })
  ipcMain.handle(IPC_CHANNELS.examSim.history, async (_evt, payload: RequestPayload) => examSimHistory(payload?.limit ?? 50))
  ipcMain.handle(IPC_CHANNELS.examSim.resume, async (_evt, payload: RequestPayload) => examSimResume(payload.simId ?? payload.sim_id ?? payload.id))

  ipcMain.handle(IPC_CHANNELS.backup.createSnapshot, async (_evt, payload: { reason?: string }) =>
    createSnapshot(payload?.reason ?? 'manual')
  )
  ipcMain.handle(IPC_CHANNELS.backup.exportFull, async () => exportFull())
  ipcMain.handle(IPC_CHANNELS.backup.importFull, async (_evt, payload: { jsonText: string }) =>
    importFull(payload.jsonText)
  )

  ipcMain.handle(IPC_CHANNELS.sync.status, async () => syncStatus())
  ipcMain.handle(IPC_CHANNELS.sync.configureRemote, async (_evt, payload: { remote: string }) =>
    configureRemote(payload.remote)
  )
  ipcMain.handle(IPC_CHANNELS.sync.run, async () => runSync())
  ipcMain.handle(IPC_CHANNELS.sync.replayEvents, async () => replayEvents())
  ipcMain.handle(IPC_CHANNELS.tools.copyToClipboard, async (_evt, payload: { text: string }) => {
    try {
      clipboard.writeText(payload?.text ?? '')
      return { ok: true }
    } catch (err) {
      return { ok: false, error: String(err) }
    }
  })

  ipcMain.handle(IPC_CHANNELS.settings.list, async () => ({
    workspace: getWorkspace(),
    sync: syncStatus()
  }))
  ipcMain.handle(IPC_CHANNELS.settings.set, async (_evt, payload: { key: string; value: unknown }) =>
    createEntity('sync_events', {
      event_type: 'setting_set',
      status: 'ok',
      title: `Setting ${payload.key}`,
      details_json: JSON.stringify(payload)
    })
  )

  ipcMain.handle(IPC_CHANNELS.focus.logEvent, async (_evt, payload: RequestPayload) => logFocusEvent(payload))
  ipcMain.handle(IPC_CHANNELS.focus.emergencyUnlock, async (_evt, payload: RequestPayload) =>
    emergencyUnlock(payload)
  )
}

function readStoredFileDataUrl(id: string) {
  const { attachment, fullPath } = resolveStoredFile(id)
  const buffer = fs.readFileSync(fullPath)
  const mime = String(attachment.mime_type ?? mimeType(path.extname(fullPath).toLowerCase()))
  return {
    dataUrl: `data:${mime};base64,${buffer.toString('base64')}`,
    mimeType: mime,
    filename: String(attachment.original_filename ?? attachment.title ?? path.basename(fullPath)),
    filePath: fullPath
  }
}

function resolveStoredFile(id: string) {
  const attachment = getEntity('resource_attachments', id) ?? getEntity('materials', id)
  if (!attachment) throw new Error(`Missing material ${id}`)
  const storedPath = String(attachment.stored_path ?? attachment.file_path ?? '')
  if (!storedPath) throw new Error(`Material ${id} has no local file path`)
  const workspacePath = getWorkspace().path
  const workspaceRoot = path.resolve(workspacePath)
  const fullPath = path.isAbsolute(storedPath) ? path.resolve(storedPath) : path.resolve(workspacePath, storedPath)
  if (!path.isAbsolute(storedPath) && !fullPath.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error('Material path escaped workspace')
  }
  return { attachment, fullPath }
}

function deleteStoredFileForEntity(id: string) {
  const { attachment, fullPath } = resolveStoredFile(id)
  const workspaceRoot = path.resolve(getWorkspace().path)
  const resolved = path.resolve(fullPath)
  if (!resolved.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error('Refusing to delete a file outside the workspace')
  }
  const storedPath = String(attachment.stored_path ?? attachment.file_path ?? '')
  const sharedReference = [...listMaterialsForContext({}), ...listEntities('resource_attachments', { includeArchived: true })]
    .some((record: RequestPayload) => {
      if (record.id === id || record.archived_at) return false
      return String(record.stored_path ?? record.file_path ?? '') === storedPath
    })
  if (sharedReference) return { fileDeleted: false, filePath: resolved, fileKeptReason: 'shared-reference' }
  if (!fs.existsSync(resolved)) return { fileDeleted: false, filePath: resolved }
  if (!fs.statSync(resolved).isFile()) throw new Error('Refusing to delete a non-file path')
  fs.rmSync(resolved, { force: true })
  return { fileDeleted: true, filePath: resolved }
}

function resolveStoredImportCsv(batchId: string) {
  const batch = getEntity('import_batches', batchId)
  if (!batch) throw new Error(`Missing import batch ${batchId}`)
  const storedPath = String(batch.stored_csv_path ?? '')
  if (!storedPath) throw new Error('This import batch has no stored CSV copy')
  const workspaceRoot = path.resolve(getWorkspace().path)
  const fullPath = path.resolve(workspaceRoot, storedPath)
  if (!fullPath.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error('Import CSV path escaped workspace')
  }
  return { batch, fullPath }
}

function attachAttemptScreenshot(payload: RequestPayload) {
  let buffer: Buffer
  if (payload.dataUrl) {
    const [, base64] = String(payload.dataUrl).split(',')
    buffer = Buffer.from(base64, 'base64')
  } else {
    const image = clipboard.readImage()
    if (image.isEmpty()) throw new Error('No screenshot image found on clipboard')
    buffer = image.toPNG()
  }
  const hash = crypto.createHash('sha256').update(buffer).digest('hex')
  const workspace = getWorkspace()
  const storedPath = path.join('materials', 'screenshots', `${hash}.png`)
  const fullPath = path.join(workspace.path, storedPath)
  fs.mkdirSync(path.dirname(fullPath), { recursive: true })
  fs.writeFileSync(fullPath, buffer)
  const attachment = createEntity('resource_attachments', {
    original_filename: `${hash}.png`,
    stored_path: storedPath,
    file_path: storedPath,
    mime_type: 'image/png',
    hash,
    size_bytes: buffer.length,
    linked_entity_type: 'attempt',
    linked_entity_id: payload.attempt_id,
    title: 'Attempt screenshot'
  })
  return createEntity('attempt_attachments', {
    attempt_id: payload.attempt_id,
    question_id: payload.question_id,
    file_path: storedPath,
    file_type: 'image',
    attachment_id: attachment.id,
    title: 'Attempt screenshot'
  })
}

function nextLinkedMaterialSortOrder(linkedType?: string | null, linkedId?: string | null) {
  if (!linkedType || !linkedId) return undefined
  const materials = listMaterialsForContext({ linked_type: linkedType, linked_id: linkedId })
  return materials.length
}

function importMaterialFile(filePath: string, workspacePath: string, linkedType?: string, linkedId?: string, sortOrder?: number) {
  const buffer = fs.readFileSync(filePath)
  const hash = crypto.createHash('sha256').update(buffer).digest('hex')
  const ext = path.extname(filePath).toLowerCase()
  const bucket = ext === '.pdf' ? 'papers' : ['.png', '.jpg', '.jpeg'].includes(ext) ? 'screenshots' : 'ai_outputs'
  const storedPath = path.join('materials', bucket, `${hash}${ext}`)
  const targetPath = path.join(workspacePath, storedPath)
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  if (!fs.existsSync(targetPath)) fs.copyFileSync(filePath, targetPath)
  return createEntity('resource_attachments', {
    original_filename: path.basename(filePath),
    stored_path: storedPath,
    file_path: storedPath,
    mime_type: mimeType(ext),
    hash,
    size_bytes: buffer.length,
    linked_entity_type: linkedType ?? null,
    linked_entity_id: linkedId ?? null,
    sort_order: sortOrder,
    title: path.basename(filePath)
  })
}

function mimeType(ext: string) {
  if (ext === '.pdf') return 'application/pdf'
  if (ext === '.png') return 'image/png'
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.md') return 'text/markdown'
  if (ext === '.txt') return 'text/plain'
  if (ext === '.csv') return 'text/csv'
  if (ext === '.json') return 'application/json'
  return 'application/octet-stream'
}

export function broadcastFocusEvent(win: BrowserWindow, eventType: 'blur' | 'focus') {
  win.webContents.send('focus-event', eventType)
}
