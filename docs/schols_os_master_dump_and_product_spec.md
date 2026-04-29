# Schols OS Master Dump + Product Spec

## 0. Executive Summary

**Mission:** Build a local-first, no-AI-in-app Electron study command centre that converts every Schols paper, tutorial, lecture note, attempt, derivation, formula, error, and revision item into a structured execution system.

**Core idea:** The app is not a notes app. It is a **question-attempt-error-retry machine**. It should answer one question every time you open it:

> **What is the exact next action that most increases my chance of clearing the Schols standard?**

**Non-negotiables:**

- **No AI inside the app.** AI lives outside in ChatGPT, Gemini, Claude, NotebookLM, etc.
- The app may generate **AI handoff bundles** and **copy-paste prompts**, but it does not call AI APIs.
- Local-first storage.
- Robust PC to laptop sync.
- ADHD-spec design: zero ambiguity, visible subtasks, hard timers, completion dopamine, low-friction capture, anti-drift systems.
- Every paper question becomes traceable.
- Every attempt is stored.
- Every mistake is categorized.
- Every derivation has a reconstruction page.
- Every topic has a “Founding Document.”
- Every day produces measurable evidence.

**The brutal truth:** the app does not win Schols. The app exists to prevent decision fatigue, stop drift, expose weak nodes, and force repetitions. The win condition is not “having a beautiful app.” The win condition is:

1. You know what to study.
2. You attempt questions under pressure.
3. You mark them honestly.
4. You log the exact failure mode.
5. You repeat until the failure mode disappears.
6. You protect all three papers because the floor matters.

---

## 1. Personal + Strategic Context Dump

### 1.1 User identity and academic direction

- **Name:** David Afolabi.
- **Current role:** Engineering student at Trinity College Dublin.
- **Long-term academic direction:** Mechanical Engineering / product design / hardware-focused engineering.
- **Aspirational route:** TCD engineering through integrated masters route, potentially using a TCD-Columbia / Columbia-linked master’s strategy if available and viable.
- **Target identity:** Irish Mechanical Engineering student building toward US hardware/product design roles.
- **Career interests:** consumer electronics, mechanical/product design, prototyping, hardware/software adjacent product systems, Apple-tier design, potentially robotics/automotive/product development.
- **Personal edge:** strong ambition, strong visual/product taste, very high tolerance for intense walking/activity, ability to consume huge amounts of text/audio, willingness to grind when the objective is clear.

### 1.2 Known strengths

- **Design / CAD / product thinking:** strong interest and likely one of the best long-term differentiators.
- **Mechanical/materials/maths leaning:** user has repeatedly identified materials, mechanics, and maths as stronger areas relative to computer/electrical.
- **High-volume study potential:** user responds well to repeated worked examples, exact exam scripts, and muscle-memory style practice.
- **Systems builder:** already thinks in apps, dashboards, trackers, CSV imports, schemas, and workflows.
- **Long-horizon motivation:** US/Columbia/Schols/portfolio goals provide a strong macro narrative.

### 1.3 Known weak points / risk areas

- **ADHD-style drift:** phone, browser, tabs, audio, random planning spirals, and dopamine-seeking.
- **Planning can become procrastination:** especially future-life fantasizing around Columbia, campus rooms, career salary, etc.
- **Computer/electrical problem solving:** repeatedly identified as less natural.
- **Paper 3 currently feels worst:** user described all papers as bad right now, with Paper 3 as the absolute worst.
- **Deep work fragility:** long blocks can be killed by ambiguity, distractions, and loss of task clarity.
- **Overbuilding risk:** the app itself can become the new procrastination object.

### 1.4 Schols strategic frame

Schols is not just an exam target. For this user, it is a leverage point:

- Academic prestige.
- Possible CV signal for elite graduate admissions.
- Financial relief via rooms/fees/commons/stipend or equivalent arrangements.
- A forcing function to master first and second-year engineering fundamentals.
- A psychological identity shift: from “student reacting to exams” to “high-agency scholar candidate.”

But the app must keep the strategy grounded:

> **Dreaming about the downstream benefits is not studying. The app should convert motivation into today’s exact rep.**

---

## 2. Verified / Working Schols Baseline

### 2.1 What to treat as official source of truth

Before making financial or academic decisions, verify against:

- Trinity Academic Registry Foundation Scholarship page.
- Current year Foundation Scholarship Examination Requirements.
- Engineering-specific Scholarship requirements PDF.
- Current course handbook.
- Course office / tutor / Schols information session.
- Current Scholars.

### 2.2 Core Schols exam rule-set to design around

Working baseline:

- Exams are taken in Senior Freshman year in the normal case.
- The award is based on exam performance.
- Engineering Schols is expected to test first-principles problem solving, not just normal exam reproduction.
- Scholarship questions can be more lateral, unfamiliar, and insight-heavy than ordinary exams.
- You cannot rely on one paper to rescue another.
- A serious system must protect the weakest paper and not only farm your strongest areas.

### 2.3 Award threshold to design around

Working target:

- Overall mark target: **70%+**.
- At least two papers at first-class level if there are three papers.
- Remaining paper(s) must not fall below the floor, commonly discussed as **65%+**.

Therefore, the app’s strategic objective is not “maximize favourite-paper score.” It is:

> **Maximize the minimum paper score, then push the average upward.**

This changes the entire product logic. The app must constantly ask:

- Which paper is currently the floor risk?
- Which topic can lose me the award even if my average is high?
- Which weak node is being emotionally avoided?

### 2.4 Benefits and motivation layer

Working benefit categories:

- Fee remission / paid fees depending on status and rules.
- Commons.
- Rooms for up to nine months of the year, with some charges still payable.
- Small annual salary / stipend.
- “Sch.” post-nominal.
- Prestige and network.
- Potential value for postgraduate positioning.

