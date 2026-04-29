import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

export const dailyPlanService = {
    async createDailyPlan(workspacePath: string, date: string, mission: string, planJson: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO daily_plans (id, date, mission, status, plan_json, created_at, updated_at)
      VALUES (?, ?, ?, 'Planned', ?, ?, ?)
    `).run(id, date, mission, JSON.stringify(planJson), now, now);
        return { id };
    },

    async getDailyPlan(workspacePath: string, date: string) {
        const db = getDb(workspacePath);
        return db.prepare('SELECT * FROM daily_plans WHERE date = ?').get(date);
    }
};