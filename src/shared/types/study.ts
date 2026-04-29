import { BaseEntity, Priority } from './base'; // Assuming base.ts exists per PLAN_01

export type ROI_Band = 'HIGH' | 'MED' | 'LOW';

export type PriorityTier =
    | 'TIER_1_AUTO'    // Rote 85-100: Gym reps, drills
    | 'TIER_2_CORE'    // Rote 55-80: Setup patterns
    | 'TIER_3_INSIGHT' // Rote 30-55: First-principles
    | 'TIER_4_NICHE';   // Rote 0-30: Lateral/Puzzle

export type MasteryStandard =
    | 'five_second'
    | 'blank_page'
    | 'timed_question'
    | 'exam_simulation';

export interface TopicNode extends BaseEntity {
    entityType: 'topic_node';
    paperNumber: 1 | 2 | 3;
    moduleCode?: string;

    // Strategic Layer (How The App Helps With Rote.txt)
    roiBand: ROI_Band;
    roiScore: number;          // 0-100
    roteMark: number;          // 0-100
    insightDemand: number;     // 100 - roteMark
    frictionScore: number;     // 0-100
    examFrequency: number;     // appearances in past N years

    priorityTier: PriorityTier;
    masteryStandard: MasteryStandard;

    // Progress Tracking
    targetReps: number;
    currentReps: number;
    timedAttempts: number;
    latestScorePercent?: number;
    confidence: 1 | 2 | 3 | 4 | 5;
}