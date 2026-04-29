import { getDb } from '../db/connection';

export const triageService = {
    async listTriageItems(workspacePath: string) {
        const db = getDb(workspacePath);
        // Placeholder: In a real scenario, this would query for entities with 'Triage' status
        return db.prepare(`
      SELECT id, title, entityType, status, createdAt FROM questions WHERE status = 'Triage'
      UNION ALL
      SELECT id, title, 'source_document' as entityType, status, createdAt FROM source_documents WHERE status = 'Triage'
      ORDER BY createdAt ASC
    `).all();
    },

    async updateTriageItemStatus(workspacePath: string, entityType: string, entityId: string, newStatus: string) {
        const db = getDb(workspacePath);
        // Placeholder: Update status for a given entity type and ID
        db.prepare(`UPDATE ${entityType}s SET status = ?, updatedAt = ? WHERE id = ?`).run(newStatus, new Date().toISOString(), entityId);
        return { success: true };
    }
};