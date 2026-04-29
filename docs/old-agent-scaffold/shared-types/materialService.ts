import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export const materialService = {
    async importFile(workspacePath: string, filePath: string, metadata: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        const fileBuffer = fs.readFileSync(filePath);
        const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
        const originalFilename = path.basename(filePath);
        const storedDir = path.join(workspacePath, 'materials', metadata.type || 'misc');
        fs.mkdirSync(storedDir, { recursive: true });
        const storedPath = path.join(storedDir, `${id}-${originalFilename}`);
        fs.copyFileSync(filePath, storedPath);

        db.prepare(`
      INSERT INTO source_documents (id, title, source_type, original_filename, stored_path, file_hash, trust_level, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, metadata.title || originalFilename, metadata.type, originalFilename, storedPath, fileHash, metadata.trustLevel || 'triage', 'Triage', now, now);

        return { id, storedPath };
    },

    async pasteClipboardImage(workspacePath: string, buffer: Buffer) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const storedDir = path.join(workspacePath, 'materials', 'screenshots', String(year), month);
        fs.mkdirSync(storedDir, { recursive: true });
        const storedPath = path.join(storedDir, `${id}.png`);
        fs.writeFileSync(storedPath, buffer);
        // Create a source_document and resource_attachment record
        return { id, storedPath };
    }
};