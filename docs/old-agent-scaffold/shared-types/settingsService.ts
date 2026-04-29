import { getDb } from '../db/connection';

export const settingsService = {
    async getSetting(workspacePath: string, key: string) {
        const db = getDb(workspacePath);
        const result = db.prepare('SELECT value_json FROM settings WHERE key = ?').get(key);
        return result ? JSON.parse(result.value_json) : null;
    },

    async setSetting(workspacePath: string, key: string, value: any) {
        const db = getDb(workspacePath);
        const now = new Date().toISOString();
        const valueJson = JSON.stringify(value);
        db.prepare(`
      INSERT INTO settings (key, value_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = ?, updated_at = ?
    `).run(key, valueJson, now, valueJson, now);
        return { key, value };
    },

    async getAllSettings(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT key, value_json FROM settings').all().map((row: any) => ({ key: row.key, value: JSON.parse(row.value_json) }));
    }
};