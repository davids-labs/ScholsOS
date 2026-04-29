import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

// PLAN_04: Study Graph and Proof Layer
export const studyService = {
    async createPaper(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();

        db.prepare(`
      INSERT INTO papers (id, name, paper_number, year_range_start, year_range_end, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'Active', ?, ?)
    `).run(id, data.name, data.paperNumber, data.startYear, data.endYear, now, now);

        return { id };
    },

    async getKillZoneMatrix(workspacePath: string, paperId: string) {
        const db = getDb(workspacePath);
        const questions = db.prepare(`
      SELECT q.*, 
        (SELECT COUNT(*) FROM attempts WHERE question_id = q.id AND status = 'Marked') as attempt_count,
        (SELECT MAX(score_percent) FROM attempts WHERE question_id = q.id) as best_score
      FROM questions q 
      WHERE paper_id = ?
      ORDER BY year DESC, question_number ASC
    `).all(paperId);

        return questions;
    },

    async getTopicNodes(workspacePath: string) {
        const db = getDb(workspacePath);
        return db.prepare(`
      SELECT t.*, 
        (SELECT COUNT(*) FROM question_topics WHERE topic_id = t.id) as question_count
      FROM topic_nodes t
      ORDER BY roi_score DESC
    `).all();
    },

    async createQuestion(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        // Simplified insert for now, full validation and fields would be here
        db.prepare(`
      INSERT INTO questions (id, paper_id, year, question_number, title, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'Triage', ?, ?)
    `).run(id, data.paperId, data.year, data.questionNumber, data.title, now, now);
        return { id };
    },

    async createTopicNode(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO topic_nodes (id, topic_name, topic_type, status, created_at, updated_at)
      VALUES (?, ?, ?, 'Locked', ?, ?)
    `).run(id, data.topicName, data.topicType, now, now);
        return { id };
    },

    async createDerivation(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`INSERT INTO derivations (id, topic_id, title, status, created_at, updated_at) VALUES (?, ?, ?, 'Active', ?, ?)`).run(id, data.topicId, data.title, now, now);
        return { id };
    }
};