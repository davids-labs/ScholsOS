import { ipcMain } from 'electron';
import { getDb } from '../db/connection';
import { MIGRATION_001, MIGRATION_002, MIGRATION_003, MIGRATION_004, MIGRATION_005 } from '../../shared/types/migrations';
import { importService } from '../services/importService';
import { studyService } from '../services/studyService';
import { executionService } from '../services/executionService';
import { reviewService } from '../services/reviewService';
import { backupService } from '../services/backupService';

export function registerIpcHandlers() {
    ipcMain.handle('workspace:init', async (_, workspacePath: string) => {
        try {
            const db = getDb(workspacePath);

            // Run migrations
            db.exec(MIGRATION_002);
            db.exec(MIGRATION_003);
            db.exec(MIGRATION_004);

            return { ok: true, data: { status: 'initialized' } };
        } catch (error: any) {
            return { ok: false, error: { code: 'DB_INIT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('db:healthCheck', async () => {
        try {
            // Placeholder workspace path - in production, this comes from settings
            const db = getDb('./ScholsOS-Workspace');
            const result = db.prepare('SELECT 1').get();
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'HEALTH_CHECK_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('tools:copyToClipboard', async (_, { text }) => {
        const { clipboard } = require('electron');
        clipboard.writeText(text);
        return { ok: true };
    });

    // PLAN_03: Import
    ipcMain.handle('import:questions', async (_, { workspacePath, filePath }) => {
        try {
            const result = await importService.importQuestionsCsv(workspacePath, filePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'IMPORT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('import:generateTemplates', async (_, workspacePath) => {
        try {
            const result = await importService.generateTemplates(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'GENERATE_TEMPLATES_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('import:generateTemplates', async (_, workspacePath) => {
        try {
            const result = await importService.generateTemplates(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'GENERATE_TEMPLATES_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('import:openTemplatesFolder', async (_, workspacePath) => {
        try {
            const result = await importService.openTemplatesFolder(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'OPEN_TEMPLATES_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('materials:importFile', async (_, { workspacePath, filePath, metadata }) => {
        try {
            const result = await materialService.importFile(workspacePath, filePath, metadata);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'MATERIAL_IMPORT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('materials:pasteClipboardImage', async (_, { workspacePath, buffer }) => {
        try { // Buffer is not directly passed, clipboard is read in main process
            const result = await materialService.pasteClipboardImage(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CLIPBOARD_PASTE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('triage:listItems', async (_, workspacePath) => {
        try {
            const result = await triageService.listTriageItems(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'LIST_TRIAGE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('triage:listItems', async (_, workspacePath) => {
        try {
            const result = await triageService.listTriageItems(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'LIST_TRIAGE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('triage:updateItemStatus', async (_, { workspacePath, entityType, entityId, newStatus }) => {
        try {
            const result = await triageService.updateTriageItemStatus(workspacePath, entityType, entityId, newStatus);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'UPDATE_TRIAGE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('triage:markReady', async (_, { workspacePath, entityType, entityId }) => {
        try {
            const result = await triageService.markReady(workspacePath, entityType, entityId);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'MARK_READY_FAIL', message: error.message } };
        }
    });

    // PLAN_04: Study Graph
    ipcMain.handle('study:getPapers', async (_, { workspacePath }) => {
        const db = getDb(workspacePath);
        const data = db.prepare('SELECT * FROM papers ORDER BY paper_number ASC').all();
        return { ok: true, data };
    });

    ipcMain.handle('study:getMatrix', async (_, { workspacePath, paperId }) => {
        try {
            const data = await studyService.getKillZoneMatrix(workspacePath, paperId);
            return { ok: true, data };
        } catch (error: any) {
            return { ok: false, error: { code: 'MATRIX_FETCH_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('study:createTopicNode', async (_, { workspacePath, data }) => {
        try {
            const result = await studyService.createTopicNode(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CREATE_TOPIC_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('study:createTechnique', async (_, { workspacePath, data }) => {
        try {
            const result = await studyService.createTechnique(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CREATE_TECHNIQUE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('study:createDerivation', async (_, { workspacePath, data }) => {
        try {
            const result = await studyService.createDerivation(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CREATE_DERIVATION_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('study:createFoundingDocument', async (_, { workspacePath, data }) => {
        try {
            const result = await studyService.createFoundingDocument(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CREATE_FOUNDING_DOC_FAIL', message: error.message } };
        }
    });

    // PLAN_05: Execution Loop
    ipcMain.handle('execution:startSession', async (_, { workspacePath, data }) => {
        try {
            const result = await executionService.startSession(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'SESSION_START_FAIL', message: error.message } };
        }
    });

    // PLAN_06: Review Engine
    ipcMain.handle('review:getDueDrills', async (_, { workspacePath }) => {
        const data = await reviewService.getDueDrills(workspacePath);
        return { ok: true, data };
    });

    ipcMain.handle('review:submitDrill', async (_, { workspacePath, drillId, result }) => {
        try {
            const data = await reviewService.submitDrillResult(workspacePath, drillId, result);
            return { ok: true, data };
        } catch (error: any) {
            return { ok: false, error: { code: 'DRILL_SUBMIT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:getMorningKillTest', async (_, workspacePath) => {
        try {
            const data = await reviewService.getMorningKillTest(workspacePath);
            return { ok: true, data };
        } catch (error: any) {
            return { ok: false, error: { code: 'GET_KILL_TEST_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:getMorningKillTest', async (_, workspacePath) => {
        try {
            const data = await reviewService.getMorningKillTest(workspacePath);
            return { ok: true, data };
        } catch (error: any) {
            return { ok: false, error: { code: 'GET_KILL_TEST_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:generateWeeklyAudit', async (_, { workspacePath, weekStart, weekEnd }) => {
        try {
            const result = await reviewService.generateWeeklyAudit(workspacePath, weekStart, weekEnd);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'GENERATE_AUDIT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:createRepairPack', async (_, { workspacePath, data }) => {
        try {
            const result = await reviewService.createRepairPack(workspacePath, data);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'CREATE_REPAIR_PACK_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:setHolidayMode', async (_, { workspacePath, title, startDate, endDate, mode }) => {
        try {
            const result = await reviewService.setHolidayMode(workspacePath, title, startDate, endDate, mode);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'SET_HOLIDAY_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('review:importAiMarkingJson', async (_, { workspacePath, jsonData }) => {
        try {
            const result = await reviewService.importAiMarkingJson(workspacePath, jsonData);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'IMPORT_AI_MARKING_FAIL', message: error.message } };
        }
    });

    // PLAN_07: Durability
    ipcMain.handle('backup:export', async (_, { workspacePath }) => {
        try {
            const path = await backupService.exportBackup(workspacePath);
            return { ok: true, data: { path } };
        } catch (error: any) {
            return { ok: false, error: { code: 'BACKUP_EXPORT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('domainEvent:create', async (_, { workspacePath, event }) => {
        try {
            const result = await domainEventService.createDomainEvent(workspacePath, event);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'DOMAIN_EVENT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('backup:restore', async (_, { workspacePath, filePath }) => {
        try {
            const result = await backupService.restoreBackup(workspacePath, filePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'BACKUP_RESTORE_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('backup:createDailySnapshot', async (_, workspacePath) => {
        try {
            const result = await backupService.createDailySnapshot(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'DAILY_SNAPSHOT_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('domainEvent:replay', async (_, { workspacePath, events }) => {
        try {
            const result = await domainEventService.replayEvents(workspacePath, events);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'EVENT_REPLAY_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('sync:getGitStatus', async (_, workspacePath) => {
        try {
            const result = await syncService.getGitStatus(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'GIT_STATUS_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('sync:syncNow', async (_, workspacePath) => {
        try {
            const result = await syncService.syncNow(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'SYNC_NOW_FAIL', message: error.message } };
        }
    });

    ipcMain.handle('sync:initGitRepo', async (_, workspacePath) => {
        try {
            const result = await syncService.initGitRepo(workspacePath);
            return { ok: true, data: result };
        } catch (error: any) {
            return { ok: false, error: { code: 'INIT_GIT_FAIL', message: error.message } };
        }
    });
}