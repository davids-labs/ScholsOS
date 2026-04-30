import type { ImportEntity } from '@shared/types'

export type ScholsSeedTopic = {
  id: string
  paper_number: 1 | 2 | 3
  module_code: 'XSCH3101' | 'XSCH3102' | 'XSCH3103'
  subject_id: string
  topic_name: string
  topic_family: string
  roi_band: 'HIGH' | 'MED' | 'LOW'
  rote_mark: number
  logic: string
}

export const SCHOLS_TOPIC_SEED: ScholsSeedTopic[] = [
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Integration: Substitution & Parts (LIATE)', 'T-Calculus-Analysis', 'HIGH', 98, 'Mechanical classification reflex; solvable in <60s.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'ODEs: Separable, Exact, & Bernoulli', 'T-ODEs-Transforms', 'HIGH', 95, 'High-speed classification; substitution patterns are fixed.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Laplace Transforms (Derivation & Inverse)', 'T-ODEs-Transforms', 'HIGH', 95, 'Standard pairs and partial fraction decomposition are formulaic.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', '2nd Order Homogeneous & Undetermined Coeffs', 'T-ODEs-Transforms', 'HIGH', 95, 'Pattern-match the RHS to a particular solution.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Linear Algebra: Gaussian Elimination (RREF)', 'T-Linear-Algebra', 'HIGH', 90, 'Purely algorithmic; risk is arithmetic, not logic.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Linear Algebra: Eigenvalues & Diagonalisation', 'T-Linear-Algebra', 'HIGH', 90, 'det(A-lambda I), then solve shifted nullspaces.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Calculus: Taylor / Maclaurin Series', 'T-Calculus-Analysis', 'HIGH', 85, 'Derived from iterative definition of derivatives.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', "Complex Numbers: Euler's Formula", 'T-Complex-Series', 'HIGH', 85, 'Fixed blank-page derivation from Taylor series.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'Calculus: Partial Derivatives & Chain Rule', 'T-Calculus-Analysis', 'HIGH', 80, 'Standard procedure but variable tracking matters.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', "Vector Calculus: Green's / Stokes' / Div.", 'T-Vector-Calculus', 'MED', 70, 'Requires awareness of domain and boundary.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'CS: Number Systems & Base Conversion', 'T-CS-Systems', 'HIGH', 60, 'Algorithmic, but manual binary/base arithmetic can bite.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'CS: OO Architecture (Class/Member Logic)', 'T-CS-Architecture', 'HIGH', 40, 'Marks for defining classes and structures before logic.'),
  topic(1, 'XSCH3101', 'Mathematics & Computer Science', 'CS: General Problem Solving (Logic Games)', 'T-CS-Insight-Lab', 'HIGH', 15, 'One-off puzzles with no stable syllabus path.'),

  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Vibrations: Free, Damped, & Forced', 'T-Dynamics-Vibrations', 'HIGH', 100, 'Completely repeatable; no excuse for getting wrong.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', "Solid Mechanics: Mohr's Circle for Stress", 'T-Solid-Mechanics', 'HIGH', 98, 'Procedural free marks; draw and extract numbers.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Solid Mechanics: Euler-Bernoulli Bending', 'T-Solid-Mechanics', 'HIGH', 95, 'Mechanical procedure using neutral axis and centroid.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Thermodynamics: Rankine / Brayton Cycles', 'T-Thermodynamics', 'HIGH', 92, 'Identify process, apply law, extract number.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Thermodynamics: 1st Law (SFEE / Closed)', 'T-Thermodynamics', 'HIGH', 90, 'Fixed conservation laws for turbines, pumps, nozzles, cylinders.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Dynamics: Newton-Euler & Work-Energy', 'T-Dynamics-Vibrations', 'HIGH', 80, 'Formulaic, but law selection matters.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Statics: Method of Joints & Sections', 'T-Statics-Structures', 'HIGH', 70, 'Procedural, but the right cut matters.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Fluids: Darcy-Weisbach & Moody Charts', 'T-Fluid-Mechanics', 'HIGH', 65, 'Mechanical once Reynolds number is found.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Fluid Mechanics: Continuity & Bernoulli', 'T-Fluid-Mechanics', 'HIGH', 55, 'Success depends on the laziest useful control volume.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Statics: Free Body Diagrams (FBD)', 'T-Statics-Structures', 'HIGH', 40, 'Schols twist is geometric; FBDs are rarely standard.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Fluids: Momentum Control Volumes', 'T-Fluid-Mechanics', 'HIGH', 35, 'High risk of sign and vector errors in weird geometries.'),
  topic(2, 'XSCH3102', 'General Mechanics & Materials', 'Physics: Optics & Atomic Structure', 'T-Conceptual-Physics', 'LOW', 30, 'Conceptual bonus territory; first-principles thinking.'),

  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Electrical: KVL / KCL & Mesh Analysis', 'T-Circuit-Analysis', 'HIGH', 95, 'Mechanical conservation of energy and charge.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Electrical: Thevenin / Norton Equivalents', 'T-Circuit-Analysis', 'HIGH', 95, 'Fixed procedural steps to reduce linear networks.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Electronics: Op-Amp Standard Circuits', 'T-Electronics', 'HIGH', 85, 'Fixed derivations for inverting and non-inverting gains.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Digital Logic: Karnaugh Map Minimisation', 'T-Digital-Logic', 'HIGH', 85, 'Algorithmic sum-of-products formulation.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Experimental: Least Squares Line Fitting', 'T-Experimental-Methods', 'MED', 75, 'Statistical derivation that is highly repeatable.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Instrumentation: ADC Bit/Error Logic', 'T-Instrumentation', 'MED', 60, 'Requires logical deduction of sampling constraints.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Electronics: AC Phasor & Power Analysis', 'T-Electronics', 'MED', 55, 'Requires complex-number fluency and phasor diagrams.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'Experimental: Uncertainty & Error', 'T-Experimental-Methods', 'MED', 40, 'Qualitative explanation of surveyed error.'),
  topic(3, 'XSCH3103', 'Electronics, Electricity & Instrumentation', 'System Logic: Combinational Design', 'T-System-Logic', 'MED', 20, 'Lateral system puzzles; opening protocol matters.')
]

