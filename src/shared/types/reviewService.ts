import { getDb } from '../db/connection';
import { nanoid } from 'nanoid';

// PLAN_06: Review Engine and AI Handoffs
export const reviewService = {
    async getDueDrills(workspacePath: string) {
        const db = getDb(workspacePath);
        const now = new Date().toISOString();
        return db.prepare(`
      SELECT * FROM drill_items 
      WHERE (next_due_at <= ? OR next_due_at IS NULL)
      AND status != 'Archived'
      ORDER BY interval_days ASC
    `).all(now);
    },

    async submitDrillResult(workspacePath: string, drillId: string, result: 'Pass' | 'Fail' | 'Shaky') {
        const db = getDb(workspacePath);
        const now = new Date();
        const drill = db.prepare('SELECT * FROM drill_items WHERE id = ?').get(drillId);

        let nextInterval = 1;
        let streak = drill.consecutive_passes;

        if (result === 'Fail') {
            nextInterval = 0; // Later today
            streak = 0;
        } else if (result === 'Shaky') {
            nextInterval = 1; // Tomorrow
            streak = 0;
        } else {
            // SRS Intervals from PLAN_06
            const intervals = [3, 7, 14, 30];
            nextInterval = intervals[Math.min(streak, intervals.length - 1)];
            streak += 1;
        }

        const nextDue = new Date();
        nextDue.setDate(now.getDate() + nextInterval);

        db.transaction(() => {
            db.prepare(`
        INSERT INTO drill_results (id, drill_item_id, result, created_at)
        VALUES (?, ?, ?, ?)
      `).run(nanoid(), drillId, result, now.toISOString());

            db.prepare(`
        UPDATE drill_items 
        SET 
          status = 'Active',
          consecutive_passes = ?,
          interval_days = ?,
          next_due_at = ?,
          updated_at = ?
        WHERE id = ?
      `).run(streak, nextInterval, nextDue.toISOString(), now.toISOString(), drillId);
        })();

        return { nextDue: nextDue.toISOString(), streak };
    },

    async getMorningKillTest(workspacePath: string) {
        const db = getDb(workspacePath);
        const now = new Date().toISOString();
        // Get 5 highest priority due drills
        return db.prepare(`
      SELECT * FROM drill_items 
      WHERE (next_due_at <= ? OR next_due_at IS NULL)
      LIMIT 5
    `).all(now);
    },

    async createRepairPack(workspacePath: string, data: any) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`
      INSERT INTO repair_packs (id, title, topic_id, error_id, root_cause, fix_rule, closure_condition, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)
    `).run(id, data.title, data.topicId, data.errorId, data.rootCause, data.fixRule, data.closureCondition, now, now);
        return { id };
    },

    async generateWeeklyAudit(workspacePath: string, weekStart: string, weekEnd: string) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        // Placeholder for actual audit logic
        const hoursCompleted = db.prepare(`SELECT SUM(actual_duration_seconds) / 3600 FROM sessions WHERE started_at BETWEEN ? AND ?`).get(weekStart, weekEnd)?.['SUM(actual_duration_seconds) / 3600'] || 0;
        db.prepare(`
      INSERT INTO weekly_audits (id, week_start, week_end, hours_completed, recommendation_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, weekStart, weekEnd, hoursCompleted, JSON.stringify({ message: 'Review your errors!' }), now, now);
        return { id, hoursCompleted };
    },

    async setHolidayMode(workspacePath: string, title: string, startDate: string, endDate: string, mode: string) {
        const db = getDb(workspacePath);
        const id = nanoid();
        const now = new Date().toISOString();
        db.prepare(`INSERT INTO holidays (id, title, start_date, end_date, mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, title, startDate, endDate, mode, now, now);
        return { id };
    }
};