export type QuestionStatus =
    | 'Triage' | 'Backlog' | 'Ready' | 'Active' | 'Attempted'
    | 'Marked' | 'Reattempt Due' | 'Kill Ready' | 'Mastered' | 'Archived';

export type AttemptStatus =
    | 'Planned' | 'Running' | 'Submitted' | 'Marking' | 'Marked'
    | 'Reviewed' | 'Superseded';

export type ErrorStatus =
    | 'Open' | 'Patch Planned' | 'Patch In Progress' | 'Retest Due'
    | 'Resolved' | 'Recurring' | 'Archived';

export type TopicStatus =
    | 'Locked' | 'Active' | 'Drill Ready' | 'Kill Ready' | 'Passed'
    | 'Decaying' | 'Retired';

export type FoundingDocStatus =
    | 'Missing' | 'Draft' | 'Usable' | 'Gold' | 'Needs Repair';

export type MaterialStatus =
    | 'Triage' | 'Ready' | 'Pinned' | 'Archived' | 'Missing File';

export const STATUS_COLORS: Record<string, string> = {
    'Triage': 'text-orange-500 bg-orange-500/10',
    'Ready': 'text-blue-500 bg-blue-500/10',
    'Active': 'text-purple-500 bg-purple-500/10',
    'Mastered': 'text-green-500 bg-green-500/10',
    'Open': 'text-red-500 bg-red-500/10',
    'Resolved': 'text-emerald-500 bg-emerald-500/10',
    'Locked': 'text-slate-500 bg-slate-500/10',
    'Gold': 'text-amber-500 bg-amber-500/10',
};