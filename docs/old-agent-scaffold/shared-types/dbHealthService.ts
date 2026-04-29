import { getDb } from '../db/connection';

export const dbHealthService = {
    async healthCheck(workspacePath: string) {
        const db = getDb(workspacePath);
        const result = db.prepare('SELECT 1 as healthy').get();
        return result.healthy === 1;
    },

    async getSchemaVersion(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT MAX(version) as version FROM schema_migrations').get();
    }
};