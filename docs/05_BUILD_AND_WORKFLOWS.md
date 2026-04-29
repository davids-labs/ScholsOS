# The Ghost — Schols OS
## Document 05: Build Plan and Workflows

**Version:** 1.0  
**Status:** Authoritative  
**Scope:** Build order, milestone definitions, core user workflows, agent instructions, first-run requirements

---

## 1. Build Order

The coding agent must follow this sequence. Do not skip ahead. Each milestone must be fully functional before the next begins.

### Milestone 1 — Foundation
- Electron shell with React + TypeScript + Tailwind
- React Router with all primary routes registered (empty screens acceptable)
- SQLite setup via better-sqlite3 in main process
- IPC bridge structure (main ↔ renderer typed channels)
- Full schema migration applied on first run
- Settings screen with workspace path configuration
- Core layout (sidebar nav, main content area)
- Dark mode default with theme toggle

**Exit criteria:** App opens, navigates between sections, stores settings, SQLite file created on disk.

---

### Milestone 2 — Core Execution
- Sessions: create, start, pause, resume, complete, abandon
- Timer engine: stopwatch, countdown, 126-minute mode, custom
- Subtasks: create, reorder, check off with timestamp and duration
- Focus events: log on window blur in soft/strict modes
- Active session screen with all required live elements
- Session history screen with filters

**Exit criteria:** User can run a full timed study block from creation to completion with subtask logging.

---

### Milestone 3 — Study Data
- Papers: create, list, edit
- Questions: create with metadata, list by paper, paper detail matrix view
- Topics: create, list, assign to questions
- Topic nodes: create, track reps, update mastery state
- Derivations: create per topic, log attempts, peek tracking
- Drill items: create, assign to topic/paper/derivation

**Exit criteria:** Full paper → question → topic → derivation hierarchy exists and is navigable.

---

### Milestone 4 — Review Intelligence
- Attempts: log from session or manually against a question
- Errors: create with category/root cause, link to attempt/question/topic
- Error review queue (due date sorted)
- Resolve / reopen error workflow
- Dashboard summary queries: streak, hours, weak paper, due errors, due drills
- Weak paper composite score computation
- Paper health analytics screen

**Exit criteria:** User can run a session, log an attempt, log errors, and review them from the dashboard.

---

### Milestone 5 — Drills
- Drill session creation (queue of due items)
- Drill flow: prompt → self-check → pass/fail
- Spaced repetition rescheduling on result
- Failed item same-day requeue
- Morning kill test workflow (5-item quick drill from dashboard)
- Salvage Mode session generator

**Exit criteria:** User can run a drill set, have failures rescheduled, and complete a morning kill test.

---

### Milestone 6 — Materials
- Material import (file picker → copy to workspace /materials/)
- Link material to question / topic / derivation / error
- Materials vault list with search and filters
- Open material from question detail screen
- Pin / archive material

**Exit criteria:** User can import a PDF, link it to a question, and open it from that question's detail page.

---

### Milestone 7 — Progress and Backup
- Activity heatmap
- Per-paper coverage percentage computation
- Streak tracking (daily qualifying session logic)
- XP reward events on completion, drill pass, error resolve
- Level display
- Full JSON backup export
- CSV export (questions, errors, sessions)
- Import from JSON backup with pre-import snapshot
- Import from CSV (papers, questions, topics, drill items)

**Exit criteria:** User can view full progress screen, export their data, and restore from backup.

---

### Milestone 8 — Polish
- Keyboard shortcuts registered for all primary actions
- Quick open / global search (Ctrl+K)
- Onboarding seed data import on first launch
- Salvage Mode UX polish
- Focus mode visual overlays
- Error toast and confirmation dialogs
- Empty state illustrations per section
- Performance audit (large question sets must load smoothly)

**Exit criteria:** App is usable for a real study day without rough edges blocking any primary workflow.

---

## 2. Core User Workflows

### Workflow 1 — Morning Kill Test
1. User opens app
2. Dashboard displays Morning Kill Test card
3. Five high-priority due drill items are shown one at a time
4. User marks each Pass or Fail
5. Failed items added to today's priority queue
6. Streak and XP updated on completion
7. Dashboard updates to reflect remaining due items

**Minimum viable version:** A standalone Kill Test card that loads 5 due drill_items and logs results.

---

### Workflow 2 — Timed Past Paper Block
1. User opens the Kill-Zone Matrix for a paper
2. Selects a year and question set
3. Clicks "Start timed block" or navigates to session launcher
4. Session type = Paper Simulation, timer mode = 126-minute
5. Subtasks pre-loaded with selected questions
6. User solves on paper (physically)
7. After each question: marks subtask complete, logs solve time
8. After each question: logs Schols Twist observation (optional)
9. After each question: logs errors if any
10. At session end: marks pass status, rates confidence per question
11. Kill-Zone Matrix updates with new pass status, time, confidence

**Key rule:** Physical solving is assumed. All logging is post-hoc. The app tracks — it does not require the user to type solutions.

---

### Workflow 3 — Error Review Block
1. User opens Errors section or clicks "Review due errors" on dashboard
2. Error queue shows sorted by due date, oldest first
3. User opens an error
4. Sees: error category, root cause, linked question, fix action
5. Clicks through to question detail to re-examine
6. Marks error resolved (or logs a new attempt first if needed)
7. Resolves error: awards XP, removes from queue, stamps resolved_at
8. If same issue appears again: mark as repeated = true on new error log

