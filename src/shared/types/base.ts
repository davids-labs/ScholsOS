export type EntityType =
    | 'paper'
    | 'source_document'
    | 'question'
    | 'topic_node'
    | 'technique'
    | 'attempt'
    | 'error'
    | 'session'
    | 'drill'
    | 'derivation'
    | 'founding_document'
    | 'material'
    | 'project'
    | 'cycle'
    | 'view'
    | 'daily_plan'
    | 'weekly_audit';

/**
 * P0 = Award-killer
 * P1 = High ROI / likely
 * P2 = Normal
 * P3 = Maintenance
 * P4 = Low ROI
 */
export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';

export interface BaseEntity {
    id: string;
    entityType: EntityType;
    title: string;
    description?: string | null;
    status: string;
    priority?: Priority | null;
    createdAt: string;
    updatedAt: string;
    archivedAt?: string | null;
}