export function seedTopicsCsv() {
  const headers = [
    'topic_id',
    'paper_number',
    'module_code',
    'topic_name',
    'parent_topic',
    'topic_type',
    'domain_tag',
    'topic_family',
    'technique_tags',
    'asset_type',
    'roi_band',
    'roi_score',
    'rote_mark',
    'friction_score',
    'exam_frequency',
    'mastery_standard',
    'target_reps',
    'status',
    'notes'
  ]
  const rows = SCHOLS_TOPIC_SEED.map((item) => [
    item.id,
    item.paper_number,
    item.module_code,
    item.topic_name,
    '',
    topicMode(item.rote_mark),
    item.subject_id,
    item.topic_family,
    item.topic_family,
    'latex',
    item.roi_band,
    roiScore(item.roi_band),
    item.rote_mark,
    100 - item.rote_mark,
    item.roi_band === 'HIGH' ? 8 : item.roi_band === 'MED' ? 5 : 2,
    item.rote_mark >= 85 ? 'five_second+blank_page' : item.rote_mark >= 55 ? 'timed_question' : 'first_principles',
    item.rote_mark >= 85 ? 40 : item.rote_mark >= 55 ? 20 : 10,
    'Active',
    item.logic
  ])
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
}

export const TOPIC_SEED_ENTITY: ImportEntity = 'topic_nodes'

function topic(
  paper_number: 1 | 2 | 3,
  module_code: ScholsSeedTopic['module_code'],
  subject_id: string,
  topic_name: string,
  topic_family: string,
  roi_band: ScholsSeedTopic['roi_band'],
  rote_mark: number,
  logic: string
): ScholsSeedTopic {
  return {
    id: `TOP-${module_code}-${slug(topic_name)}`,
    paper_number,
    module_code,
    subject_id,
    topic_name,
    topic_family,
    roi_band,
    rote_mark,
    logic
  }
}

function topicMode(roteMark: number) {
  if (roteMark >= 85) return 'Tier 1 Automation'
  if (roteMark >= 55) return 'Tier 2 Setup Trainer'
  if (roteMark >= 30) return 'Tier 3 First-Principles Arena'
  return 'Tier 4 Insight Lab'
}

function roiScore(roiBand: ScholsSeedTopic['roi_band']) {
  if (roiBand === 'HIGH') return 90
  if (roiBand === 'MED') return 60
  return 30
}

function slug(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 52)
}

function csvCell(value: unknown) {
  const text = String(value ?? '')
  if (!/[",\n]/.test(text)) return text
  return `"${text.replace(/"/g, '""')}"`
}
