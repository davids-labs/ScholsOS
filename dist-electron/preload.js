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
    archive: "entities.archive"
  },
  imports: {
    templates: "imports.templates",
    templateContent: "imports.templateContent",
    previewCsv: "imports.previewCsv",
    importCsv: "imports.importCsv",
    chooseCsvAndImport: "imports.chooseCsvAndImport",
    importAiFeedback: "imports.importAiFeedback"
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
    mark: "attempts.mark",
    exportAiBundle: "attempts.exportAiBundle"
  },
  errors: {
    resolve: "errors.resolve",
    reopen: "errors.reopen"
  },
  drills: {
    queueDue: "drills.queueDue",
    submitResult: "drills.submitResult",
    morningKillTest: "drills.morningKillTest"
  },
  materials: {
    chooseAndImport: "materials.chooseAndImport",
    attachClipboardImage: "materials.attachClipboardImage",
    readAttachmentDataUrl: "materials.readAttachmentDataUrl"
  },
  analytics: {
    dashboard: "analytics.dashboard",
    progress: "analytics.progress"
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
