# Schols OS Coding Agent Pack

## Behavioural, Workflow, Procedural, Input/Output, and Linear-Inspired Product Specification

**Version:** 1.0  
**Product:** Schols OS / The Ghost  
**Target platform:** Desktop-first Electron app  
**Core stack:** Electron + React + TypeScript + SQLite + local filesystem + optional Git sync  
**Primary user:** David Afolabi, Engineering student preparing for Trinity Engineering Schols  
**Core design reference:** Linear-style issue tracking, command menu, sidebar hierarchy, fast list/detail navigation, filtered views, cycles, triage, and keyboard-first workflows  
**Important constraint:** No AI inside the app. The app can prepare handoff bundles for ChatGPT, Gemini, Claude, NotebookLM, etc., but it must not call AI APIs.

---

# 0. Read This First: What You Are Building

You are building a **Linear-inspired study operating system** for high-stakes exam preparation.

It should feel like Linear, but the objects are not product issues. The objects are:

- papers,
- questions,
- topic nodes,
- attempts,
- errors,
- derivations,
- founding documents,
- drills,
- timed sessions,
- exam simulations,
- analytics,
- and weekly audits.

The user does not want a generic Notion clone, notes app, flashcard app, or calendar. The user wants a **fast, obsessive, local-first exam execution machine**.

The app should answer this question every time it opens:

> **What exact action should I do next to increase my probability of clearing Schols?**

The behavioural model is:

```text
Collect source material
    -> extract questions
    -> classify/tag questions
    -> build topic founding docs
    -> attempt questions under time
    -> mark brutally
    -> log errors
    -> schedule reattempts
    -> simulate papers
    -> improve weakest paper floor
```

The main product risk is overbuilding. The app must create **reps**, not become a procrastination project.

---

# 1. Product Constitution

## 1.1 Mission

Schols OS exists to convert a chaotic archive of past papers, tutorials, lecture notes, personal attempts, AI feedback, and error logs into a **closed-loop study execution system**.

The app must reduce decision fatigue, protect the weakest paper, surface exact next actions, and create a permanent evidence trail of study outputs.

## 1.2 Anti-mission

The app must not become:

- a generic file manager,
- an AI chatbot,
- a pretty dashboard with no action loop,
- a dumping ground for unprocessed PDFs,
- a calendar without attempts,
- or a system that rewards hours more than output.

## 1.3 Core product principles

1. **Next action is always visible.**
2. **Every task must produce an output.**
3. **No vague tasks.** Never show “study maths.” Show “Attempt 2022 Paper 1 Q3(a), timed 18m.”
4. **Errors are first-class objects.** The app exists to expose and resolve errors.
5. **Weakest paper drives priority.** Optimise the floor before optimising the average.
6. **Local-first.** Study cannot depend on internet availability.
7. **No AI in-app.** AI is an external assistant. Schols OS prepares bundles and imports results manually.
8. **ADHD-spec interaction.** Reduce ambiguity, friction, and drift.
9. **Keyboard-first.** Any common action should be available through command menu and shortcuts.
10. **Linear-inspired mental model.** Everything important behaves like an issue: status, priority, tags, linked project/topic, activity log, comments/notes, and transitions.

## 1.4 Non-negotiable behaviours

- Timer state must survive app crash, sleep, or close.
- Every attempt must be linkable to a question.
- Every error must be linkable to an attempt and topic.
- Every question must have a status.
- Every topic must have a confidence/mastery state.
- Every import must be reversible or backed up.
- Every sync must be safe.
- Manual correction must always be possible.
- The app should never trap the user dangerously in focus mode.
- Emergency unlocks are allowed but logged.

---

# 2. Linear-Inspired Product Model

## 2.1 Linear concept translation

Use Linear’s product logic as the design skeleton.

| Linear concept | Schols OS equivalent | Purpose |
|---|---|---|
| Workspace | Schols Workspace | One local study system/root folder |
| Team | Paper / Domain | Paper 1, Paper 2, Paper 3, Admin |
| Issue | Study Object | Question, Error, Drill, Derivation, Task |
| Project | Study Campaign | e.g. “Paper 3 Floor Rescue”, “Mechanics Rigour Pass” |
| Initiative | Arc / Macro Goal | e.g. “Arc 1 Rigour”, “Arc 2 Monk Summer” |
| Cycle | Study Sprint | Weekly or 2-week execution window |
| Backlog | Unprocessed Bank | Questions/topics not yet scheduled |
| Triage | Intake Queue | Imported questions/materials needing classification |
| View | Filtered Work Queue | e.g. “Due Today”, “Paper 3 Errors”, “Kill-Ready” |
| Label | Tag | Topic, technique, error type, source, priority |
| Priority | Exam risk / ROI | P0 award-killer through P4 low priority |
| Status | Study state | Triage, Backlog, Ready, Active, Blocked, Done, Mastered |
| Estimate | Target time / difficulty | Expected minutes or cognitive load |
| Command menu | Universal action launcher | Create, jump, filter, start timer, log error |

## 2.2 Required app layout

The app layout should be strongly Linear-inspired:

```text
┌──────────────────────────────────────────────────────────────┐
│ Top command/search bar                                        │
├───────────────┬────────────────────────────┬─────────────────┤
│ Left sidebar  │ Main list / board / graph   │ Detail pane      │
│               │                            │                 │
│ Workspace     │ Filterable objects          │ Selected object  │
│ Inbox         │ Keyboard navigable rows     │ metadata/actions │
│ My Day        │                            │ activity/logs    │
│ Papers        │                            │                 │
│ Cycles        │                            │                 │
│ Views         │                            │                 │
│ Projects      │                            │                 │
│ Analytics     │                            │                 │
└───────────────┴────────────────────────────┴─────────────────┘
```

## 2.3 Sidebar structure

Recommended left sidebar:

```text
Schols OS

Inbox / Triage
My Day
Now Playing

Papers
  Paper 1: Maths + CS
  Paper 2: Mechanics + Materials
  Paper 3: Electronics + Instrumentation

Cycles
  Current Week
  Next Week
  Archive

Projects
  Paper 3 Floor Rescue
  Mechanics Rigour Pass
  ODE Automaticity
  Full Paper Simulation Build-up

Views
  Due Today
  Award Killers
  Reattempt Queue
  Unmarked Attempts
  Speed Risks
  Weakest Paper
  Salvage Tasks
  Kill-Ready Questions
  Founding Docs Missing

Vault
  Materials
  Questions
  Topic Nodes
  Founding Docs
  Derivations
  Drill Bank

Review
  Error Ledger
  Analytics
  Weekly Audit

Settings
  Import / Export
  Sync
  Focus Rules
```

## 2.4 Main list behaviour

Lists should behave like Linear issue lists:

- Dense rows.
- Keyboard navigation.
- Quick filters.
- Sort by priority, due date, status, paper, topic, difficulty, score, time overrun.
- Inline status changes.
- Multi-select bulk actions.
- Row opens detail pane.
- Detail pane does not destroy list context.
- Activity log visible at bottom of detail pane.

## 2.5 Detail pane standard

Every main object should open in a detail pane with a consistent structure:

```text
Title
ID / Type / Status / Priority
Primary actions
Metadata grid
Description / content
Linked objects
Activity log
```

For example, a Question detail pane:

