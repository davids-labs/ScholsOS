import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';
import fs from 'fs';

export const importService = {
    async importQuestionsCsv(workspacePath: string, filePath: string) {
        const db = getDb(workspacePath);
        const content = fs.readFileSync(filePath, 'utf-8');
        const rows = content.split('\n').map(r => r.split(','));
        const headers = rows[0].map(h => h.trim());

        // Pre-import backup as per PLAN_03
        await backupService.createPreImportSnapshot(workspacePath);

        const jobId = nanoid();
        const now = new Date().toISOString();

        db.prepare(`
      INSERT INTO import_jobs (id, import_type, status, total_rows, created_at)
      VALUES (?, 'questions', 'processing', ?, ?)
    `).run(jobId, rows.length - 1, now);

        let importedCount = 0;
        let errorCount = 0;

        const insertQuestion = db.prepare(`
      INSERT INTO questions (
        id, paper_id, year, question_number, subquestion, title, clean_text, marks_available, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Triage', ?, ?)
    `);

        db.transaction(() => {
            for (let i = 1; i < rows.length; i++) {
                const values = rows[i];
                if (values.length < headers.length) continue;

                try {
                    // Simple mapping logic - in production, use a library like papaparse and zod validation
                    const paperId = values[headers.indexOf('paper_id')]?.trim();
                    const year = parseInt(values[headers.indexOf('year')] || '0');
                    const qNum = values[headers.indexOf('question_number')]?.trim();

                    if (!paperId || !year || !qNum) throw new Error('Missing required fields');

                    insertQuestion.run(
                        nanoid(),
                        paperId,
                        year,
                        qNum,
                        values[headers.indexOf('subquestion')]?.trim() || null,
                        values[headers.indexOf('title')]?.trim() || `Q${qNum}`,
                        values[headers.indexOf('text')]?.trim() || '',
                        parseFloat(values[headers.indexOf('marks')] || '0'),
                        now,
                        now
                    );
                    importedCount++;
                } catch (e) {
                    errorCount++;
                }
            }
        })();

        db.prepare(`
      UPDATE import_jobs 
      SET status = 'completed', imported_count = ?, error_count = ?, completed_at = ?
      WHERE id = ?
    `).run(importedCount, errorCount, new Date().toISOString(), jobId);

        return { jobId, importedCount, errorCount };
    },

    async getRecentJobs(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT * FROM import_jobs ORDER BY created_at DESC LIMIT 10').all();
    },

    async openTemplatesFolder(workspacePath: string) {
        const templatesPath = path.join(workspacePath, 'templates');
        // In a real Electron app, this would use shell.openPath
        console.log(`Opening templates folder: ${templatesPath}`);
        return { success: true, path: templatesPath };
    }
};