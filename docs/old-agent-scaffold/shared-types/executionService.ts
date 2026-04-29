import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

// PLAN_05: Execution Loop
export const executionService = {
    async startSession(workspacePath: string, data: { title: string; type: string; duration: number }) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();

        db.prepare(`
      INSERT INTO sessions (
        id, title, session_type, status, planned_duration_seconds, created_at, updated_at
      ) VALUES (?, ?, ?, 'Running', ?, ?, ?)
    `).run(id, data.title, data.type, data.duration, now, now);

        return { id };
    },

    async listSessions(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT * FROM sessions ORDER BY created_at DESC').all();
    },

    async logAttempt(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO attempts (id, question_id, session_id, mode, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, data.questionId, data.sessionId, data.mode, 'Submitted', now, now);
        return { id };
    },

    async logError(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO errors (id, attempt_id, question_id, topic_id, title, error_type, severity, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)
    `).run(id, data.attemptId, data.questionId, data.topicId, data.title, data.errorType, data.severity, now, now);
        return { id };
    },

    async getNextAction(workspacePath: string) {
        const db = getDb(workspacePath);
        // Placeholder for complex next action logic
        const dueDrills = await reviewService.getDueDrills(workspacePath);
        const openErrors = db.prepare("SELECT * FROM errors WHERE status = 'Open' ORDER BY created_at ASC LIMIT 1").get();
        return { dueDrills: dueDrills.length, nextError: openErrors };
    }
};