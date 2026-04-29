# The Ghost — Schols OS
## Document 03: Functional Specification

**Version:** 1.0  
**Status:** Authoritative  
**Scope:** All modules, screen definitions, information architecture, edge cases, acceptance criteria

---

## 1. Scope Boundary

### In scope for V1

- Command Dashboard
- Study Session Launcher and Active Session
- Kill-Zone Matrix (Papers / Questions / Passes)
- Timed session engine
- Subtask checklist with duration tracking
- Topic and node tracking
- Error logging and review queue
- Derivation records
- Drill and flash recall engine
- Materials vault
- Progress, streaks, and weak-paper analytics
- Local storage, backups, and import/export
- Basic sync layer (workspace folder)

### Out of scope for V1

- Embedded C++ compile runner
- Browser extension or OS-level site blocker
- Full Git conflict resolution UI
- Shared workspaces or community features
- OCR engine inside the app
- In-app PDF annotation editor
- Mobile app

---

## 2. Information Architecture

### Main navigation (top-level)

1. Dashboard
2. Sessions
3. Papers
4. Topics
5. Drills
6. Errors
7. Materials
8. Progress
9. Settings

### Nested sections

**Papers**
- Paper list overview
- Paper detail (year × question matrix)
- Question detail

**Topics**
- Topic list
- Topic detail
- Derivations (per topic)

**Sessions**
- Start session
- Active session
- Session history

**Progress**
- Overview
- Paper analytics
- Error analytics
- Streaks and rewards

---

## 3. Module Definitions

### Module A — Command Dashboard
**Route:** `/dashboard`

**Purpose:** Home screen. Eliminate start friction and indecision. The user opens this screen and immediately knows what to do.

**Required display sections:**
- Today's study target and status
- Resume Last Session button
- Start Deep Block button
- Morning Kill Test card
- Weak paper warning card (worst composite score)
- Recommended tasks for today
- Hours logged this week vs goal
- Current streak
- XP / progress card
- Recent errors needing review
- Upcoming due drills

**Data displayed:**
- Current streak (daily and weekly)
- Weekly hours
- Active study goals
- Overdue error reviews
- Per-paper coverage percentages
- Weakest paper (by composite health score)
- ROI counter (optional cosmetic)
- Front Square evolution visual (optional cosmetic)

**Primary actions:**
- Start session
- Resume last session
- Open weakest paper
- Review due errors
- Run drill set
- Enter Salvage Mode

---

### Module B — Kill-Zone Matrix
**Route:** `/papers/:paperId`

**Purpose:** Full past-paper coverage tracker at question level across multiple passes.

**Matrix structure:**
- Rows = exam year
- Columns = question number
- Each cell = one question instance

**Cell status options:**
- Not Started
- Pass 1 Complete
- Pass 2 Complete
- Pass 3 Complete
- Mastered
- Speed Risk
- Error-Heavy
- Needs Revisit

**Per-question metadata stored:**
- Topic tags
- Difficulty rating
- Attempt count
- Best solve time
- Last solve time
- Confidence score (1–5)
- Schols Twist field (free text)
- Linked errors (count + list)
- Linked solution materials
- Notes

**Views available:**
- Matrix view (default)
- Year list view
- Topic heatmap

**Actions:**
- Open question detail
- Mark pass complete
- Start timed question attempt
- Filter by topic / difficulty / status

---

### Module C — Deep Work Timer / Velocity Engine
**Route:** embedded in active session screen

**Purpose:** Train timing as a first-class skill. Not just a clock — a pacing and pressure system.

**Preset timer modes:**
- 25-minute micro sprint
- 50-minute focus block
- 126-minute full-paper simulation (default exam mode)
- Custom block (user-defined)
- Stopwatch (open-ended)

**Timer features:**
- Per-question splits (start/stop per sub-task)
- Target time vs actual time display
- Pace indicator (ahead / on-pace / behind)
- Visual pacing bar
- Red-zone alert when running behind target
- Completion timestamp auto-logged to session
- Overrun flag if total exceeds target duration
- Pause logging (pause events are stored with reason)
- Optional pause restriction in strict focus mode

