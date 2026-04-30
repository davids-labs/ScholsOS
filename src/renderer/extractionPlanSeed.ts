export type PlanSeedBlock = {
  title: string
  start_at: string
  end_at: string
  plan_level: 'arc' | 'reset' | 'week' | 'day' | 'block'
  linked_type?: string
  linked_id?: string
  notes?: string
}

export const EXTRACTION_PLAN_SEED: PlanSeedBlock[] = [
  block('Arc 0 - Electron Exit', '2026-04-28', '2026-05-04', 'arc', 'Ship app, archive repo, stop coding from May 5.'),
  block('Arc 1 - Summer Sprint', '2026-05-05', '2026-06-28', 'arc', '504h. Rigour phase. High-ROI items to ROTE and derivation standard.'),
  block('Reset 1 - DC Trip', '2026-06-29', '2026-07-07', 'reset', 'No study. No code. Recovery is part of the system.'),
  block('Arc 2 - Monk Summer', '2026-07-08', '2026-09-14', 'arc', '695h. Synthesis phase. Cross-topic connection and volume.'),
  block('Reset 2 - Spain Eclipse', '2026-08-11', '2026-08-13', 'reset', 'Decompression buffer. Preserve the streak by pausing it.'),
  block('Arc 3 - SF Sync', '2026-09-15', '2026-12-05', 'arc', '720h. Every SF lecture/tutorial counts as a Schols hour.'),
  block('Arc 4 - Kill-Zone', '2026-12-06', '2027-01-05', 'arc', '420h. Three passes of ten years of papers.'),

  week('W1 Pattern Mapping', '2026-05-05', '2026-05-11', 'Past paper pattern mapping. Identify high-yield topic clusters.'),
  week('W2 Statics Foundations', '2026-05-12', '2026-05-18', 'Mechanics: FBDs, virtual work, structures.'),
  week('W3 Calculus Fluency', '2026-05-19', '2026-05-25', 'Mathematics: calculus, ODEs, integration.'),
  week('W4 Dynamics', '2026-05-26', '2026-06-01', 'Rigid body motion, rotational problems.'),
  week('W5 Linear Algebra', '2026-06-02', '2026-06-08', 'Matrices, eigenvalues, vector spaces.'),
  week('W6 Thermodynamics', '2026-06-09', '2026-06-15', '1st and 2nd Law, heat engines, entropy.'),
  week('W7 Circuits', '2026-06-16', '2026-06-22', 'Electricity and circuits fundamentals.'),
  week('W8 Timed Gap Closure', '2026-06-23', '2026-06-28', 'Timed past paper session and phase gap closure.'),

  templateDay('Work-Day Template', '2026-05-05', '17:00', '21:30', 'block', 'Recall, targeted questions, error log, tomorrow setup.'),
  templateDay('Deep-Day Template', '2026-05-06', '09:00', '21:15', 'block', 'Hardest concept first, timed questions, corrections before sleep.')
]

function block(title: string, startDate: string, endDate: string, planLevel: PlanSeedBlock['plan_level'], notes: string): PlanSeedBlock {
  return {
    title,
    start_at: `${startDate}T08:00:00`,
    end_at: `${endDate}T18:00:00`,
    plan_level: planLevel,
    notes
  }
}

function week(title: string, startDate: string, endDate: string, notes: string) {
  return block(title, startDate, endDate, 'week', notes)
}

function templateDay(title: string, date: string, start: string, end: string, planLevel: PlanSeedBlock['plan_level'], notes: string): PlanSeedBlock {
  return {
    title,
    start_at: `${date}T${start}:00`,
    end_at: `${date}T${end}:00`,
    plan_level: planLevel,
    notes
  }
}