```text
2022 Paper 3 Q2(b) — Thevenin Equivalent
SCH-Q-2022-P3-Q2B
Status: Reattempt Due
Priority: P0 Award Killer

Actions:
Start timed attempt | Mark attempt | Export AI bundle | Attach scan | Create drill

Metadata:
Paper: 3
Topic: Circuit Theorems
Technique: Thevenin / Norton
Difficulty: 4
Best score: 9/20
Best time: 34m / target 22m
Errors: 3 unresolved
Next due: Tomorrow

Question text
PDF preview / linked page
Attempts
Errors
Activity
```

## 2.6 Command menu

Keyboard shortcut: `Cmd/Ctrl + K`.

Command menu must support:

- Create question.
- Create topic.
- Create error.
- Create attempt.
- Start timer.
- Start salvage mode.
- Start full simulation.
- Go to My Day.
- Go to Paper 3.
- Filter current view.
- Export AI bundle.
- Import CSV.
- Sync now.
- Backup now.
- Emergency unlock.

Command menu should rank results by:

1. Current context.
2. Due today.
3. Weakest paper.
4. Recently opened.
5. Exact text match.

---

# 3. Object Model and Status Systems

## 3.1 Universal object fields

Every major object should have these fields:

```ts
type BaseEntity = {
  id: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
  title: string;
  description?: string | null;
  status: string;
  priority?: 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
  labels?: string[];
  activityLog?: ActivityEvent[];
};
```

## 3.2 Priority definitions

Use priority like Linear, but exam-risk optimised.

| Priority | Meaning | Example |
|---|---|---|
| P0 | Award-killer | Paper below floor, repeated fatal error, core topic failing |
| P1 | High ROI / likely | Frequent topic, high marks, weak confidence |
| P2 | Normal | Useful but not urgent |
| P3 | Maintenance | Already decent, needs occasional reps |
| P4 | Low ROI | Niche, optional, only after core is safe |

## 3.3 Status model for questions

```text
Triage
  -> Backlog
  -> Ready
  -> Active
  -> Attempted
  -> Marked
  -> Reattempt Due
  -> Kill Ready
  -> Mastered
  -> Archived
```

Definitions:

- **Triage:** imported but not cleaned/tagged.
- **Backlog:** valid question, not scheduled.
- **Ready:** clean, tagged, can be attempted.
- **Active:** scheduled in current cycle/day.
- **Attempted:** attempted but not marked.
- **Marked:** scored and reviewed.
- **Reattempt Due:** failed or weak enough to require another attempt.
- **Kill Ready:** sufficient practice; ready for unseen/full paper testing.
- **Mastered:** passed under timed conditions without major errors.
- **Archived:** no longer active, but retained.

## 3.4 Status model for attempts

```text
Planned
  -> Running
  -> Submitted
  -> Marking
  -> Marked
  -> Reviewed
  -> Superseded
```

Attempt contamination flags:

- `usedNotes`
- `peekedSolution`
- `interrupted`
- `manualTimeAdjusted`
- `aiMarked`
- `selfMarked`
- `partialAttempt`

## 3.5 Status model for errors

```text
Open
  -> Patch Planned
  -> Patch In Progress
  -> Retest Due
  -> Resolved
  -> Recurring
  -> Archived
```

Rules:

- An error cannot become Resolved just because the user understands it.
- It becomes Resolved only after a relevant retest where the error does not recur.

## 3.6 Status model for topic nodes

```text
Locked
  -> Active
  -> Drill Ready
  -> Kill Ready
  -> Passed
  -> Decaying
  -> Retired
```

Definitions:

- **Locked:** not in current study arc or prerequisite missing.
- **Active:** needs learning/drills.
- **Drill Ready:** basics known; needs repetitions.
- **Kill Ready:** can be tested in past-paper format.
- **Passed:** passed timed test.
- **Decaying:** not reviewed recently; confidence dropping.
- **Retired:** low ROI or no longer relevant.

## 3.7 Status model for founding documents

```text
Missing
  -> Draft
  -> Usable
  -> Gold
  -> Needs Repair
```

Definitions:

- **Missing:** no topic document exists.
- **Draft:** rough external AI or personal notes.
- **Usable:** sufficient for study.
- **Gold:** mature, linked to questions/errors/derivations.
- **Needs Repair:** contains mistakes, stale assumptions, missing source links.

---

# 4. Behavioural Rules for the App

## 4.1 Rule: Every block needs an output

A study block cannot be created unless it has at least one required output type:

- Attempt question.
- Mark attempt.
- Log errors.
- Resolve errors.
- Create founding doc.
- Reconstruct derivation.
- Complete flash drill set.
- Complete exam simulation.
- Import and triage material.

Invalid:

```text
Study Paper 3
```

Valid:

```text
Attempt 2021 Paper 3 Q2 under 24 minutes and log every error.
```

## 4.2 Rule: No unprocessed imports

Imported materials enter **Triage**. They do not count as useful until processed.

Processing means:

- file is named,
- type is set,
- paper/year/module is set where possible,
- linked to questions/topics if relevant,
- OCR status known,
- duplicate check complete.

## 4.3 Rule: Attempts matter more than notes

Analytics should heavily weight:

- attempts,
- marked attempts,
- reattempts,
- resolved errors,
- timed scores,
- full paper simulations.

Notes and founding docs are important but should not dominate gamification.

## 4.4 Rule: Weakest paper gets bonus priority

The recommendation engine should apply a multiplier to tasks from the weakest paper.

Example logic:

```ts
priorityScore = baseEpiScore
  + dueDateUrgency
  + unresolvedErrorWeight
  + weakestPaperBonus
  + recencyDecayPenalty
  - alreadyMasteredPenalty;
```

## 4.5 Rule: Speed risk is a first-class failure

If the user solves correctly but too slowly, this is still logged as an error or warning.

Speed risk fields:

- target time,
- actual time,
- percent over target,
- reason,
- suggested drill.

## 4.6 Rule: Do not delete evidence

Deleting attempts/errors/materials should be soft-delete/archive by default.

The user may need historical evidence of what failed.

## 4.7 Rule: Avoid shame spirals

Bad days should trigger Salvage Mode, not app punishment.

The app should say:

```text
Today is a salvage day. Complete one low-friction output to keep the chain alive.
```

Not:

```text
You failed.
```

## 4.8 Rule: Focus mode must be safe

Hard/Nuclear focus modes should be logged and hard to casually bypass, but never unsafe.

Emergency unlock must exist.

Emergency unlock requires:

- reason,
- timestamp,
- block affected,
- optional reflection.

---

# 5. Core Workflows

## 5.1 Workflow: First-run setup

### Goal

Create a working local-first study workspace.

### Steps

1. User launches app.
2. App asks to create or open workspace.
3. User chooses root folder.
4. App creates folder structure.
5. App creates SQLite database.
6. App creates default papers/domains.
7. App imports seed statuses, labels, priorities.
8. App asks weakest paper.
9. App asks target daily minimum.
10. App lands on empty-but-guided dashboard.

### Required output

- Workspace folder.
- Database.
- Default config.
- Empty views.
- Setup checklist.

### Edge cases

- Folder permission denied.
- Workspace already exists.
- Database creation fails.
- User selects cloud-synced folder.
- User selects Program Files or protected directory.

### Procedural handling

- If protected directory: show warning and ask user to choose Documents or dedicated dev folder.
- If existing workspace: offer Open, Repair, or Backup + Migrate.

---

## 5.2 Workflow: Import source materials

### Goal

Bring PDFs, screenshots, OCR text, notes, and solutions into the Materials Vault.

### Inputs

- PDF.
- PNG/JPG.
- Markdown.
- TXT/OCR.
- DOCX exported text if available.
- CSV manifest.

### Steps