**126-minute exam mode specifics:**
- Timed to 70% of standard 180-minute paper duration
- Auto-distributes time target across number of questions
- Flags questions where time exceeded allocation

---

### Module D — Proof Layer / Flash Drill Engine
**Route:** `/drills`

**Purpose:** Train instant recall of high-ROI formulas, derivations, and standard constructions.

**Drill content types:**
- Formula recall
- Theorem statement recall
- Derivation skeleton recall
- Thermodynamics identity recall
- Circuit relation recall
- C++ structure recall (v1.5+)
- Algorithm pattern recall

**Drill flow:**
1. Prompt card appears
2. User answers mentally or verbally
3. 5-second self-check delay
4. User marks Pass or Fail
5. On Fail: item added to high-frequency queue, scheduled for same day
6. On Pass: item rescheduled by spaced interval

**Views:**
- Due drills (today's queue)
- All drills (filterable by paper/topic/type)
- Failed queue
- Drill history

**Batch modes:**
- Quick 5-item kill test
- Full 20-item drill block
- Topic-specific drill set
- Paper-specific drill set
- Salvage mode set (lightweight)

**Scheduling rules:**
- Spaced repetition intervals: 1d → 3d → 7d → 14d → 30d
- Failed items: reschedule same day, then back to 1d
- Mastered items (3+ consecutive passes): 30d+ interval

---

### Module E — Derivation Library
**Route:** `/topics/:topicId/derivations/:derivationId`

**Purpose:** Dedicated space for major derivation practice and reconstruction tracking.

**Each derivation record contains:**
- Name
- Parent topic and paper
- Prerequisite concepts
- Standard final form (stored as text/LaTeX reference)
- Skeleton reconstruction steps
- Common failure points (curated list)
- Linked drill items
- Linked materials
- Attempt history with peek/no-peek flag
- Accuracy streak
- Best reconstruction time
- Peek count

**Practice modes:**
- Blank-page reconstruction (timed, no hints)
- Scaffolded reconstruction (skeleton visible)
- Error review mode (review past failures)
- Timed reconstruction (race against personal best)
- Oral recall mode (verbal, for walking/movement)

**Rules:**
- Peeking during blank-page mode resets the streak
- Three consecutive clean passes marks derivation as "Kill-Ready"
- Peek events are always logged and displayed

---

### Module F — Error Taxonomy Log
**Route:** `/errors`

**Purpose:** Convert mistakes into structured, actionable feedback. Errors are assets.

**Error categories:**
- Algebraic slip
- Concept gap
- Speed failure
- Misread prompt
- Negative sign error
- Syntax error
- Logic gap
- Blanked (could not start)
- Setup error
- Units error

**Each error record stores:**
- Linked question (required)
- Linked topic (required)
- Timestamp
- Error category (required)
- Root cause (free text)
- Fix action (what to do to prevent recurrence)
- Review due date (auto-set on creation)
- Resolved / unresolved flag
- Repeated flag (same question, same error type seen before)

**Error states:**
- Open
- Reviewing
- Resolved
- Reopened

**Error review queue:**
- Errors sorted by due date
- Priority boosted for repeated errors
- Quick-review modal with linked question context
- Resolve / Reopen / Snooze actions

**Weekly error audit view:**
- Most common failure modes
- Worst topics by error concentration
- Repeated mistakes list
- Error trend over time (chart)

---

### Module G — Focus Enforcement / Ghost Mode
**Route:** Accessible from session launcher and active session

**Purpose:** Fight ADHD drift directly. Provide opt-in levels of distraction protection.

**Focus tiers:**
- Off (no enforcement)
- Soft Focus (visual warning if app loses window focus)
- Strict Focus (friction prompt on focus loss, return-to-task countdown)
- Nuclear Focus (full lockout with unlock conditions)

**Features:**
- Start "Deep Block" from dashboard
- Visual dim/warning when app loses focus
- "Why did you leave?" friction prompt on return
- Return-to-task countdown overlay
- Unlock conditions (configurable):
  - Timer expires
  - Current subtask completed
  - User types a brief summary
  - Emergency override with logged reason

**Important:**
- Emergency override must always exist
- Override reason is logged but not penalised
- Focus strictness is session-level, not app-level
- User can set default strictness in Settings

---

### Module H — Session Planner / Task Engine
**Routes:** `/sessions/new`, `/sessions/:id/active`, `/sessions`

**Purpose:** Convert a study day into a sequence of concrete, executable, time-boxed blocks.

**Session types:**
- Deep Work
- Paper Simulation
- Drill Block
- Error Review
- Derivation Practice
- Salvage Mode

**Session fields (on creation):**
- Session type
- Goal title
- Related paper
- Related topics
- Planned duration
- Timer mode
- Focus strictness level
- Checklist subtasks (ordered, with time estimates)
- Linked materials

**Active session screen required elements:**
- Timer (running)
- Session goal
- Current subtask highlighted
- Full checklist with start/complete timestamps per item
- Quick log buttons: Mark done / Add error / Add note / Open material / Pause / End
- Progress indicator within session
- Pace indicator

**Rules:**
- Each checked subtask stores completion time and elapsed duration
- Session pause events are logged with timestamp
- Focus loss events (if focus mode on) are stored as focus_events records
- Session can be paused and resumed
- Abandoned sessions are marked separately from completed sessions

**Session history screen:**
- Filterable by: date range, type, paper, topic, duration, productive flag
- Columns: date, title, type, duration, target, completion rate, topics, errors logged, notes count

---

### Module I — Salvage Day Mode
**Route:** Accessible from dashboard and session launcher

**Purpose:** Protect consistency on low-energy, burnt-out, or chaotic days. No zero days.

**Trigger:** User taps "Salvage Mode" — or app suggests it if no session started by threshold time.

**Salvage Mode auto-generates a micro-session:**
- 10 drill items (easy/medium priority)
- 2 error reviews (oldest unresolved)
- 1 short derivation reconstruction (quickest due)
- 1 sub-question rep from a paper
- Optional: 1 small topic note clean-up

**Behaviour:**
- Hides large scary task blocks
- Suppresses full paper simulation suggestion
- Shows only achievable short-form tasks
- Counts toward streak if completed
- Cannot be gamed — requires actual completion of items

---

### Module J — Materials Vault
**Route:** `/materials`

**Purpose:** Central file storage and retrieval for all study resources.

**Supported file types:**
- PDF (past papers, solutions, notes)
- OCR-extracted text
- Topic notes (markdown)
- Solution documents
- AI-generated founding docs
- Prompt templates
- Derivation sheets
- Screenshots and images
- Audio clips (v1.5)

**Organisation dimensions:**
- Paper
- Topic
- Year
- Source type (past paper / solution / notes / AI doc / audio)

**Features:**
- Attach file to a question, topic, derivation, or error
- Open related files from a question page
- Pin canonical "best explanation" documents
- Active set concept — flag materials as currently in use vs archived
- Quick search by file name, topic, paper, or source type

---

### Module K — Topic / Node Matrix
**Route:** `/topics`

**Purpose:** Represent the full syllabus as mastery-trackable nodes.

**Node types:**
- Formula
- Derivation
- Algorithm
- Concept
- Standard question pattern
- Circuit model
- Free-body diagram archetype

**Each node stores:**
- Node ID and name
- Parent topic and paper
- Priority (1–5)
- Target reps
- Current reps
- Mastery status
- Linked materials
- Linked errors
- Linked questions
- Due / review state

**Topic mastery states:**
- Locked (not yet started)
- Active (in progress)
- Review Due (due for repeat)
- Kill Ready (near-mastered, needs one final pass)
- Mastered (three clean passes completed)

---

### Module O — Progress / Motivation Layer
**Route:** `/progress`

**Purpose:** Convert long-horizon effort into visible emotional momentum.

**Metrics tracked:**
- Daily streak (days with qualifying study)
- Weekly streak
- Total XP (earned per session, per drill pass, per error resolved)
- Level (bracket-based, with named tiers)
- Activity heatmap (GitHub-style)
- Hours logged per day / week / total
- Questions attempted per paper
- Coverage % per paper
- Weakest paper composite score
- Error resolution rate over time

**Optional cosmetic elements:**
- "Euro earned" counter (ROI visualisation vs Schols prize)
- Front Square image evolution (visual unlock at coverage milestones)

**Weak paper detector:**  
Composite score per paper using: coverage %, unresolved errors, average confidence, average time delta vs target, days since last attempt. Lowest score = highlighted on dashboard.

**XP events:**
- Session completed: 50 XP base + bonus for duration
- Drill pass: 5 XP per item
- Error resolved: 10 XP
- Derivation clean pass: 20 XP
- Full paper sim completed: 100 XP
- Perfect kill test: 30 XP

---

## 4. Edge Cases

### Edge Case 1 — User misses a day
- Do not punish harshly
- Preserve all history unchanged
- Show clear restart path on dashboard
- Offer Salvage Mode as recovery option
- Streak is broken but not deleted — show "best streak" separately

### Edge Case 2 — User switches machine
- Workspace folder path must be user-configurable in Settings
- App reads from whatever folder is pointed to
- Show last backup/sync time prominently
- Warn on duplicate import (do not silently overwrite)
- Provide one-click local snapshot before any import

### Edge Case 3 — Materials become chaotic
- Active Set concept: flag materials as active vs archived
- Pin canonical documents per topic
- Archive, do not delete, old or inactive materials
- Quick search always available

### Edge Case 4 — Gamification causes avoidance
- All gamification elements must be individually hideable
- Focus-first mode hides all non-functional UI elements
- App continues to function identically with all cosmetics off

### Edge Case 5 — Focus lock becomes rage-inducing
- Emergency override always present
- Override is logged but not penalised in any visible way
- Strictness is session-level, not permanent
- User can adjust default in Settings

### Edge Case 6 — Data corruption
- Timestamped local backup before every destructive operation
- JSON snapshot export available at any time
- SQLite file accessible and copyable directly
- Import from backup restores all data with version check

### Edge Case 7 — User studies primarily on paper
- App assumes physical solving is the default
- All logging is post-hoc: user records attempt results after solving on paper
- No requirement to type solutions into the app

### Edge Case 8 — A paper becomes neglected
- Dashboard warns when a paper has not been touched in N days (configurable threshold, default 5)
- Dashboard highlights rising error rate per paper
- Kill-Zone Matrix colours become more urgent as staleness grows

---

## 5. Acceptance Criteria

### Dashboard
- User opens app and can identify their next action within 2 seconds
- Weakest paper is surfaced without navigation
- Due errors and drills are visible above the fold

### Sessions
- User can create and run a timed session with subtasks
- Checking off a subtask stores start time, complete time, and elapsed duration
- Focus events are logged when window loses focus in strict mode

### Papers
- User can see question-level matrix by paper and year
- Each cell shows pass status, attempt count, confidence, and unresolved error count
- Question detail shows all attempts, linked errors, materials, and twist notes

### Drills
- User can run a recall set
- Failed items are automatically rescheduled for the same day
- Passed items follow spaced interval rescheduling

### Errors
- User can log an error from any attempt with category and root cause
- Error review queue shows all unresolved errors sorted by due date
- Resolving an error awards XP and removes it from the queue

### Progress
- User can see total hours, streak, per-paper coverage, and weak-paper analytics from one screen
- Paper health composite score is computed and sortable

### Storage
- App data persists across restarts
- User can export full backup as JSON
- User can restore from a previous backup without data loss

---

*End of Document 03: Functional Specification*
