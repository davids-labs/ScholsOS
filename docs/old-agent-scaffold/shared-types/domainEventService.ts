import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

export const domainEventService = {
    async createDomainEvent(workspacePath: string, event: { workspaceId: string; deviceId: string; entityType: string; entityId: string; eventType: string; payload: any; schemaVersion: number }) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO domain_events (id, workspace_id, device_id, entity_type, entity_id, event_type, payload_json, schema_version, occurred_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, event.workspaceId, event.deviceId, event.entityType, event.entityId, event.eventType, JSON.stringify(event.payload), event.schemaVersion, now);
        return { id };
    },

    async listDomainEvents(workspacePath: string, limit: number = 100) {
        const db = getDb(workspacePath);
        return db.prepare(`
      SELECT * FROM domain_events
      ORDER BY occurred_at ASC LIMIT ?
    `).all(limit);
    }
};