1. User drags files into Materials Vault.
2. App computes hash.
3. App checks duplicate.
4. App copies file into workspace.
5. App prompts for source type.
6. App auto-suggests year/paper/module from filename.
7. User confirms metadata.
8. File enters Triage or Ready depending on completeness.

### Output

- SourceDocument record.
- ResourceAttachment record.
- Activity event.

### Edge cases

- Duplicate file.
- Bad filename.
- Multiple papers in one PDF.
- No OCR text.
- Corrupt PDF.
- Image too large.

---

## 5.3 Workflow: Import question bank from CSV

### Goal

Bulk create structured questions.

### Steps

1. User opens Settings > Import > Questions CSV.
2. App validates columns.
3. App previews first 20 rows.
4. App flags missing required fields.
5. User maps columns if needed.
6. App checks duplicates using year + paper + question + subquestion.
7. User chooses Skip / Update / Duplicate for conflicts.
8. App imports questions.
9. Imported questions enter Triage if topic missing, Ready if complete.

### Required CSV columns

```csv
year,paper_number,question_number,subquestion,raw_text
```

### Recommended CSV columns

```csv
year,paper_number,question_number,subquestion,page_start,page_end,raw_text,clean_text,marks_available,estimated_minutes,topic_tags,technique_tags,difficulty,source_document_filename,schols_twist
```

### Output

- Question records.
- Topic link suggestions.
- Import report.

### Import report

```json
{
  "imported": 230,
  "updated": 12,
  "skippedDuplicates": 8,
  "needsTriage": 55,
  "errors": [
    {
      "row": 19,
      "reason": "Missing raw_text"
    }
  ]
}
```

---

## 5.4 Workflow: Triage imported questions

### Goal

Convert raw questions into ready-to-attempt objects.

### Triage queue item shows

- raw question text,
- source document,
- year/paper/question number,
- suggested tags,
- missing fields,
- duplicate candidates.

### Steps

1. Open Inbox/Triage.
2. Select question.
3. Clean title.
4. Assign paper.
5. Assign topic node.
6. Add technique tags.
7. Set difficulty.
8. Set estimated time.
9. Add Schols twist if known.
10. Mark Ready.

### Keyboard actions

- `A`: accept suggestion.
- `T`: add topic.
- `D`: set difficulty.
- `R`: mark ready.
- `S`: skip.
- `M`: merge duplicate.

### Output

Question moves from Triage to Ready.

---

## 5.5 Workflow: Create founding document externally

### Goal

Generate a topic master document using external AI but store and operationalise it in app.

### Steps

1. User opens Topic Node.
2. Clicks “Export Founding Doc Bundle.”
3. App copies bundle to clipboard.
4. User pastes into ChatGPT/Gemini/Claude/NotebookLM.
5. External AI creates Markdown founding document.
6. User pastes Markdown back into app.
7. App stores in `/founding_docs/`.
8. App links source questions and resources.
9. User marks status Draft / Usable / Gold.

### Bundle contents

- Topic title.
- Module/paper mapping.
- Relevant question list.
- Raw question text.
- Existing errors.
- User’s current notes.
- Required output template.

### Output

- FoundingDocument record.
- Markdown file.
- Topic status update.

### Edge cases

- User pastes hallucinated AI output.
- AI omits source mapping.
- Markdown broken.
- LaTeX broken.

### Required behaviour

App should include a checklist:

```text
Before marking Gold:
[ ] Contains first principles
[ ] Contains formula bank
[ ] Contains at least 3 linked questions
[ ] Contains common errors
[ ] Contains exam-script recipe
[ ] Checked for AI hallucinations
```

---

## 5.6 Workflow: Start a timed question attempt

### Goal

Create a timed, evidence-backed attempt.

### Steps

1. User selects question.
2. Clicks Start Attempt.
3. Chooses mode:
   - Learn,
   - Drill,
   - Kill-Zone,
   - Reattempt,
   - Exam Simulation.
4. App sets target time.
5. App displays rules:
   - notes allowed or not,
   - solution peeking allowed or not,
   - calculator allowed or not.
6. Timer starts.
7. User works externally on paper/tablet.
8. Timer ends or user submits.
9. App prompts upload/attach attempt scan or type summary.
10. Attempt enters Submitted.

### Output

- Attempt record.
- Timer log.
- Optional attachment.
- Question status changes to Attempted.

### Edge cases

- User closes app during timer.
- Device sleeps.
- User pauses.
- User abandons.
- User changes question.
- User forgets upload.

### Required behaviour

- Persist timer state every few seconds.
- On reopen, offer:
  - Resume,
  - Submit partial,
  - Mark interrupted,
  - Discard only if no work done.

---

## 5.7 Workflow: Mark an attempt

### Goal

Turn an attempt into scores, errors, and next actions.

### Marking modes

1. Self-mark.
2. Mark with official solution.
3. Mark with external AI feedback.
4. Tutor/peer mark.

### Steps

1. Open unmarked attempt.
2. Enter score.
3. Enter marks available.
4. Mark contamination flags.
5. Identify first wrong line.
6. Add errors.
7. Add next action.
8. Save.

### External AI marking flow

1. Click “Copy AI Marking Bundle.”
2. Paste into external AI.
3. Get feedback.
4. Paste JSON or Markdown feedback into app.
5. App parses if possible.
6. User reviews and confirms.
7. App creates MarkingRecord and ErrorRecords.

### Output

- MarkingRecord.
- ErrorRecords.
- Updated question status.
- Updated topic confidence.
- Updated analytics.

### Edge cases

- No score known.
- AI feedback not structured.
- User disagrees with AI.
- Partial attempt.
- Conceptual answer not markable numerically.

---

## 5.8 Workflow: Log an error

### Goal

Capture exact failure mode.

### Required fields

- Error type.
- Root cause.
- Severity.
- Lost marks estimate.
- Fix action.
- Linked topic.
- Retest due date.

### Error creation UX

Do not allow vague entry only.

If user types “stupid mistake,” app prompts:

```text
Choose the actual failure:
- Sign error
- Algebra slip
- Misread prompt
- Units/dimensions
- Setup/FBD wrong
- Formula recall
- Concept gap
- Time overrun
- Blank/panic
```

### Output

- ErrorRecord.
- Linked fix task.
- Reattempt due date.

---

## 5.9 Workflow: Resolve an error

### Goal

Prove the error has disappeared.

### Steps

1. Open Error Ledger.
2. Select error.
3. Click “Retest.”
4. App suggests related question/drill.
5. User attempts under conditions.
6. User marks attempt.
7. If error does not recur, mark Resolved.
8. If error recurs, increment recurrence count and set Recurring.

### Output

- Error status update.
- Resolution attempt link.
- Topic confidence update.

---

## 5.10 Workflow: Daily planning / My Day

### Goal

Generate today’s exact execution queue.

### Inputs

- due errors,
- weakest paper,
- scheduled cycle tasks,
- upcoming exam target,
- recent performance,
- user capacity,
- salvage state if selected.

### Steps

1. App computes candidate tasks.
2. Sorts by priority score.
3. User sees 3 to 6 blocks.
4. User may drag reorder.
5. User starts first block.

### My Day output

```text
Today
Mission: Protect Paper 3 floor

Block 1: Morning Kill Test — 25m
Block 2: 2020 P3 Q2 Thevenin timed attempt — 50m
Block 3: Mark + error log — 30m
Block 4: Paper 2 FBD maintenance — 60m
Block 5: Paper 1 ODE reps — 45m
Block 6: Shutdown audit — 15m
```

