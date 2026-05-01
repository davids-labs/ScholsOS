"use strict";

// src/preload/preload.ts
var import_electron = require("electron");

// src/shared/ipc.ts
var IPC_CHANNELS = {
  app: {
    healthCheck: "app.healthCheck"
  },
  workspace: {
    get: "workspace.get",
    createDefault: "workspace.createDefault",
    setPath: "workspace.setPath",
    reveal: "workspace.reveal"
  },
  entities: {
    list: "entities.list",
    get: "entities.get",
    create: "entities.create",
    update: "entities.update",
    archive: "entities.archive",
    delete: "entities.delete"
  },
  vault: {
    subjects: "vault.subjects",
    papers: "vault.papers",
    paperTree: "vault.paperTree",
    nextQuestion: "vault.nextQuestion",
    questionMatrix: "vault.questionMatrix",
    logAttemptWithScreenshot: "vault.logAttemptWithScreenshot",
    topics: "vault.topics",
    topicDetail: "vault.topicDetail",
    topicClusters: "vault.topicClusters",
    questionDetail: "vault.questionDetail",
    similarQuestions: "vault.similarQuestions",
    questionDrills: "vault.questionDrills"
  },
  imports: {
    templates: "imports.templates",
    templateContent: "imports.templateContent",
    previewCsv: "imports.previewCsv",
    importCsv: "imports.importCsv",
    chooseCsvAndImport: "imports.chooseCsvAndImport",
    importAiFeedback: "imports.importAiFeedback",
    openStoredCsv: "imports.openStoredCsv",
    deleteStoredCsv: "imports.deleteStoredCsv"
  },
  sessions: {
    start: "sessions.start",
    pause: "sessions.pause",
    resume: "sessions.resume",
    completeSubtask: "sessions.completeSubtask",
    complete: "sessions.complete",
    abandon: "sessions.abandon"
  },
  attempts: {
    start: "attempts.start",
    create: "attempts.create",
    attachScreenshot: "attempts.attachScreenshot",
    listForQuestion: "attempts.listForQuestion",
    mark: "attempts.mark",
    exportAiBundle: "attempts.exportAiBundle"
  },
  errors: {
    tally: "errors.tally",
    listTallies: "errors.listTallies",
    listForQuestion: "errors.listForQuestion",
    resolve: "errors.resolve",
    reopen: "errors.reopen"
  },
  reattempts: {
    list: "reattempts.list",
    snooze: "reattempts.snooze"
  },
  drills: {
    list: "drills.list",
    queueDue: "drills.queueDue",
    submitResult: "drills.submitResult",
    morningKillTest: "drills.morningKillTest",
    battleStations: "drills.battleStations",
    killQueue: "drills.killQueue"
  },
  materials: {
    listForContext: "materials.listForContext",
    readDataUrl: "materials.readDataUrl",
    openPath: "materials.openPath",
    chooseAndImport: "materials.chooseAndImport",
    attachClipboardImage: "materials.attachClipboardImage",
    readAttachmentDataUrl: "materials.readAttachmentDataUrl",
    link: "materials.link"
  },
  plan: {
    listBlocks: "plan.listBlocks",
    createBlock: "plan.createBlock",
    updateBlock: "plan.updateBlock",
    deleteBlock: "plan.deleteBlock"
  },
  activeWork: {
    get: "activeWork.get",
    startQuestion: "activeWork.startQuestion",
    pause: "activeWork.pause",
    resume: "activeWork.resume",
    complete: "activeWork.complete",
    abandon: "activeWork.abandon"
  },
  analytics: {
    dashboard: "analytics.dashboard",
    progress: "analytics.progress"
  },
  examSim: {
    launch: "examSim.launch",
    updateQuestion: "examSim.updateQuestion",
    complete: "examSim.complete",
    score: "examSim.score",
    generateRepairPack: "examSim.generateRepairPack",
    history: "examSim.history",
    resume: "examSim.resume"
  },
  backup: {
    createSnapshot: "backup.createSnapshot",
    exportFull: "backup.exportFull",
    importFull: "backup.importFull"
  },
  sync: {
    status: "sync.status",
    configureRemote: "sync.configureRemote",
    run: "sync.run",
    replayEvents: "sync.replayEvents"
  },
  tools: {
    copyToClipboard: "tools.copyToClipboard"
  },
  settings: {
    list: "settings.list",
    set: "settings.set"
  },
  focus: {
    logEvent: "focus.logEvent",
    emergencyUnlock: "focus.emergencyUnlock"
  }
};

// src/preload/preload.ts
var allChannels = new Set(
  Object.values(IPC_CHANNELS).flatMap((group) => Object.values(group))
);
import_electron.contextBridge.exposeInMainWorld("schols", {
  invoke: (channel, payload) => {
    if (!allChannels.has(channel)) {
      return Promise.reject(new Error(`Blocked unknown IPC channel: ${channel}`));
    }
    return import_electron.ipcRenderer.invoke(channel, payload);
  },
  onFocusEvent: (callback) => {
    const handler = (_event, eventType) => callback(eventType);
    import_electron.ipcRenderer.on("focus-event", handler);
    return () => import_electron.ipcRenderer.off("focus-event", handler);
  }
});