Important product implication:

- The app can use these as motivation, but must not become a fantasy dashboard only.
- The “ROI counter” should be a dopamine tool, not a substitute for the attempt ledger.

---

## 3. Study Method: The Brutal Science

### 3.1 The operating principle

The method is not “read notes.” The method is:

1. **Collect all source materials.**
2. **Extract every question.**
3. **Classify every question by paper, topic, technique, difficulty, and trick.**
4. **Create founding documents for each topic.**
5. **Attempt questions under time pressure.**
6. **Mark attempts brutally.**
7. **Log errors by exact failure mode.**
8. **Generate targeted reattempts.**
9. **Repeat across all papers until weak nodes are no longer weak.**

### 3.2 What “founding documents” are

A founding document is the master page for a topic. It is not just notes. It is the canonical reference for how to attack that topic in Schols-style questions.

Each Founding Document should include:

1. **Topic name.**
2. **Paper / module / source mapping.**
3. **Core primitives:** the first principles the topic reduces to.
4. **Definitions.**
5. **Formula bank.**
6. **Derivation bank.**
7. **Question archetypes.**
8. **Exam-script templates.**
9. **Known tricks / variants.**
10. **Common errors.**
11. **Minimum viable mastery standard.**
12. **Kill-test standard.**
13. **Links to source questions.**
14. **Links to your best attempts.**
15. **Links to external AI explanations, if created outside the app.**

### 3.3 The learning loop

Each topic should move through this loop:

**Source → Founding Doc → Drill → Timed Attempt → Mark → Error Log → Patch → Reattempt → Exam Simulation**

The app should enforce this. It should be hard to “study” without creating output.

### 3.4 The four study modes

#### Mode 1: Learn Mode

Purpose: build understanding.

Allowed actions:

- Read founding doc.
- Watch lecture / consult notes.
- Work through one example slowly.
- Build formula and derivation cards.
- Create “why” explanations outside app if needed.

Not allowed:

- Calling a question “done.”
- Counting as exam readiness.

#### Mode 2: Drill Mode

Purpose: make core moves automatic.

Allowed actions:

- Formula recall.
- Derivation reconstruction.
- Standard problem type reps.
- Flash drills.
- Short timed subtasks.

Standard:

- Fast.
- Repetitive.
- Low ambiguity.
- Good for ADHD momentum.

#### Mode 3: Kill-Zone Mode

Purpose: timed past-paper execution.

Rules:

- Hard timer.
- No notes.
- No solution peek.
- Attempt is stored.
- Score is logged.
- Every error gets categorized.

#### Mode 4: Salvage Mode

Purpose: avoid zero days during burnout or poor focus.

Allowed actions:

- Flashcards.
- Error review.
- Rewriting corrected solutions.
- Formula recitation.
- Founding doc cleanup.
- Low-cognitive-load classification work.

Not allowed:

- Pretending salvage mode is the main plan.

---

## 4. Product Name and Identity

### 4.1 Working product names

- **Schols OS**
- **The Ghost**
- **ScholarForge**
- **Kill-Zone**
- **Schols Command Centre**

Recommended internal name: **Schols OS**.

Recommended emotional mode name: **Ghost Mode**.

### 4.2 Product identity

**Schols OS is a local-first academic execution system for high-stakes exam preparation.**

It is not a notes app.
It is not an AI wrapper.
It is not a calendar.
It is not a file manager.

It is a closed-loop system for:

- ingesting academic material,
- converting it into structured study objects,
- planning exact study blocks,
- timing work,
- tracking attempts,
- logging errors,
- enforcing reattempts,
- and proving readiness.

### 4.3 Design principles

1. **Next action always visible.**
2. **Capture must be frictionless.**
3. **No dead dashboards.** Every chart must lead to an action.
4. **No ambiguous “study maths” tasks.** Only concrete tasks.
5. **No hidden progress.** Completion must feel visible.
6. **No infinite browsing.** Reference materials open in context.
7. **No AI dependency.** AI outputs are imported manually.
8. **No false confidence.** Attempts and errors matter more than hours.
9. **No perfectionist blocking.** MVP must ship fast.
10. **No zero days.** Salvage Mode exists for survival.

---

## 5. Technical Architecture

### 5.1 Recommended stack

**Desktop app:**

- Electron.
- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- SQLite.
- Better-sqlite3 or equivalent.
- Zustand or Redux Toolkit for UI state.
- React Router.
- PDF viewer package.
- Markdown editor/viewer.
- Local filesystem APIs via Electron main process.

**Sync:**

- Local workspace folder.
- Git-backed sync.
- Append-only event log for conflict resistance.
- Content-addressed attachments by file hash.

**No AI APIs.**

### 5.2 Why not pure Git-sync of a live SQLite file?

A live SQLite file can conflict badly if edited on PC and laptop. Robust design:

- SQLite is the fast local working database.
- Every meaningful write also produces an append-only event record.
- Sync exchanges event records and attachments.
- On pull, the app imports unseen events.
- If SQLite gets corrupted or conflicted, rebuild from event logs and attachments.

### 5.3 Workspace folder

```text
/ScholsOS-Workspace/
├── schols.db
├── workspace.json
├── /events/
│   ├── device_pc_2026-04.jsonl
│   └── device_laptop_2026-04.jsonl
├── /materials/
│   ├── /papers/
│   ├── /tutorials/
│   ├── /lectures/
│   ├── /solutions/
│   ├── /screenshots/
│   ├── /handwritten/
│   └── /ai_outputs/
├── /founding_docs/
│   ├── paper_1/
│   ├── paper_2/
│   └── paper_3/
├── /exports/
│   ├── ai_handoff_bundles/
│   ├── weekly_audits/
│   └── csv_exports/
├── /backups/
│   ├── daily/
│   └── weekly/
└── /sync/
    ├── last_sync.json
    └── conflict_reports/
```