### Edge cases

- User has no tasks.
- Too many overdue tasks.
- User says energy low.
- User has work/college commitments.

Solution:

- Generate Normal Day and Salvage Day options.

---

## 5.11 Workflow: Salvage Mode

### Goal

Prevent zero days during burnout, overwhelm, or ADHD drift.

### Trigger

User clicks “Salvage Mode” or misses planned blocks.

### Salvage task rules

Tasks must be:

- small,
- clear,
- finite,
- low-friction,
- linked to real progress.

### Example salvage plan

```text
1. Review 5 open errors — 10m
2. Do 10 formula cards — 10m
3. Rewrite one corrected solution — 20m
4. Sync and plan tomorrow’s first task — 5m
```

### Output

- Salvage streak preserved.
- Lower XP.
- Weekly report logs salvage usage.

---

## 5.12 Workflow: Weekly audit

### Goal

Convert the week’s data into next-week priorities.

### Steps

1. App summarises attempts.
2. App summarises scores by paper.
3. App identifies weakest paper.
4. App identifies top recurring errors.
5. App identifies topics with decay.
6. App proposes next cycle.
7. User accepts/edits.

### Output report

```markdown
# Weekly Audit

## Score trend
Paper 1: 62 -> 68
Paper 2: 58 -> 64
Paper 3: 41 -> 47

## Floor risk
Paper 3 remains award-killer.

## Top errors
1. Circuit setup / wrong equivalent resistance
2. Time overrun
3. Formula recall under pressure

## Next week focus
1. Paper 3 circuits, 5 attempts
2. Digital logic, 60 drills
3. Mechanics maintenance, 3 attempts
```

---

## 5.13 Workflow: Full exam simulation

### Goal

Train actual exam endurance and paper selection.

### Steps

1. Choose paper.
2. Choose simulation type:
   - full 180m,
   - 126m speed run,
   - half paper,
   - mixed custom.
3. Select questions.
4. Start simulation.
5. Timer runs with per-question pacing.
6. User submits.
7. Mark.
8. App generates simulation report.

### Simulation report

- total score,
- score by question,
- time by question,
- marks per minute,
- errors,
- skipped questions,
- floor pass/fail estimate,
- reattempt queue.

### Edge cases

- User has seen questions before.
- User chooses impossible number of questions.
- User abandons.
- User takes break.

---

# 6. Inputs and Import Contracts

## 6.1 Input philosophy

Inputs should be easy to bulk import and easy to manually correct.

Supported inputs:

- CSV for bulk structured data.
- JSON for backups, AI feedback, and complex imports.
- Markdown for founding documents and notes.
- PDF for source papers/materials.
- PNG/JPG for diagrams, screenshots, handwritten scans.
- TXT for OCR/plain text.

## 6.2 Folder-based imports

User can drag a folder into Materials Vault.

App recursively scans:

- PDFs,
- images,
- markdown,
- text,
- CSV.

App creates import preview and asks user to confirm.

## 6.3 CSV schema: papers

File: `papers.csv`

```csv
paper_id,name,paper_number,year,duration_minutes,source_type,notes
PAPER-2024-1,Engineering Scholarship Paper I 2024,1,2024,180,schols,
PAPER-2024-2,Engineering Scholarship Paper II 2024,2,2024,180,schols,
```

Required:

- `name`
- `paper_number`
- `year`

Optional:

- `paper_id`
- `duration_minutes`
- `source_type`
- `notes`

## 6.4 CSV schema: source documents

File: `source_documents.csv`

```csv
source_document_id,title,doc_type,paper_number,year,module_code,file_path,ocr_status,page_count,notes
SRC-001,2024 Engineering Schols Paper II,past_paper,2,2024,,materials/papers/2024_paper_2.pdf,complete,12,
```

`doc_type` enum:

- past_paper
- tutorial
- lecture_note
- assignment
- solution
- marking_scheme
- handbook
- syllabus
- textbook_extract
- ai_output
- other

## 6.5 CSV schema: questions

File: `questions.csv`

```csv
question_id,year,paper_number,question_number,subquestion,page_start,page_end,raw_text,clean_text,marks_available,estimated_minutes,topic_tags,technique_tags,difficulty,source_document_id,schols_twist,status
Q-2024-P2-03A,2024,2,3,a,4,4,"raw question text","clean question text",20,25,"Statics;Beams","FBD;Moments",4,SRC-001,"Non-obvious reaction geometry",Ready
```

Required:

- `year`
- `paper_number`
- `question_number`
- `raw_text` or `clean_text`

Recommended:

- `subquestion`
- `page_start`
- `page_end`
- `marks_available`
- `estimated_minutes`
- `topic_tags`
- `technique_tags`
- `difficulty`
- `source_document_id`
- `schols_twist`

## 6.6 CSV schema: topic nodes

File: `topics.csv`

```csv
topic_id,paper_number,module_code,topic_name,parent_topic,topic_type,roi_score,roteability_score,friction_score,mastery_standard,target_reps,status
TOP-P3-CIR-001,3,1E6,Thevenin Equivalent,Circuit Theorems,problem_type,10,7,4,timed_question,40,Active
```

`topic_type` enum:

- formula
- derivation
- algorithm
- concept
- problem_type
- proof
- fbd
- circuit_model
- experiment
- data_analysis

`mastery_standard` enum:

- five_second
- blank_page
- timed_question
- architecture
- conceptual_explain
- full_exam

## 6.7 CSV schema: drills

File: `drills.csv`

```csv
drill_id,topic_id,drill_type,prompt,answer,target_seconds,difficulty,tags
DRILL-001,TOP-P3-CIR-001,flash,"State Thevenin theorem","Any linear network can be replaced by a voltage source in series with an equivalent resistance",5,2,"circuits;thevenin"
```

## 6.8 CSV schema: attempts

File: `attempts.csv`

```csv
attempt_id,question_id,session_id,attempt_number,mode,started_at,ended_at,duration_seconds,time_target_seconds,score_raw,score_percent,used_notes,peeked_solution,completed,reflection_short,next_action
ATT-001,Q-2024-P2-03A,SES-001,1,kill_zone,2026-05-04T09:00:00,2026-05-04T09:27:00,1620,1500,12,60,false,false,true,"FBD setup wrong","Do 3 support reaction drills"
```

## 6.9 CSV schema: errors

File: `errors.csv`

```csv
error_id,attempt_id,question_id,topic_id,error_type,error_subtype,severity,root_cause,lost_marks_estimate,fix_action,status,retest_due_at
ERR-001,ATT-001,Q-2024-P2-03A,TOP-P2-STAT-001,setup_failure,FBD_missing_force,award_killer,"Ignored horizontal reaction at pin",5,"Do 3 pin support reaction drills",Open,2026-05-06
```

## 6.10 JSON schema: full backup

File: `backup_YYYY-MM-DD.json`

```json
{
  "schemaVersion": "1.0.0",
  "exportedAt": "2026-05-04T22:30:00Z",
  "workspace": {
    "id": "workspace-main",
    "name": "Schols OS Workspace"
  },
  "tables": {
    "papers": [],
    "sourceDocuments": [],
    "questions": [],
    "topicNodes": [],
    "attempts": [],
    "errors": [],
    "sessions": [],
    "blocks": [],
    "subtasks": [],
    "foundingDocuments": [],
    "drillItems": [],
    "labels": [],
    "activityEvents": []
  },
  "attachmentsManifest": []
}
```

## 6.11 JSON schema: external AI marking import

File or pasted text: `ai_marking_feedback.json`

