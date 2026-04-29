import { getDb } from '../db/connection';
import fs from 'fs';
import path from 'path';

export const backupService = {
    async exportBackup(workspacePath: string) {
        const db = getDb(workspacePath);
        const tables = [
            'papers', 'questions', 'topic_nodes', 'sessions',
            'attempts', 'errors', 'drill_items', 'weekly_audits'
        ];

        const data: Record<string, any> = {
            exportedAt: new Date().toISOString(),
            tables: {}
        };

        for (const table of tables) {
            data.tables[table] = db.prepare(`SELECT * FROM ${table}`).all();
        }

        const backupDir = path.join(workspacePath, 'backups', 'daily');
        if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

        const fileName = `backup_${new Date().toISOString().split('T')[0]}.json`;
        const filePath = path.join(backupDir, fileName);

        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return filePath;
    },

    async logDomainEvent(workspacePath: string, event: { type: string; entityType: string; entityId: string; payload: any }) {
        const eventsDir = path.join(workspacePath, 'events');
        if (!fs.existsSync(eventsDir)) fs.mkdirSync(eventsDir, { recursive: true });

        const month = new Date().toISOString().substring(0, 7);
        const fileName = `events_${month}.jsonl`;
        const filePath = path.join(eventsDir, fileName);

        const eventRecord = {
            id: Date.now().toString(),
            occurredAt: new Date().toISOString(),
            ...event
        };

        // Append to JSONL file
        fs.appendFileSync(filePath, JSON.stringify(eventRecord) + '\n');
        return true;
    },

    async createPreImportSnapshot(workspacePath: string) {
        const backupDir = path.join(workspacePath, 'backups', 'pre_import');
        const filePath = await this.exportBackup(backupDir);
        return { success: true, path: filePath };
    }
};