### 5.4 Storage philosophy

- Database stores metadata and state.
- Files remain files.
- Attachments are copied into workspace with hash-based names.
- The app stores both original filename and internal storage path.
- Never rely on random external folder paths after import.

---

## 6. Core Data Model

### 6.1 Entity list

Core entities:

1. **Paper**
2. **SourceDocument**
3. **Question**
4. **SubQuestion**
5. **TopicNode**
6. **Technique**
7. **FoundingDocument**
8. **Attempt**
9. **AttemptStep**
10. **MarkingRecord**
11. **ErrorRecord**
12. **Session**
13. **SessionBlock**
14. **Subtask**
15. **DrillItem**
16. **DerivationPage**
17. **FormulaCard**
18. **FlashRun**
19. **ResourceAttachment**
20. **AIHandoffBundle**
21. **SyncEvent**
22. **Achievement**
23. **DailyPlan**
24. **WeeklyAudit**
25. **FocusRule**

### 6.2 Papers table

Fields:

- `id`
- `name`
- `paper_number`
- `year`
- `duration_minutes`
- `exam_window`
- `source_type`
- `notes`
- `created_at`
- `updated_at`

Example:

```json
{
  "name": "Engineering Scholarship Paper II 2024",
  "paper_number": 2,
  "year": 2024,
  "duration_minutes": 180
}
```

### 6.3 Source documents table

Fields:

- `id`
- `title`
- `doc_type`: past_paper, tutorial, lecture_note, assignment, solution, marking_scheme, handbook, syllabus
- `paper_id`
- `file_path`
- `hash`
- `ocr_status`: not_started, complete, needs_review, failed
- `import_date`
- `page_count`
- `notes`

### 6.4 Questions table

Fields:

- `id`
- `paper_id`
- `source_document_id`
- `year`
- `paper_number`
- `question_number`
- `subquestion_label`
- `page_start`
- `page_end`
- `raw_text`
- `clean_text`
- `diagram_attachment_id`
- `marks_available`
- `estimated_minutes_exam`
- `estimated_minutes_training`
- `difficulty`: 1 to 5
- `schols_twist`
- `primary_topic_id`
- `status`: unseen, seen, attempted, marked, reattempt_due, mastered
- `is_unseen_reserved`: boolean
- `created_at`
- `updated_at`

### 6.5 Topic nodes table

Fields:

- `id`
- `paper_number`
- `module_code`
- `topic_name`
- `parent_topic_id`
- `topic_type`: formula, derivation, algorithm, concept, problem_type, experiment, proof
- `epi_score`
- `roi_score`
- `roteability_score`
- `friction_score`
- `mastery_standard`: five_second, blank_page, timed_question, architecture, conceptual_explain
- `target_reps`
- `current_reps`
- `status`: locked, active, drill_ready, kill_ready, passed, retired
- `confidence`: 1 to 5
- `last_attempted_at`
- `next_due_at`
- `founding_doc_id`

### 6.6 Attempts table

Fields:

- `id`
- `question_id`
- `session_id`
- `attempt_number`
- `mode`: learn, drill, kill_zone, exam_sim, salvage
- `started_at`
- `ended_at`
- `duration_seconds`
- `time_target_seconds`
- `score_raw`
- `score_percent`
- `confidence_before`
- `confidence_after`
- `used_notes`: boolean
- `peeked_solution`: boolean
- `completed`: boolean
- `attachment_id`: scan/photo/PDF of attempt
- `reflection_short`
- `next_action`

### 6.7 Errors table

Fields:

- `id`
- `attempt_id`
- `question_id`
- `topic_node_id`
- `error_type`
- `error_subtype`
- `severity`: low, medium, high, award_killer
- `root_cause`
- `lost_marks_estimate`
- `fix_action`
- `created_at`
- `resolved_at`
- `resolution_attempt_id`
- `recurs_count`

Error types:

- Concept gap.
- Setup failure.
- Algebra slip.
- Sign error.
- Units/dimensions.
- Misread question.
- Diagram/FBD error.
- Formula recall failure.
- Derivation gap.
- Boundary condition error.
- Time overrun.
- Blank page / panic.
- Notation/communication loss.
- Calculator error.
- Matrix row operation error.
- Circuit simplification error.
- Coding/algorithm design error.

### 6.8 Sessions table

Fields:

- `id`
- `date`
- `title`
- `session_type`: deep_day, work_day, salvage_day, exam_sim_day
- `planned_duration_minutes`
- `actual_duration_minutes`
- `focus_score`
- `energy_start`
- `energy_end`
- `phone_status`: away, locked, unknown
- `browser_status`: clean, drifted, blocked
- `summary`
- `xp_earned`

### 6.9 Blocks table

Fields:

- `id`
- `session_id`
- `title`
- `block_type`: learn, drill, kill_zone, review, admin, break
- `planned_start`
- `planned_end`
- `actual_start`
- `actual_end`
- `timer_mode`: count_down, count_up, pomodoro, exam
- `hard_stop`: boolean
- `completed`
- `interrupted`
- `interruption_reason`

### 6.10 Subtasks table

Fields:

- `id`
- `block_id`
- `title`
- `target_minutes`
- `actual_seconds`
- `status`: queued, active, complete, skipped
- `started_at`
- `completed_at`
- `linked_question_id`
- `linked_topic_id`

Important UX behavior:

- When you check off a subtask, app immediately displays: **“This took 11m 42s. Target was 10m. +1m 42s over.”**

### 6.11 Founding documents table

Fields:

- `id`
- `topic_node_id`
- `title`
- `markdown_path`
- `status`: missing, draft, usable, gold
- `last_reviewed_at`
- `created_from_sources`
- `external_ai_used`: boolean
- `quality_score`: 1 to 5

### 6.12 Drill items table

Fields:

- `id`
- `topic_node_id`
- `prompt`
- `answer`
- `format`: text, latex, image, audio
- `drill_type`: flash, derivation_step, formula_recall, classify_question, fbd_setup
- `target_seconds`
- `interval_days`
- `ease_factor`
- `streak`
- `last_result`: pass, fail, shaky
- `next_due_at`

---

## 7. Module-by-Module Product Specification

## Module 1: Command Dashboard

### Purpose

Show the exact current state of the campaign and the exact next action.

### Main widgets

1. **Today’s Mission**
   - One sentence: “Protect Paper 3 floor: circuits + digital logic + one timed question.”
2. **Next Action Card**
   - Big button: Start next block.
3. **Paper Floor Risk**
   - Paper 1 / Paper 2 / Paper 3 confidence and latest scores.
4. **Kill-Zone Progress**
   - Past-paper attempts, passes, reattempts due.
5. **Error Heatmap**
   - Top recurring failure modes.
6. **Streaks / XP**
   - Daily streak, focused hours, attempts logged, errors resolved.
7. **Sync Status**
   - Clean / needs sync / conflict / offline.

### Use case

You open the app at 08:00. You should not decide anything. The dashboard says:

- “Start Morning Kill Test: 5 flash drills from Paper 3.”
- “Then do 2022 Paper 3 Q2 timed at 22 minutes.”

### Edge cases

- If no data imported: show onboarding, not empty dashboard.
- If overdue errors exist: dashboard prioritizes them.
- If one paper is below threshold: dashboard warns “floor risk.”
- If user is burnt out: allow Salvage Mode, but label it honestly.

---

## Module 2: Onboarding + Workspace Setup

### Purpose

Get from zero to usable without wasting days.

### Screens

1. Create workspace.
2. Choose sync mode.
3. Import papers.
4. Import topics CSV.
5. Set exam target date.
6. Set daily capacity template.
7. Set ADHD preferences.

### Required onboarding questions

- What papers are you sitting?
- What is your current weakest paper?
- How many days until exams?
- What devices need sync?
- What is your daily minimum on bad days?
- What is your hard no-study day, if any?

### Edge cases

- Existing workspace detected.
- Git unavailable.
- SQLite cannot be created.
- User tries to store workspace in protected folder.
- Cloud drive conflict risk.

---

## Module 3: Materials Vault

### Purpose

Store and link all academic material without becoming a messy file browser.

### Supported material types

- Past papers.
- Tutorial sheets.
- Lecture notes.
- Worked examples.
- Marking schemes.
- Course handbooks.
- Syllabi.
- Screenshots.
- Handwritten scans.
- External AI outputs.

### UX principles

- Drag-and-drop.
- Paste screenshot from clipboard.
- Attach to topic/question/session immediately.
- Search by topic, paper, year, source type.
- Never force manual folder browsing during a study block.

### Core actions

- Import file.
- Tag file.
- Link file to paper/question/topic.
- Open in split view.
- Extract pages.
- Attach screenshot to error.

### Edge cases

- Duplicate file by hash.
- File renamed externally.
- OCR text missing.
- File too large.
- Same PDF contains multiple papers.
- Screenshot pasted without context.

---

## Module 4: Paper + Question Importer

### Purpose

Convert PDFs/OCR into structured question records.

### Input formats

- CSV.
- JSON.
- Manual entry.
- OCR text paste.

### CSV format: `questions.csv`

```csv
year,paper_number,question_number,subquestion,page_start,page_end,raw_text,marks,topic_tags,difficulty
2024,2,3,a,4,4,"A beam is...",20,"Statics;Beams;FBD",4
```

### Required features

- Bulk import.
- Duplicate detection.
- Topic auto-suggest from tags.
- Manual cleanup queue.
- Question preview.
- Page link into PDF.

### Edge cases

- OCR splits one question into two records.
- Diagrams not captured.
- Same question has multiple topic tags.
- Missing marks.
- Unknown paper duration.
- Import accidentally duplicates a whole year.

---

## Module 5: Kill-Zone Matrix

### Purpose

The main combat board: every question, every paper, every pass, every attempt.

### Layout

Rows:

- Year.
- Paper.
- Question.

Columns:

- Topic.
- Difficulty.
- Status.
- Best score.
- Best time.
- Attempts.
- Last error.
- Next due.
- Schols twist.
- Pass 1 / Pass 2 / Pass 3.

### Statuses

- Unseen.
- Seen.
- Attempted.
- Marked.
- Failed.
- Reattempt due.
- Kill-ready.
- Mastered.

### Workflow

1. Select question.
2. Start timed attempt.
3. Upload scan / type solution notes.
4. Mark manually or paste external AI marking result.
5. Log errors.
6. System schedules reattempt.

### Edge cases

- User peeks at solution: attempt is marked contaminated.
- User abandons attempt: partial attempt stored, not deleted.
- User attempts without timer: allowed, but lower confidence value.
- User reattempts too soon: app warns but allows.

---

## Module 6: Topic Node Matrix

### Purpose

Represent the syllabus as a mastery graph.

### View types

1. Table view.
2. Tree view.
3. Paper view.
4. Risk view.
5. EPI priority view.

### EPI formula

Working formula:

```text
EPI = (ROI * Roteability) / Friction
```

Scaled to 0 to 100.

### Fields shown

- Paper.
- Module.
- Topic.
- Parent topic.
- Mastery standard.
- Target reps.
- Current reps.
- Latest timed score.
- Error count.
- Confidence.
- Next due.

### Use case

You filter Paper 3 and sort by floor risk. The app shows:

1. Circuit theorems.
2. Digital logic.
3. ADC/data fitting.
4. Frequency response.
5. Op-amps.

Then you start the next due node.

### Edge cases

- Topic belongs to multiple papers.
- Topic has no questions yet.
- Topic has high confidence but no timed attempts: warning.
- Topic has many reps but recurring errors: status cannot become mastered.

---

## Module 7: Founding Documents

### Purpose

Store canonical topic pages made outside the app using source materials and external LLMs.

### Required sections template

```markdown
# Topic Name

## 1. What this topic is really about

## 2. First principles

## 3. Definitions

## 4. Formula bank

## 5. Derivations

## 6. Question archetypes

## 7. Exam script recipes

## 8. Common traps

## 9. Past-paper map

## 10. Minimum mastery standard

## 11. Kill-test standard

## 12. My best attempt links

## 13. Error history
```

### AI handoff workflow

1. App exports topic bundle.
2. User pastes bundle into ChatGPT/Gemini/Claude/NotebookLM.
3. AI generates founding doc externally.
4. User pastes Markdown into app.
5. App stores it as a founding document.

### Edge cases

- Founding doc too long.
- Duplicate topic doc.
- AI hallucinated source mapping.
- Markdown includes broken LaTeX.
- User has no founding doc but has attempts.

---

## Module 8: Session Planner

### Purpose

Build ADHD-proof blocks with hard outputs.

### Session types

- 3-hour deep block.
- 90-minute drill block.
- 126-minute exam-speed block.
- 45-minute salvage block.
- 12-hour campaign day.
- Weekly audit.

### Block structure

Every block requires:

- Title.
- Linked topic/question.
- Hard timer.
- Output requirement.
- Subtasks.
- End review.

Example:

```text
Block: Paper 3 Circuit Theorems Kill-Zone
Timer: 90 minutes
Output:
- Attempt 2021 P3 Q2
- Mark it
- Log every error
- Add one corrected solution scan
Subtasks:
1. Read question and draw circuit skeleton - 5m
2. Setup equations - 12m
3. Solve - 20m
4. Check units/signs - 5m
5. Mark - 15m
6. Error log - 10m
```

### Edge cases

- User starts block late.
- User pauses timer.
- User abandons.
- User changes task mid-block.
- App crashes mid-block.
- Device sleeps.

Required behavior:

- Timer state persists.
- On restart, app asks: resume, mark interrupted, or salvage.

---

## Module 9: Hard Timer + Subtask Splits

### Purpose

Make time visible and turn every checklist item into measured data.

### Features

- Countdown timer.
- Count-up option.
- Exam timer.
- 30% faster timer preset.
- Subtask active timer.
- Automatic split logging.
- Over/under target feedback.
- End-block review.

### Required feedback

When checking off a subtask:

```text
Subtask complete.
Target: 10m
Actual: 13m 22s
Delta: +3m 22s
Classification: Speed risk
```

### Edge cases

- User forgets to switch subtasks.
- User completes multiple at once.
- User pauses during break.
- Timer continues after sleep.
- User manually edits time.

Required solution:

- Let user correct time, but mark as manually adjusted.

---

## Module 10: Attempt Logger

### Purpose

Store evidence of work, not vibes.

### Attempt flow

1. Pick question.
2. Choose mode.
3. Start timer.
4. Work on paper/tablet.
5. Upload scan/photo or type answer.
6. Score.
7. Log errors.
8. Generate next action.

### Attempt modes

- Untimed learn attempt.
- Timed drill attempt.
- Kill-zone attempt.
- Full paper simulation.
- Reattempt.

### Required fields after attempt

- Score.
- Time.
- Confidence.
- Used notes?
- Peeked?
- Main error.
- Next action.

### Edge cases

- No marking scheme.
- User cannot score accurately.
- Question is conceptual, not numerical.
- User only attempted part (a).
- Attempt image unreadable.

---

## Module 11: External AI Handoff Bundle

### Purpose

Use AI power without putting AI inside the app.

### What app can generate

A copy-paste packet:

```markdown
# AI Marking Request

## Question
[clean question text]

## Source
Year: 2024
Paper: 2
Question: 3(a)
Topic tags: Statics, Beam Mechanics

## My Attempt
[transcribed attempt or attached image reference]

## What I want
Mark this brutally. Give:
1. Score out of available marks.
2. Exact lost marks.
3. First wrong line.
4. Error taxonomy.
5. Correct exam-script solution.
6. Minimal drill to prevent recurrence.
```

### What app imports back

User pastes structured feedback:

```json
{
  "score": 12,
  "marks_available": 20,
  "first_wrong_line": "Moment equation about A",
  "errors": [
    {
      "type": "FBD error",
      "root_cause": "Ignored horizontal reaction component",
      "lost_marks": 5,
      "fix_action": "Do 3 support reaction drills"
    }
  ],
  "next_action": "Reattempt a simpler beam reaction question tomorrow"
}
```

### Edge cases

- AI gives non-JSON output.
- AI overmarks.
- AI makes a mathematical mistake.
- User pastes feedback into wrong question.
- Feedback references missing images.

Required feature:

- App allows manual correction before saving.

---

## Module 12: Error Ledger

### Purpose

The most important module. This is the debugging system.

### Philosophy

You do not “revise mechanics.” You fix:

- “I forgot to include the reaction at the pin.”
- “I changed bounds incorrectly.”
- “I used row instead of column condition for matrix multiplication.”
- “I treated a phasor magnitude like a real scalar.”

### Views

1. By paper.
2. By topic.
3. By error type.
4. By severity.
5. By recurrence.
6. Due for resolution.
7. Award-killer errors.

### Resolution rule

An error is not resolved because you understand it. It is resolved only when:

- You reattempt a related question.
- Under time pressure.
- Without notes.
- And the error does not recur.

### Edge cases

- Same error across multiple topics.
- User logs vague error like “stupid mistake.”
- Error is emotional/focus-related.
- Error is due to missing prerequisite.

Required behavior:

- App rejects vague error logs unless user chooses a precise subtype or writes a root cause.

---

## Module 13: Derivation Pages

### Purpose

Special pages for derivations, proofs, and “blank page reconstruction.”

### Derivation page fields

- Name.
- Paper.
- Topic.
- Starting assumptions.
- Primitive laws.
- Target expression.
- Required steps.
- Common missing steps.
- My best handwritten version.
- Attempts.
- Time to reconstruct.
- Last failure mode.

### Drill modes

1. **Skeleton mode:** show headings only.
2. **First-principles mode:** show only starting law.
3. **Blank-page mode:** show only title.
4. **Speed mode:** target time.

### Edge cases

- Multiple valid derivation routes.
- User memorizes without understanding.
- LaTeX hard to input.
- Diagram-heavy derivations.

Solution:

- Allow image-based gold standard.
- Allow multiple solution routes.
- Require short “why this step is legal” notes for hard derivations.

---

## Module 14: Flash Drill / 5-Second Rule

### Purpose

Automate instant recall.

### Drill item types

- Formula.
- Definition.
- Theorem statement.
- Derivation first step.
- Question classification.
- Common trap.
- Unit/dimension check.

### Flow

1. Prompt appears.
2. 5-second countdown.
3. User self-marks pass / shaky / fail.
4. App schedules next exposure.

### Fail behavior

- Fail adds to high-frequency queue.
- Repeated fail creates an error record.
- Morning Kill Test can require fixing failed essentials before deep work.

### Edge cases

- Self-marking too generous.
- User hits pass without recall.
- Complex prompt cannot fit 5 seconds.

Solution:

- Some drills are 5-second, others are 30-second or 2-minute reconstruction.

---

## Module 15: Exam Simulator

### Purpose

Train full-paper execution.

### Features

- Full paper timer.
- 30% faster preset.
- Question selection strategy.
- Reading time.
- Per-question pacing.
- Panic button for moving on.
- End-of-paper scoring.
- Paper floor risk update.

### Output

After simulation:

- Score per question.
- Time per question.
- Topics failed.
- Marks lost by error type.
- Reattempt queue.
- “Would this clear floor?” yes/no.

### Edge cases

- User does not have enough unseen papers.
- User repeats known paper.
- Partial paper simulation.
- Interruption mid-exam.

Required behavior:

- Mark paper as contaminated if seen.
- Still useful, but different confidence weighting.

---

## Module 16: Question Archetype Library

### Purpose

Group questions by “type,” not just topic.

### Example archetype fields

- Archetype name.
- Paper.
- Topic.
- Setup pattern.
- Standard solution skeleton.
- Common variations.
- Past paper examples.
- Minimum reps.

### Examples

Paper 1:

- ODE by integrating factor.
- ODE second-order homogeneous.
- Matrix product/existence.
- Gaussian elimination.
- Vector geometry line/plane.
- Partial fractions.
- L’Hôpital direct fraction.
- Implicit differentiation.

Paper 2:

- FBD and support reactions.
- Truss joint method.
- Beam bending/stress.
- Hydrostatics force on surface.
- Buoyancy/Archimedes.
- Dynamics from F = ma.
- Thermodynamic cycle calculation.

Paper 3:

- Boolean simplification.
- K-map grouping.
- Thevenin/Norton.
- Superposition.
- Op-amp ideal model.
- Phasor circuit.
- ADC resolution.
- Data fitting/instrumentation.

---

## Module 17: Focus Mode / Nuclear Mode

### Purpose

Reduce drift during blocks.

### Realistic implementation note

Electron alone cannot reliably block every app and website across Windows without deeper system integration. Build this in layers:

1. **In-app focus mode:** full-screen, always-on-top option, no internal distractions.
2. **Browser extension:** whitelist only during active block.
3. **External app integration:** user can pair with Cold Turkey, StayFocusd, Freedom, Windows Focus, etc.
4. **Phone protocol:** app displays physical checklist: phone away, timer on, water ready.

### Whitelist extension concept

Allowed during focus:

- Schols OS local app.
- TCD pages.
- Calculator if needed.
- Specific PDF viewer if external.
- ChatGPT only during explicit AI handoff phase, not during attempt.

### Focus modes

- Soft focus: warning only.
- Hard focus: browser whitelist.
- Nuclear: external blocker profile + app full-screen.

### Edge cases

- User needs to search a legitimate source.
- Browser extension fails.
- User opens phone.
- Emergency unlock.
- App crashes and leaves blocker active.

Required behavior:

- Emergency unlock exists but is logged.
- Unlock requires writing reason.
- App never traps user dangerously.

---

## Module 18: Gamification Layer

### Purpose

Use dopamine deliberately.

### XP sources

- Focused minute.
- Timed attempt.
- Error logged.
- Error resolved.
- Founding doc completed.
- Derivation reconstructed.
- Full paper simulation.
- No-zero-day completion.
- Weakest paper work bonus.

### Achievements

- First 10 attempts.
- 100 errors logged.
- 50 errors resolved.
- First full paper.
- Paper floor lifted above 65.
- Seven-day streak.
- 30-day streak.
- First no-peek derivation.
- First 30% faster paper.

### Visuals

- Clean, modern, minimal.
- Colourful progress bars, but not cluttered.
- Confetti allowed only for serious outputs.

### ROI counter

Optional motivational widget:

- Total focused hours.
- Progress to target hours.
- Estimated value unlocked.

Important:

- It must be labelled as motivational, not mathematically guaranteed.

### Edge cases