```json
{
  "questionId": "Q-2024-P2-03A",
  "attemptId": "ATT-001",
  "scoreRaw": 12,
  "marksAvailable": 20,
  "scorePercent": 60,
  "firstWrongLine": "Moment equation about A omitted horizontal reaction effect",
  "summary": "The method was mostly correct but the FBD setup missed a support reaction.",
  "errors": [
    {
      "errorType": "setup_failure",
      "errorSubtype": "FBD_missing_force",
      "severity": "award_killer",
      "rootCause": "Ignored horizontal reaction component at pin support",
      "lostMarksEstimate": 5,
      "fixAction": "Complete 3 pin-support FBD drills and reattempt a similar beam question in 48 hours"
    }
  ],
  "correctedSolutionMarkdown": "...",
  "nextAction": "Reattempt related support reaction question"
}
```

## 6.12 Markdown schema: founding document

```markdown
---
topic_id: TOP-P3-CIR-001
status: usable
created_from: ai_handoff
last_reviewed: 2026-05-04
---

# Thevenin Equivalent

## 1. What this topic is really about

## 2. First principles

## 3. Core formulas

## 4. Standard exam-script method

## 5. Question archetypes

## 6. Common traps

## 7. Past-paper map

## 8. Error history

## 9. Kill-test standard
```

---

# 7. Outputs and Export Contracts

## 7.1 Output categories

The app must generate these outputs:

1. Daily plan.
2. Timed attempt record.
3. Marking report.
4. Error ledger.
5. Reattempt queue.
6. Exam simulation report.
7. Weekly audit.
8. Analytics dashboards.
9. AI handoff bundles.
10. CSV exports.
11. JSON backups.
12. Printable/PDF-style summaries later if needed.

## 7.2 Output: Daily plan

```json
{
  "date": "2026-05-04",
  "mission": "Protect Paper 3 floor",
  "blocks": [
    {
      "title": "Morning Kill Test",
      "type": "drill",
      "targetMinutes": 25,
      "linkedPaper": 3,
      "requiredOutput": "Complete 15 flash drills"
    },
    {
      "title": "Timed Thevenin Attempt",
      "type": "kill_zone",
      "targetMinutes": 50,
      "linkedQuestionId": "Q-2021-P3-02",
      "requiredOutput": "Submit attempt and log errors"
    }
  ]
}
```

## 7.3 Output: AI handoff bundle

Markdown copied to clipboard:

```markdown
# AI Marking Bundle

## Question Metadata
- ID: Q-2024-P2-03A
- Paper: 2
- Year: 2024
- Topic: Statics / Beam Reactions
- Difficulty: 4
- Target time: 25 minutes

## Question Text
...

## My Attempt
...

## Marking Request
Mark brutally. Return:
1. Score out of available marks.
2. First wrong line.
3. Exact marks lost.
4. Error taxonomy.
5. Correct exam-script solution.
6. Minimal drill to prevent recurrence.
7. JSON block matching the Schols OS import schema.
```

## 7.4 Output: Attempt report

```markdown
# Attempt Report

Question: 2024 Paper 2 Q3(a)
Mode: Kill-Zone
Score: 12/20 = 60%
Time: 27m 00s / target 25m
Status: Reattempt Due

## Main issue
FBD setup failure.

## Errors logged
1. Missing horizontal reaction at pin support — 5 marks lost.
2. Speed overrun — 2 minutes over target.

## Next action
Do three pin-support reaction drills, then reattempt related question in 48 hours.
```

## 7.5 Output: Exam simulation report

```json
{
  "simulationId": "SIM-001",
  "paperNumber": 3,
  "durationSeconds": 7560,
  "targetSeconds": 7560,
  "scorePercent": 48,
  "floorStatus": "below_floor",
  "questionResults": [
    {
      "questionId": "Q-2020-P3-01",
      "scoreRaw": 14,
      "marksAvailable": 20,
      "durationSeconds": 1320,
      "status": "pass"
    }
  ],
  "topErrors": [
    "circuit_setup_failure",
    "time_overrun",
    "formula_recall_failure"
  ],
  "recommendedNextCycle": [
    "Paper 3 Circuit Theorems",
    "Paper 3 Digital Logic",
    "Paper 1 ODE maintenance"
  ]
}
```

## 7.6 Output: Weekly audit

Markdown + JSON export.

Required sections:

- Summary.
- Attempts completed.
- Marked attempts.
- Hours by mode.
- Score trend by paper.
- Weakest paper.
- Top recurring errors.
- Reattempts due.
- Founding docs created.
- Next week plan.

## 7.7 Output: Analytics dashboard

Must display:

- Focus hours.
- Attempts completed.
- Marked attempts.
- Unmarked attempts.
- Average score by paper.
- Latest score by paper.
- Estimated floor risk.
- Errors opened vs resolved.
- Error recurrence chart.
- Time overrun frequency.
- Question throughput.
- Topic mastery heatmap.
- Streaks.
- Salvage mode usage.

---

# 8. Database Schema Draft

Use SQLite.

## 8.1 Tables

### `papers`

```sql
CREATE TABLE papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_number INTEGER NOT NULL,
  year INTEGER,
  duration_minutes INTEGER DEFAULT 180,
  source_type TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### `source_documents`

```sql
CREATE TABLE source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  paper_id TEXT,
  paper_number INTEGER,
  year INTEGER,
  module_code TEXT,
  file_path TEXT NOT NULL,
  hash TEXT NOT NULL,
  ocr_status TEXT DEFAULT 'not_started',
  page_count INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);
```

### `topic_nodes`

```sql
CREATE TABLE topic_nodes (
  id TEXT PRIMARY KEY,
  paper_number INTEGER,
  module_code TEXT,
  topic_name TEXT NOT NULL,
  parent_topic_id TEXT,
  topic_type TEXT NOT NULL,
  roi_score INTEGER DEFAULT 5,
  roteability_score INTEGER DEFAULT 5,
  friction_score INTEGER DEFAULT 5,
  epi_score REAL DEFAULT 0,
  mastery_standard TEXT,
  target_reps INTEGER DEFAULT 0,
  current_reps INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Active',
  confidence INTEGER DEFAULT 1,
  last_attempted_at TEXT,
  next_due_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (parent_topic_id) REFERENCES topic_nodes(id)
);
```

### `questions`

```sql
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT,
  source_document_id TEXT,
  year INTEGER,
  paper_number INTEGER NOT NULL,
  question_number TEXT NOT NULL,
  subquestion TEXT,
  page_start INTEGER,
  page_end INTEGER,
  raw_text TEXT,
  clean_text TEXT,
  marks_available REAL,
  estimated_minutes INTEGER,
  difficulty INTEGER DEFAULT 3,
  schols_twist TEXT,
  primary_topic_id TEXT,
  status TEXT DEFAULT 'Triage',
  is_unseen_reserved INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id),
  FOREIGN KEY (source_document_id) REFERENCES source_documents(id),
  FOREIGN KEY (primary_topic_id) REFERENCES topic_nodes(id)
);
```

### `labels`

```sql
CREATE TABLE labels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT,
  label_type TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### `question_labels`

```sql
CREATE TABLE question_labels (
  question_id TEXT NOT NULL,
  label_id TEXT NOT NULL,
  PRIMARY KEY (question_id, label_id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (label_id) REFERENCES labels(id)
);
```

### `attempts`

