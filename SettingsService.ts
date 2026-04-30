import { Database } from 'better-sqlite3';
import { AppSettings } from './settings';

export class SettingsService {
    constructor(private db: Database) { }

    getSettings(): AppSettings {
        const row = this.db.prepare('SELECT value FROM settings WHERE key = "app_config"').get() as { value: string };
        if (!row) return this.getDefaultSettings();
        return JSON.parse(row.value);
    }

    updateSettings(settings: Partial<AppSettings>) {
        const current = this.getSettings();
        const updated = { ...current, ...settings };

        const stmt = this.db.prepare(`
      INSERT INTO settings (key, value, updated_at) 
      VALUES ("app_config", ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);

        return stmt.run(JSON.stringify(updated), new Date().toISOString());
    }

    private getDefaultSettings(): AppSettings {
        return {
            workspacePath: '',
            theme: 'dark',
            autoStartTimer: false,
            focusModeStrictness: 'soft',
            dailyGoalMinutes: 600, // 10 hours target
            showAnalyticsOnDashboard: true,
            soundEnabled: true,
            autoBackupOnClose: true,
            // Add these two fields below:
            vibrationEnabled: false,
            defaultPaperDuration: 25
        };
    }
}