- User games XP with low-value tasks.
- User avoids hard topics to preserve streak.

Solution:

- Weight XP by floor-risk and difficulty.
- Hard-topic bonus.
- Error-resolution bonus bigger than raw hours.

---

## Module 19: Salvage Mode

### Purpose

Keep the chain alive on bad ADHD days.

### Trigger

User clicks “I am cooked.”

### App response

Hide heavy tasks. Show only:

- 20 flashcards.
- 1 error review.
- 1 corrected solution rewrite.
- 1 formula sheet cleanup.
- 1 ten-minute planning reset.

### Rules

- Salvage Mode counts for streak but gives lower XP.
- It should prevent shame spirals.
- It should not replace deep work.

### Edge cases

- User overuses Salvage Mode.
- User enters Salvage Mode to avoid Paper 3.

Solution:

- Weekly report shows salvage percentage.
- If salvage exceeds threshold, app recommends lighter planning, not fake intensity.

---

## Module 20: Weekly Audit

### Purpose

Turn the week into decisions.

### Report sections

1. Hours completed.
2. Attempts completed.
3. Score trend by paper.
4. Weakest paper.
5. Weakest topic.
6. Most common error type.
7. Overdue reattempts.
8. Best win.
9. Next week’s focus.
10. One thing to stop doing.

### Required question

Every weekly audit must answer:

> **What is currently most likely to stop me clearing the floor?**

### Edge cases

- Not enough data.
- User skips audit.
- App produces too much report noise.

Solution:

- Keep report action-oriented.
- Maximum three strategic recommendations.

---

## Module 21: Sync + Backup

### Purpose

Move between PC and laptop safely.

### Recommended sync model

- Git repo stores workspace.
- Attachments are content-addressed.
- SQLite is backed up but events are source of truth.
- Every device has a unique ID.
- Every write event has UUID and timestamp.

### Sync flow

1. App saves local event.
2. App updates SQLite.
3. On sync: commit local events and attachments.
4. Pull remote.
5. Import unseen remote events.
6. Rebuild derived views if needed.
7. Push merge commit.

### Conflict strategy

Most conflicts avoided by append-only logs.

If same record edited on both devices:

- Keep both versions.
- Create conflict report.
- User resolves in UI.

### Backups

- Daily local snapshot.
- Weekly full export.
- Before sync backup.
- Before import backup.

### Edge cases

- No internet.
- Git credentials fail.
- Merge conflict.
- Device clock wrong.
- Large files exceed Git comfort.
- User opens app on two devices simultaneously.

Solution:

- Warn if another device has active session.
- Use Git LFS or avoid enormous files.
- Make backup restore obvious.

---

## Module 22: Browser Extension

### Purpose

Whitelist websites during study blocks.

### MVP behavior

- Extension reads a local file or local websocket state from Schols OS.
- If focus block active, block all non-whitelisted sites.
- Show blocked page with current task and timer.
- Allow emergency unlock with reason.

### Whitelist categories

- Always allowed.
- Allowed only during AI handoff.
- Allowed only during research block.
- Blocked always.

### Edge cases

- User changes browser.
- Extension disabled.
- Local server unavailable.
- Legit academic site blocked.

Solution:

- Extension is helpful, not sole defense.
- Weekly audit logs bypasses.

---

## 8. Full 12-Hour Study Day Walkthrough

Important: a 12-hour study day should not mean 12 hours of pure peak cognition. It means a 12-hour campaign window with deep work, breaks, marking, admin, lower-intensity salvage, and review.

### 08:00 to 08:20 — Boot sequence

App opens to dashboard.

Checklist:

- Phone away.
- Water ready.
- Desk clear.
- Browser closed.
- Today’s weakest paper visible.

App shows:

```text
Today’s mission:
Protect Paper 3 floor.
Minimum outputs:
1. One circuit timed attempt.
2. One digital logic drill set.
3. One error-ledger cleanup.
4. One Paper 2 mechanics maintenance problem.
```

### 08:20 to 08:45 — Morning Kill Test

Mode: Flash Drill.

Tasks:

- 10 formula/definition recall cards.
- 5 classification cards.
- 2 derivation first-step prompts.

Output:

- Pass/fail/shaky logged.
- Failed cards go to high-frequency queue.

### 08:45 to 10:45 — Deep Block 1

Mode: Kill-Zone.

Task:

- Timed Paper 3 question.

Subtasks:

1. Read and classify question.
2. Draw setup.
3. Solve.
4. Check.
5. Upload attempt.
6. Score.
7. Log errors.

End result:

- Attempt saved.
- Score recorded.
- Errors created.
- Reattempt scheduled.

### 10:45 to 11:15 — Break

Rules:

- No infinite phone scroll.
- Food/walk/water.
- App break timer visible.

### 11:15 to 12:45 — Drill Block

Mode: Paper 3 repair.

Generated from errors:

- 3 smaller circuit theorem drills.
- 10 Boolean/K-map flash drills.
- 1 corrected solution rewrite.

### 12:45 to 13:45 — Meal + reset

App shows next block preview but does not demand work.

### 13:45 to 15:45 — Deep Block 2

Mode: Paper 2 mechanics.

Task:

- One statics / mechanics problem.

Output:

- Full exam-script attempt.
- FBD screenshot/scan.
- Error log.

### 15:45 to 16:15 — Break

Movement break.

### 16:15 to 17:30 — Founding Document Block

Mode: Learn / consolidate.

Task:

- Build or improve one Founding Doc using external AI output.

Rules:

- AI is outside app.
- App generates bundle.
- User pastes output back into founding doc.
- Must link at least three source questions.

### 17:30 to 18:30 — Dinner / gym / walk

No fake study.

### 18:30 to 20:00 — Paper 1 maintenance

Mode: Drill.

Task:

