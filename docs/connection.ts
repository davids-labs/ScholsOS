import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database;

export function getDb(workspacePath: string) {
    if (db) return db;

    const dbPath = path.join(workspacePath, 'schols.db');

    // Ensure directory exists
    if (!fs.existsSync(workspacePath)) {
        fs.mkdirSync(workspacePath, { recursive: true });
    }

    db = new Database(dbPath, { verbose: console.log });
    db.pragma('foreign_keys = ON');
    return db;
}

export function closeDb() {
    if (db) db.close();
}