import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

export const errorService = {
    async createError(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO errors (id, attempt_id, question_id, topic_id, title, error_type, severity, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)
    `).run(id, data.attemptId, data.questionId, data.topicId, data.title, data.errorType, data.severity, now, now);
        return { id };
    },

    async listErrors(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT * FROM errors ORDER BY created_at DESC').all();
    }
};