- ODE / matrices / calculus reps.

Output:

- 5 to 10 smaller reps.
- Errorless streak if possible.

### 20:00 to 20:30 — Error Ledger Review

Mode: Debugger.

Task:

- Resolve or schedule top errors.
- Pick tomorrow’s first target.

### 20:30 to 21:00 — Shutdown

App asks:

1. What did you complete?
2. What avoided you?
3. What is tomorrow’s first block?
4. Any sync needed?

End state:

- Sync.
- Backup.
- Dashboard ready for tomorrow.

---

## 9. MVP Build Plan

### 9.1 One-day coding-agent MVP

Build only what creates the loop:

1. Workspace setup.
2. SQLite schema.
3. Material import.
4. Question bank.
5. Topic nodes.
6. Timer with subtasks.
7. Attempt logger.
8. Error ledger.
9. Basic dashboard.
10. JSON/CSV import/export.

Do not build yet:

- Browser extension.
- Advanced gamification.
- Full sync automation.
- Fancy graph visualizer.
- Audio recall.
- C++ addon backend.
- Overbuilt achievement system.

### 9.2 MVP screens

1. Dashboard.
2. Materials.
3. Questions.
4. Question detail.
5. Timer/session.
6. Attempt review.
7. Error ledger.
8. Topic matrix.
9. Founding docs.
10. Settings/import/export.

### 9.3 MVP success criteria

The MVP is successful if you can:

- Import 20 questions.
- Start a timed attempt.
- Upload or describe your answer.
- Score it.
- Log errors.
- See reattempt queue.
- Start tomorrow from dashboard without thinking.

### 9.4 Phase 2

- Git sync.
- Better dashboards.
- Flash drills.
- Founding doc templates.
- AI handoff bundles.
- Weekly audit.

### 9.5 Phase 3

- Browser extension.
- Advanced gamification.
- Exam simulator.
- Dependency graph.
- Robust conflict resolver.

---

## 10. Coding Agent Prompt

Use this as the starting prompt for a coding agent:

```text
Build an Electron + React + TypeScript desktop app called Schols OS.

Purpose:
A local-first study command centre for high-stakes scholarship exam preparation. It must not include AI APIs. It stores papers, questions, topic nodes, timed attempts, subtasks, errors, founding documents, and study sessions.

Core requirements:
1. Local workspace folder with SQLite database.
2. Import questions from CSV.
3. CRUD for papers, questions, topic nodes, attempts, errors, sessions, subtasks, and founding docs.
4. Dashboard showing today’s next action, weakest paper, overdue errors, and recent attempts.
5. Timer screen with countdown and subtask split timing.
6. Attempt logger linked to a question.
7. Error ledger with taxonomy and resolution status.
8. Founding document Markdown editor linked to topic nodes.
9. Export AI handoff bundle as Markdown/clipboard text, but do not call any AI service.
10. Basic import/export backup as JSON.

Stack:
Electron, React, TypeScript, Vite, Tailwind, SQLite via better-sqlite3, Zustand for UI state.

Design:
Clean, modern, minimal, colourful only for progress and feedback. ADHD-spec: next action always obvious, large buttons, low friction, no clutter.

Data safety:
Every write should be persisted immediately. Timer state must survive app close/crash. Create daily backup JSON snapshots.

Deliverables:
- Working app.
- Database migrations.
- Seed data examples.
- README with setup instructions.
- CSV templates for importing papers/questions/topics.
```

---

## 11. CSV Templates

### `papers.csv`

```csv
name,paper_number,year,duration_minutes,notes
Engineering Scholarship Paper I 2024,1,2024,180,
Engineering Scholarship Paper II 2024,2,2024,180,
Engineering Scholarship Paper III 2024,3,2024,180,
```

### `questions.csv`

```csv
year,paper_number,question_number,subquestion,page_start,page_end,raw_text,marks_available,estimated_minutes,topic_tags,difficulty,schols_twist
2024,1,1,a,1,1,"Question text here",20,25,"ODE;Calculus",3,"Requires recognizing substitution"
```

### `topics.csv`

```csv
paper_number,module_code,topic_name,parent_topic,topic_type,roi_score,roteability_score,friction_score,mastery_standard,target_reps
1,Maths,First-order ODEs,Differential Equations,problem_type,9,10,2,five_second,50
2,Mechanics,Free Body Diagrams,Statics,problem_type,10,7,5,timed_question,40
3,Electronics,Karnaugh Maps,Digital Logic,problem_type,10,10,1,five_second,60
```

### `drills.csv`

```csv
topic_name,drill_type,prompt,answer,target_seconds
Karnaugh Maps,flash,"What is the goal of K-map grouping?","Create largest valid power-of-two groups to simplify Boolean expression",5
```

---

## 12. Confidence Assessment

### 12.1 Can you be confident?

Yes, but only conditionally.

You can be confident in the **process** if:

- You stop treating planning as progress.
- You build the MVP fast and stop there.
- You import materials quickly.
- You attempt questions daily.
- You log errors brutally.
- You protect your weakest paper.
- You use external AI as a marking/explanation assistant, not as a replacement for attempts.

You should not be confident if:

- The app becomes a two-week design project.
- You spend more time making dashboards than doing questions.
- You avoid Paper 3 because it feels bad.
- You count reading as mastery.
- You do not simulate exam pressure.
- You let the weakest paper stay weak.

### 12.2 The real win condition

The app should make it nearly impossible to lie to yourself.

A good day is not:

> “I studied 12 hours.”

A good day is:

> “I attempted 4 questions, marked them, found 7 errors, resolved 2 old errors, improved Paper 3 floor risk, and know tomorrow’s first task.”

### 12.3 Final rule

Build the system only to the point where it creates reps.

Then stop building.

The work is the reps.