---

### Workflow 4 — Derivation Recovery
1. User attempts a question and fails due to a forgotten derivation chain
2. Logs error with category = "concept gap", root cause referencing the derivation
3. App surfaces link to the Derivation Library entry for that derivation
4. User navigates to derivation detail
5. Starts blank-page reconstruction
6. Timer runs
7. User reconstructs on paper — logs result: clean / peeked / failed
8. If peeked: derivation streak resets, peek_count increments
9. If clean: streak increments
10. If three consecutive clean passes: mastery_state → kill_ready
11. App schedules next reconstruction attempt using interval

---

### Workflow 5 — Salvage Day
1. User opens app on a low-energy or overwhelmed day
2. Taps "Salvage Mode" on dashboard (or app suggests it if no session started by threshold time)
3. App generates a micro-session containing:
   - 10 drill items from due queue (lowest difficulty first)
   - 2 oldest unresolved errors from error queue
   - 1 shortest-due derivation reconstruction
   - 1 sub-question attempt from most-neglected paper
4. Session launches with low-pressure framing
5. User completes as many items as possible
6. Even partial completion keeps streak alive (threshold: 3+ items completed)
7. Progress logged, XP awarded proportionally

---

### Workflow 6 — Question Review / Twist Capture
1. User finishes a question attempt (in session or manually)
2. App presents a quick-log prompt:
   - What was the Schols Twist?
   - What slowed you down?
   - Was the issue: setup / knowledge / algebra / speed?
3. User fills one or more fields (all optional, zero friction)
4. Data stored on the attempt record and question's schols_twist field
5. Twist notes become searchable in question detail and materials vault
6. On the next pass through the same question, previous twists are visible

**This is one of the highest-value features.** Every question attempt becomes an intelligence asset, not just a tick in a matrix.

---

### Workflow 7 — Start a New Day
1. Open app → land on Dashboard
2. Dashboard shows:
   - What is due (errors, drills)
   - Which paper is weakest
   - How many hours logged this week
   - Current streak status
   - Last session summary (if yesterday was active)
3. Click "Start Deep Block" → session launcher opens
4. Select session type, paper, topics, duration, focus mode
5. Launch → active session screen
6. Work begins

**Total time from open to active timer: under 60 seconds.**

---

## 3. Session Templates

The following session templates should be available as defaults on first launch:

| Template name | Type | Timer | Default duration |
|---|---|---|---|
| Morning Kill Test | Drill Block | Countdown | 15 minutes |
| Paper Simulation | Paper Simulation | 126-minute exam mode | 126 minutes |
| Deep Focus Block | Deep Work | Countdown | 50 minutes |
| Error Sweep | Error Review | Stopwatch | 30 minutes |
| Derivation Run | Derivation Practice | Countdown | 20 minutes |
| Salvage | Salvage Mode | Countdown | 25 minutes |

---

## 4. First-Run Requirements

On first launch, the app must:

1. Show a workspace folder picker (or create default at `~/ScholsOS/`)
2. Run SQLite schema migration
3. Seed from template CSV fixtures (papers, topics, drill items)
4. Display dashboard with seed data loaded (not empty)
5. Show a short onboarding checklist (dismissable):
   - Import your papers
   - Add your first topic
   - Run a morning kill test

---

## 5. Agent Instructions

### What the agent must never do
- Skip a milestone and build a later milestone first
- Build any AI inference or AI chat feature
- Hardcode Trinity-specific paper names or codes in service logic (use seed data only)
- Make any network request that is not to the local filesystem or a user-configured sync path
- Use `localStorage` or `sessionStorage` — all persistence goes through SQLite and the file system

### What the agent must always do
- Generate nanoid IDs for all entity primary keys
- Validate all input with Zod before writing to SQLite
- Run all SQLite operations in main process only — never in renderer
- Create a timestamped backup snapshot before any destructive operation
- Store all timestamps as ISO 8601 strings in UTC
- Return typed IPC responses — never untyped `any` in the IPC bridge
- Follow the constitution — if a feature conflicts with constitution articles, do not implement it

### Screen-level agent rules
- Every list screen must have search and filters
- Every screen must show the most important metric above the fold without scrolling
- Colour must only indicate status, urgency, or reward — never used decoratively
- Empty states must have a clear call-to-action (not just a blank area)
- Primary action button must always be visible on every screen

---

## 6. V1 Acceptance Checklist

Before V1 is considered done, the following must all pass:

- [ ] App opens and dashboard loads in under 2 seconds
- [ ] User can run a full timed session with subtasks from creation to completion
- [ ] Kill-Zone Matrix shows question-level pass status for at least one paper
- [ ] Error can be logged, classified, and resolved in under 30 seconds
- [ ] Drill set can be run and failed items are rescheduled automatically
- [ ] Weak paper is surfaced on the dashboard without manual navigation
- [ ] Full JSON backup can be exported and restored without data loss
- [ ] App runs correctly offline (no network required for any core workflow)
- [ ] All keyboard shortcuts function correctly
- [ ] Streak increments correctly on a qualifying study day
- [ ] SQLite file persists across app restarts

---

*End of Document 05: Build Plan and Workflows*