```sql
CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL,
  session_id TEXT,
  attempt_number INTEGER DEFAULT 1,
  mode TEXT NOT NULL,
  status TEXT DEFAULT 'Planned',
  started_at TEXT,
  ended_at TEXT,
  duration_seconds INTEGER,
  time_target_seconds INTEGER,
  score_raw REAL,
  marks_available REAL,
  score_percent REAL,
  confidence_before INTEGER,
  confidence_after INTEGER,
  used_notes INTEGER DEFAULT 0,
  peeked_solution INTEGER DEFAULT 0,
  completed INTEGER DEFAULT 0,
  interrupted INTEGER DEFAULT 0,
  manual_time_adjusted INTEGER DEFAULT 0,
  attachment_id TEXT,
  reflection_short TEXT,
  next_action TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

### `errors`

```sql
CREATE TABLE errors (
  id TEXT PRIMARY KEY,
  attempt_id TEXT,
  question_id TEXT,
  topic_node_id TEXT,
  error_type TEXT NOT NULL,
  error_subtype TEXT,
  severity TEXT DEFAULT 'medium',
  root_cause TEXT NOT NULL,
  lost_marks_estimate REAL,
  fix_action TEXT,
  status TEXT DEFAULT 'Open',
  retest_due_at TEXT,
  resolved_at TEXT,
  resolution_attempt_id TEXT,
  recurrence_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (attempt_id) REFERENCES attempts(id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (topic_node_id) REFERENCES topic_nodes(id),
  FOREIGN KEY (resolution_attempt_id) REFERENCES attempts(id)
);
```

### `sessions`

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  session_type TEXT,
  planned_duration_minutes INTEGER,
  actual_duration_minutes INTEGER,
  focus_score INTEGER,
  energy_start INTEGER,
  energy_end INTEGER,
  phone_status TEXT,
  browser_status TEXT,
  summary TEXT,
  xp_earned INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### `blocks`

```sql
CREATE TABLE blocks (
  id TEXT PRIMARY KEY,
  session_id TEXT,
  title TEXT NOT NULL,
  block_type TEXT NOT NULL,
  planned_start TEXT,
  planned_end TEXT,
  actual_start TEXT,
  actual_end TEXT,
  timer_mode TEXT,
  hard_stop INTEGER DEFAULT 0,
  completed INTEGER DEFAULT 0,
  interrupted INTEGER DEFAULT 0,
  interruption_reason TEXT,
  linked_question_id TEXT,
  linked_topic_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES sessions(id),
  FOREIGN KEY (linked_question_id) REFERENCES questions(id),
  FOREIGN KEY (linked_topic_id) REFERENCES topic_nodes(id)
);
```

### `subtasks`

```sql
CREATE TABLE subtasks (
  id TEXT PRIMARY KEY,
  block_id TEXT NOT NULL,
  title TEXT NOT NULL,
  target_minutes INTEGER,
  actual_seconds INTEGER,
  status TEXT DEFAULT 'queued',
  started_at TEXT,
  completed_at TEXT,
  linked_question_id TEXT,
  linked_topic_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (block_id) REFERENCES blocks(id),
  FOREIGN KEY (linked_question_id) REFERENCES questions(id),
  FOREIGN KEY (linked_topic_id) REFERENCES topic_nodes(id)
);
```

### `founding_documents`

```sql
CREATE TABLE founding_documents (
  id TEXT PRIMARY KEY,
  topic_node_id TEXT NOT NULL,
  title TEXT NOT NULL,
  markdown_path TEXT NOT NULL,
  status TEXT DEFAULT 'Draft',
  external_ai_used INTEGER DEFAULT 0,
  quality_score INTEGER DEFAULT 1,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_node_id) REFERENCES topic_nodes(id)
);
```

### `drill_items`

```sql
CREATE TABLE drill_items (
  id TEXT PRIMARY KEY,
  topic_node_id TEXT,
  prompt TEXT NOT NULL,
  answer TEXT NOT NULL,
  format TEXT DEFAULT 'text',
  drill_type TEXT NOT NULL,
  target_seconds INTEGER DEFAULT 5,
  interval_days REAL DEFAULT 1,
  ease_factor REAL DEFAULT 2.5,
  streak INTEGER DEFAULT 0,
  last_result TEXT,
  next_due_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_node_id) REFERENCES topic_nodes(id)
);
```

### `resource_attachments`

```sql
CREATE TABLE resource_attachments (
  id TEXT PRIMARY KEY,
  original_filename TEXT NOT NULL,
  stored_path TEXT NOT NULL,
  mime_type TEXT,
  hash TEXT NOT NULL,
  size_bytes INTEGER,
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### `activity_events`

```sql
CREATE TABLE activity_events (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT,
  created_at TEXT NOT NULL
);
```

---

# 9. Recommendation Engine Rules

## 9.1 Task score formula

Each possible task gets a score.

```ts
taskScore =
  epiScore * 1.5
  + paperFloorRisk * 2.0
  + unresolvedErrorWeight * 1.8
  + dueDateUrgency * 1.2
  + recencyDecay * 1.1
  + speedRiskWeight * 1.0
  + userPinnedBoost * 3.0
  - masteredPenalty * 2.0
  - repeatedTodayPenalty * 0.8;
```

## 9.2 Paper floor risk

Compute per paper:

```ts
paperScoreEstimate = weightedAverage(
  latestTimedAttempts,
  examSimulations,
  topicConfidence,
  unresolvedAwardKillerErrors
);
```

Floor risk:

```ts
floorRisk = max(0, 65 - paperScoreEstimate);
```

The paper with highest floor risk gets priority.

## 9.3 Suggested task types

Depending on issue:

| Condition | Suggested task |
|---|---|
| Open award-killer error | Retest/patch error |
| Topic missing founding doc | Create founding doc bundle |
| High EPI but low reps | Drill block |
| Good accuracy but slow | Speed drill |
| Unmarked attempts | Marking block |
| Few recent timed attempts | Kill-Zone attempt |
| Many low-level failures | Learn/founding doc block |
| Burnout/low energy | Salvage mode |

---

# 10. Analytics Specification

## 10.1 Dashboard metrics

Show only actionable metrics.

Top metrics:

- Today’s planned vs completed outputs.
- Current weakest paper.
- Latest estimated score per paper.
- Attempts completed this week.
- Marked attempts this week.
- Open errors.
- Award-killer errors.
- Reattempts due.
- Focus hours.
- Salvage mode count.

## 10.2 Paper analytics

For each paper:

- score trend,
- attempts count,
- average score,
- latest score,
- topic heatmap,
- error type distribution,
- time overrun rate,
- mastered questions,
- unseen reserve remaining.

## 10.3 Topic analytics

For each topic:

- reps completed,
- target reps,
- attempt scores,
- error recurrence,
- confidence trend,
- last seen,
- decay status,
- linked founding doc quality.

## 10.4 Error analytics

Show:

- open errors,
- resolved errors,
- recurrence count,
- lost marks estimate by error type,
- award-killer errors,
- average time to resolve.

## 10.5 Time analytics

Show:

- planned vs actual time,
- subtask estimates vs actuals,
- time per topic,
- time per paper,
- speed risk count,
- best marks per minute topics.

## 10.6 Anti-vanity requirement

Do not make “hours studied” the main success metric. Always pair with output:

```text
7.5 focused hours
4 timed attempts
3 marked attempts
9 errors logged
2 errors resolved
```

---

# 11. ADHD-Spec Behavioural Design

## 11.1 ADHD problems the app must solve

- Drift into browser/phone.
- Over-planning.
- Avoiding the hardest paper.
- Losing track of next task.
- Starting too many systems.
- Feeling progress without outputs.
- Forgetting to mark attempts.
- Letting errors repeat silently.
- Getting overwhelmed by large syllabus.

## 11.2 Required ADHD UX features

1. **One big next action.**
2. **Hard timer.**
3. **Visible subtasks.**
4. **Immediate time feedback after each subtask.**
5. **Completion dopamine.**
6. **No empty dashboards.**
7. **Triage queues instead of messy inbox.**
8. **Salvage mode.**
9. **Emergency reset button.**
10. **Colourful progress but minimal clutter.**

## 11.3 Completion feedback pattern

When a subtask completes:

```text
Done.
Target: 12m
Actual: 9m 48s
Result: 2m 12s ahead
+18 XP
```

When a block completes:

```text
Block complete.
Output created: Timed attempt + 3 errors logged
This is real progress.
```

## 11.4 Drift recovery

If user misses/abandons block:

```text
You drifted. Choose recovery:
1. Resume block
2. Convert to partial
3. Start 20-minute salvage task
4. Shutdown and plan tomorrow
```

No shame language.

---

# 12. Focus Mode and Whitelist Extension Spec

## 12.1 Focus mode levels

### Level 0: Normal

No blocking.

### Level 1: In-app focus

- App fullscreen.
- Timer always visible.
- No analytics distractions.
- Only active task visible.

### Level 2: Browser whitelist

- Companion browser extension blocks non-whitelisted sites during active block.

### Level 3: Nuclear mode

- Browser whitelist.
- App fullscreen.
- External blocker launch instructions.
- Emergency unlock logged.

## 12.2 Browser extension behaviour

The browser extension checks local focus state:

```json
{
  "focusActive": true,
  "blockId": "BLOCK-001",
  "allowedDomains": [
    "chat.openai.com",
    "chatgpt.com",
    "notebooklm.google.com",
    "tcd.ie",
    "localhost"
  ],
  "mode": "ai_handoff_only"
}
```

Important: ChatGPT/Claude/Gemini should not be always allowed. They are allowed only in AI handoff or review blocks, not during timed attempts.

## 12.3 Blocked page UI

```text
Blocked during Focus Mode

Current task:
Attempt 2021 Paper 3 Q2 — Thevenin Equivalent
Time left: 38m 12s

This site is not whitelisted for this block.

[Return to Schols OS]
[Emergency unlock]
```

## 12.4 Emergency unlock

Requires reason:

- urgent personal issue,
- legitimate academic need,
- blocker mistake,
- other.

Log event.

---

# 13. UI Screen Specifications

## 13.1 Dashboard / My Day

### Components

- Mission card.
- Next action card.
- Today blocks list.
- Weakest paper card.
- Reattempt due card.
- Open award-killer errors.
- Streak/XP compact.
- Sync status.

### Primary action

`Start Next Block`

## 13.2 Inbox / Triage

### Components

- Triage list.
- Missing metadata badges.
- Suggestions.
- Bulk actions.
- Detail pane.

### Primary actions

- Clean.
- Tag.
- Merge.
- Mark Ready.

## 13.3 Questions

### Views

- All.
- By Paper.
- By Topic.
- Reattempt Due.
- Kill Ready.
- Unseen Reserve.
- Speed Risks.

### Row fields

- ID.
- Title.
- Paper.
- Topic.
- Status.
- Priority.
- Best score.
- Best time.
- Errors.
- Due.

## 13.4 Question Detail

### Sections

- Header metadata.
- Actions.
- Question text.
- Source PDF preview.
- Attempts.
- Errors.
- Related founding doc.
- Activity.

## 13.5 Timer / Now Playing

### Layout

- Current block title.
- Large timer.
- Current subtask.
- Subtask checklist.
- Linked question/doc.
- Allowed resources.
- Pause/submit/interrupted controls.

## 13.6 Attempt Review

### Sections

- Attempt summary.
- Attachment preview.
- Score entry.
- Marking notes.
- Error creation panel.
- Next action.

## 13.7 Error Ledger

### Views

- Open.
- Award Killers.
- Retest Due.
- Recurring.
- Resolved.
- By Paper.
- By Error Type.

## 13.8 Topic Nodes

### Views

- Tree.
- Table.
- Heatmap.
- Paper floor risk.
- Missing founding docs.

## 13.9 Founding Docs

### Features

- Markdown editor.
- Preview.
- Template insert.
- Linked questions.
- Linked errors.
- Quality checklist.

## 13.10 Analytics

### Views

- Overview.
- Papers.
- Topics.
- Errors.
- Time.
- Weekly audits.

## 13.11 Settings

### Sections

- Workspace.
- Import/export.
- Sync.
- Labels/statuses.
- Focus mode.
- Backup.
- Data repair.

---

# 14. Keyboard Shortcuts

Use shortcuts heavily.

| Shortcut | Action |
|---|---|
| Ctrl/Cmd + K | Command menu |
| G then D | Go Dashboard |
| G then Q | Go Questions |
| G then E | Go Error Ledger |
| G then T | Go Topics |
| G then A | Go Analytics |
| N then Q | New Question |
| N then E | New Error |
| N then A | New Attempt |
| S | Start selected item |
| M | Mark attempt |
| L | Add label |
| P | Change priority |
| F | Filter current view |
| Space | Start/pause timer |
| Enter | Open selected detail |
| Esc | Close detail/modal |

---

# 15. Labels and Taxonomies

## 15.1 Label groups

- Paper labels.
- Module labels.
- Topic labels.
- Technique labels.
- Error labels.
- ROI labels.
- Source labels.
- Status labels.
- Energy labels.

## 15.2 Error types

```text
concept_gap
setup_failure
algebra_slip
sign_error
units_dimensions
misread_prompt
diagram_error
fbd_error
formula_recall_failure
derivation_gap
boundary_condition_error
time_overrun
blank_panic
notation_loss
calculator_error
matrix_row_operation_error
circuit_simplification_error
algorithm_design_error
```

## 15.3 Attempt modes

```text
learn
drill
kill_zone
reattempt
exam_simulation
salvage
review
```

## 15.4 Mastery standards

```text
five_second
blank_page
timed_question
architecture
conceptual_explain
full_exam
```

---

# 16. Sync and Backup Procedures

## 16.1 Local-first rule

The app works fully offline.

## 16.2 Recommended sync architecture

Use event log + SQLite.

- SQLite = current working state.
- JSONL events = source of truth for sync/rebuild.
- Attachments = content-addressed files.
- Git = transport layer.

## 16.3 Event record shape

```json
{
  "eventId": "EVT-uuid",
  "deviceId": "pc-main",
  "timestamp": "2026-05-04T12:00:00Z",
  "entityType": "question",
  "entityId": "Q-2024-P2-03A",
  "action": "update",
  "payload": {
    "status": "Ready",
    "primaryTopicId": "TOP-P2-STAT-001"
  }
}
```

## 16.4 Sync procedure

1. Save all local writes.
2. Write pending events to JSONL.
3. Create pre-sync backup.
4. Git pull.
5. Import unseen events.
6. Detect conflicts.
7. Commit local events and attachments.
8. Git push.
9. Show sync result.

## 16.5 Conflict handling

If same field changed on two devices:

- keep local value,
- keep remote value,
- create conflict report,
- user resolves in UI.

Never silently discard data.

## 16.6 Backup triggers

- Daily on first app close.
- Before import.
- Before sync.
- Before migration.
- Manual backup button.

---

# 17. Procedural Documents for the User Inside the App

The app should include internal “playbooks” accessible from Help/Docs.

## 17.1 Playbook: How to process a new paper

```text
1. Import PDF into Materials Vault.
2. Attach OCR text if available.
3. Create SourceDocument metadata.
4. Import or manually create questions.
5. Triage each question.
6. Tag paper, topic, technique, difficulty.
7. Mark high-ROI questions.
8. Reserve some questions as unseen.
9. Add to Kill-Zone Matrix.
```

## 17.2 Playbook: How to attempt a question

```text
1. Open question.
2. Read it once.
3. Start timer.
4. Attempt on paper/tablet.
5. Do not peek unless Learn Mode.
6. Submit attempt.
7. Upload scan/photo.
8. Mark.
9. Log errors.
10. Schedule reattempt.
```

## 17.3 Playbook: How to use external AI safely

```text
1. Do the attempt first.
2. Export AI marking bundle.
3. Paste into external AI.
4. Ask for brutal marking and JSON feedback.
5. Paste feedback into app.
6. Review for mistakes.
7. Save only after confirming.
8. Reattempt without AI.
```

## 17.4 Playbook: How to do a weekly audit

```text
1. Open Weekly Audit.
2. Review attempts and scores.
3. Identify weakest paper.
4. Identify recurring error.
5. Choose three priorities for next week.
6. Create next cycle.
7. Archive completed tasks.
```

## 17.5 Playbook: How to avoid overbuilding

```text
If the app already lets you:
- import questions,
- start timers,
- log attempts,
- log errors,
- schedule reattempts,
then stop building and study.
```

---

# 18. MVP Acceptance Criteria

## 18.1 MVP must do

- Create/open workspace.
- Import questions from CSV.
- Import materials by drag/drop.
- Display questions in Linear-style list/detail layout.
- Create/edit topic nodes.
- Start timer for a question.
- Track subtasks and split times.
- Save attempts.
- Mark attempts.
- Log errors.
- Show Error Ledger.
- Show My Day next action.
- Export AI handoff bundle.
- Import/paste AI feedback manually.
- Backup JSON.

## 18.2 MVP can skip

- Browser extension.
- Full Git sync automation.
- Advanced graph visualizer.
- Audio recall.
- Mobile app.
- Fancy animations.
- C++ addons.
- Full OCR pipeline.
- Built-in AI.

## 18.3 MVP done definition

The MVP is done when the user can complete this full loop:

```text
Import question
  -> tag question
  -> start timed attempt
  -> upload/describe attempt
  -> mark attempt
  -> log errors
  -> see reattempt due on dashboard
```

---

# 19. Coding Agent Implementation Order

## Phase 1: Foundation

1. Electron + React + TypeScript app shell.
2. Workspace creation.
3. SQLite setup/migrations.
4. App layout: sidebar, topbar, main list, detail pane.
5. Activity log system.

## Phase 2: Core objects

1. Papers.
2. Source documents.
3. Questions.
4. Topic nodes.
5. Labels.
6. CRUD screens.

## Phase 3: Execution loop

1. Timer.
2. Sessions.
3. Blocks.
4. Subtasks.
5. Attempts.
6. Marking.
7. Errors.
8. Reattempt queue.

## Phase 4: Imports/exports

1. CSV import.
2. JSON backup/export.
3. AI handoff bundle.
4. AI feedback paste parser.

## Phase 5: Dashboard/analytics

1. My Day.
2. Weakest paper calculation.
3. Open errors.
4. Attempts this week.
5. Basic score charts.

## Phase 6: Sync/focus extras

1. Git sync.
2. Browser extension.
3. Advanced gamification.
4. Weekly audit automation.

---

# 20. QA and Edge Case Test Plan

## 20.1 Timer tests

- Start timer, close app, reopen, timer persists.
- Device sleeps, timer reconciles wall-clock time.
- Pause timer, close app, reopen paused.
- Complete subtask, actual seconds recorded.
- Manual adjustment marked as manual.

## 20.2 Import tests

- Valid CSV imports.
- Missing required columns fails gracefully.
- Duplicate questions detected.
- Bad rows skipped with report.
- Large PDF import succeeds.
- Duplicate file hash detected.

## 20.3 Attempt tests

- Attempt linked to question.
- Attempt without score allowed but marked unmarked.
- Marking updates question status.
- AI feedback import creates errors.
- Partial attempt preserved.

## 20.4 Error tests

- Error cannot save without type and root cause.
- Resolved error requires resolution attempt.
- Recurring error increments recurrence count.
- Award-killer errors show on dashboard.

## 20.5 Sync tests

- Local backup before sync.
- Two devices edit different records.
- Two devices edit same record.
- Offline writes preserved.
- Conflict report generated.

## 20.6 UX tests

- New user can import first question in under 3 minutes.
- User can start next task from dashboard in one click.
- User can log error from attempt review without leaving context.
- Command menu can reach all major actions.

---

# 21. Final Coding Agent Prompt

Paste this into the coding agent after this whole document:

```text
You are building Schols OS, a Linear-inspired local-first Electron app for high-stakes exam preparation.

Use the behavioural/workflow specification above as the product source of truth.

Build the MVP only. Do not overbuild.

Technical stack:
- Electron
- React
- TypeScript
- Vite
- Tailwind CSS
- SQLite using better-sqlite3 or equivalent
- Zustand or similar lightweight state management

Core UI:
- Linear-style left sidebar
- top command/search bar
- main list view
- right detail pane
- keyboard-first navigation
- dense rows, quick filters, statuses, priorities, labels

Core loop that must work:
Import question -> tag question -> start timed attempt -> track subtasks -> submit attempt -> mark attempt -> log errors -> show reattempt due on dashboard.

No AI APIs. Implement only copy/paste AI handoff bundles and manual feedback import.

Prioritise reliability:
- local-first
- safe file storage
- timer persistence
- JSON backups
- soft delete/archive
- import validation

Deliver:
1. Working app
2. SQLite schema/migrations
3. Seed data
4. CSV templates
5. README
6. Basic test checklist
```

2. The Big Upgrade: Add ROI and Rote Mark as First-Class Data

Right now, your app spec has roi_score, roteability_score, friction_score, and epi_score. Good.

But your new table is more precise. I would now make these fields mandatory on every Topic Node:

type TopicNode = {
  id: string;
  paperNumber: 1 | 2 | 3;
  moduleCode?: string;
  topicName: string;

  roiBand: 'HIGH' | 'MED' | 'LOW';
  roiScore: number;          // 0-100
  roteMark: number;          // 0-100
  insightDemand: number;     // 0-100, derived as 100 - roteMark
  frictionScore: number;     // 0-100
  examFrequency: number;     // number of appearances in past N years

  priorityTier: 'TIER_1_AUTO' | 'TIER_2_CORE' | 'TIER_3_INSIGHT' | 'TIER_4_NICHE';
  masteryStandard: 'five_second' | 'blank_page' | 'timed_question' | 'exam_simulation';

  targetReps: number;
  currentReps: number;
  timedAttempts: number;
  latestScorePercent?: number;
  confidence: 1 | 2 | 3 | 4 | 5;

  status: 'Locked' | 'Active' | 'Drill Ready' | 'Kill Ready' | 'Passed' | 'Decaying';
};

The key field is:

insightDemand = 100 - roteMark;

---

# 22. Final Product Rule

Do not let the user spend two weeks building this.

The app should become useful as soon as it can create this evidence:

```text
Timed attempts completed
Marked attempts completed
Errors logged
Errors resolved
Weakest paper improving
```

Everything else is decoration.

