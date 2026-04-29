import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

export const activityService = {
    async createSystemEvent(workspacePath: string, event: { entityType?: string; entityId?: string; eventType: string; title: string; body?: string; metadata?: any }) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO activity_events (id, entity_type, entity_id, event_type, title, body, metadata_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, event.entityType || null, event.entityId || null, event.eventType, event.title, event.body || null, JSON.stringify(event.metadata || {}), now);
        return { id };
    },

    async listRecentActivity(workspacePath: string, limit: number = 10) {
        const db = getDb(workspacePath);
        return db.prepare(`
      SELECT * FROM activity_events
      ORDER BY created_at DESC LIMIT ?
    `).all(limit);
    }
};