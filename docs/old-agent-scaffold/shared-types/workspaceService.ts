import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';

export const workspaceService = {
    async createWorkspace(workspacePath: string, name: string) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        const deviceId = nanoid(); // Placeholder for actual device ID generation

        // Create folder structure as per PLAN_01
        const folders = ['events', 'materials', 'founding_docs', 'exports', 'backups', 'sync', 'templates'];
        folders.forEach(folder => {
            fs.mkdirSync(path.join(workspacePath, folder), { recursive: true });
        });

        db.prepare(`
      INSERT INTO workspaces (id, name, root_path, device_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, workspacePath, deviceId, now, now);

        return { id, name, rootPath: workspacePath, deviceId };
    },

    async getCurrentWorkspace(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT * FROM workspaces LIMIT 1').get();
    }
};