# The Ghost — Schols OS
## Document 04: Data Architecture

**Version:** 1.0  
**Status:** Authoritative  
**Scope:** Tech stack, SQLite schema, entity relationships, service layer, state machines, computed metrics, sync and backup

---

## 1. Tech Stack

### Frontend
- React (component framework)
- TypeScript (strict throughout)
- Tailwind CSS (utility-first styling)
- Zustand (global client state)
- react-router (routing)
- react-hook-form (forms)
- recharts (analytics charts)
- dayjs (date handling)
- Zod (runtime validation)

### Desktop shell
- Electron
- Electron Builder (packaging and distribution)

### Data
- SQLite via `better-sqlite3` (synchronous, stable binding for Electron)
- All DB access in Electron main process only
- IPC bridge exposes service calls to renderer

### Utilities
- nanoid (ID generation)
- TanStack Query (optional, only if local async state complexity warrants it)

---

## 2. Storage Architecture

### Database
SQLite database file stored in user-configured workspace folder.  
Default path: `~/ScholsOS/data/ghost.db`

### File storage
Materials (PDFs, images, audio clips) stored in workspace folder under `/materials/`.  
Files referenced by path in the `materials` table.

### Backup
Timestamped JSON snapshots exported to `/backups/` within workspace folder.  
Auto-snapshot triggered before: import operations, bulk deletes, schema migrations.

### Sync
Workspace folder is the sync unit.  
User can place workspace folder inside any synced directory (OneDrive, iCloud, Dropbox, GitHub Desktop).  
App does not manage sync directly — it manages the workspace folder and warns on conflicts.

---

## 3. Entity Relationship Summary

```
User
  └─ Papers
       └─ Questions
            └─ Attempts
                 └─ Errors
            └─ DrillItems
            └─ MaterialLinks

Topics
  └─ Questions (M:M)
  └─ Derivations
  └─ DrillItems
  └─ TopicNodes

Sessions
  └─ Subtasks
  └─ Attempts (linked)
  └─ FocusEvents

Errors
  └─ linked to Attempt
  └─ linked to Question
  └─ linked to Topic

Materials
  └─ MaterialLinks (to Question | Topic | Derivation | Error)

Streaks
Rewards
Settings
SyncEvents
```

---

## 4. Full SQLite Schema

### 4.1 papers
```sql
CREATE TABLE papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT,
  year_range_start INTEGER,
  year_range_end INTEGER,
  question_count_per_year INTEGER,
  target_time_seconds INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 4.2 questions
```sql
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  question_number TEXT NOT NULL,
  sub_question TEXT,
  prompt_text TEXT,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  target_duration_seconds INTEGER,
  schols_twist TEXT,
  examiner_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);
```

### 4.3 topics
```sql
CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  paper_id TEXT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  priority INTEGER CHECK(priority BETWEEN 1 AND 5),
  target_reps INTEGER DEFAULT 3,
  mastery_state TEXT NOT NULL DEFAULT 'locked',
  review_due_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);
```

### 4.4 topic_nodes
```sql
CREATE TABLE topic_nodes (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  name TEXT NOT NULL,
  node_type TEXT NOT NULL,
  priority INTEGER CHECK(priority BETWEEN 1 AND 5),
  target_reps INTEGER DEFAULT 5,
  current_reps INTEGER NOT NULL DEFAULT 0,
  mastery_state TEXT NOT NULL DEFAULT 'locked',
  review_due_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### 4.5 question_topics (M:M join)
```sql
CREATE TABLE question_topics (
  question_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  PRIMARY KEY (question_id, topic_id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### 4.6 derivations
```sql
CREATE TABLE derivations (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  name TEXT NOT NULL,
  final_form TEXT,
  skeleton_steps TEXT,
  common_failures TEXT,
  prerequisites TEXT,
  accuracy_streak INTEGER NOT NULL DEFAULT 0,
  best_time_seconds INTEGER,
  peek_count INTEGER NOT NULL DEFAULT 0,
  mastery_state TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### 4.7 derivation_attempts
```sql
CREATE TABLE derivation_attempts (
  id TEXT PRIMARY KEY,
  derivation_id TEXT NOT NULL,
  session_id TEXT,
  mode TEXT NOT NULL,
  duration_seconds INTEGER,
  peeked INTEGER NOT NULL DEFAULT 0,
  result TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (derivation_id) REFERENCES derivations(id)
);
```

### 4.8 drill_items
```sql
CREATE TABLE drill_items (
  id TEXT PRIMARY KEY,
  topic_id TEXT,
  paper_id TEXT,
  question_id TEXT,
  derivation_id TEXT,
  prompt TEXT NOT NULL,
  answer TEXT,
  item_type TEXT NOT NULL,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_due_date TEXT,
  last_result TEXT,
  consecutive_passes INTEGER NOT NULL DEFAULT 0,
  total_attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (topic_id) REFERENCES topics(id),
  FOREIGN KEY (paper_id) REFERENCES papers(id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (derivation_id) REFERENCES derivations(id)
);
```

### 4.9 drill_results
```sql
CREATE TABLE drill_results (
  id TEXT PRIMARY KEY,
  drill_item_id TEXT NOT NULL,
  session_id TEXT,
  result TEXT NOT NULL,
  duration_seconds INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (drill_item_id) REFERENCES drill_items(id)
);
```

### 4.10 sessions
```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  session_type TEXT NOT NULL,
  title TEXT,
  paper_id TEXT,
  planned_duration_seconds INTEGER,
  actual_duration_seconds INTEGER,
  timer_mode TEXT NOT NULL,
  focus_strictness TEXT NOT NULL DEFAULT 'off',
  status TEXT NOT NULL DEFAULT 'planned',
  notes TEXT,
  started_at TEXT,
  paused_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);
```

### 4.11 session_topics (M:M join)
```sql
CREATE TABLE session_topics (
  session_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  PRIMARY KEY (session_id, topic_id),
  FOREIGN KEY (session_id) REFERENCES sessions(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### 4.12 subtasks
```sql
CREATE TABLE subtasks (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  title TEXT NOT NULL,
  position INTEGER NOT NULL,
  estimated_duration_seconds INTEGER,
  actual_duration_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'pending',
  started_at TEXT,
  completed_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

### 4.13 attempts
```sql
CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL,
  session_id TEXT,
  subtask_id TEXT,
  pass_number INTEGER NOT NULL DEFAULT 1,
  duration_seconds INTEGER,
  target_duration_seconds INTEGER,
  confidence INTEGER CHECK(confidence BETWEEN 1 AND 5),
  result TEXT NOT NULL DEFAULT 'completed',
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

### 4.14 errors
```sql
CREATE TABLE errors (
  id TEXT PRIMARY KEY,
  attempt_id TEXT,
  question_id TEXT NOT NULL,
  topic_id TEXT,
  error_category TEXT NOT NULL,
  root_cause TEXT,
  fix_action TEXT,
  is_repeated INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  review_due_date TEXT,
  resolved_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (attempt_id) REFERENCES attempts(id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### 4.15 materials
```sql
CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  file_path TEXT,
  url TEXT,
  material_type TEXT NOT NULL,
  source_type TEXT,
  paper_id TEXT,
  topic_id TEXT,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 4.16 material_links
```sql
CREATE TABLE material_links (
  id TEXT PRIMARY KEY,
  material_id TEXT NOT NULL,
  linked_type TEXT NOT NULL,
  linked_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (material_id) REFERENCES materials(id)
);
```

### 4.17 focus_events
```sql
CREATE TABLE focus_events (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  duration_seconds INTEGER,
  notes TEXT,
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);
```

### 4.18 streaks
```sql
CREATE TABLE streaks (
  id TEXT PRIMARY KEY,
  streak_type TEXT NOT NULL,
  current_count INTEGER NOT NULL DEFAULT 0,
  best_count INTEGER NOT NULL DEFAULT 0,
  last_increment_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 4.19 rewards
```sql
CREATE TABLE rewards (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  xp_delta INTEGER NOT NULL DEFAULT 0,
  coins_delta INTEGER NOT NULL DEFAULT 0,
  context_type TEXT,
  context_id TEXT,
  created_at TEXT NOT NULL
);
```

### 4.20 settings
```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### 4.21 sync_events
```sql
CREATE TABLE sync_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL,
  details_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

## 5. State Machines

### Session states
```
planned → active → paused → active → completed
                              └──────────────→ abandoned
```

### Attempt states
```
started → completed → reviewed
```

### Error states
```
open → reviewing → resolved
             └──────────────→ reopened → reviewing
```

### Topic mastery states
```
locked → active → review_due → active
                       └──────────────→ kill_ready → mastered
```

### Derivation mastery states
```
active → kill_ready → mastered
(3 consecutive clean passes required for kill_ready transition)
```

### Drill item states (implicit via fields)
```
new → active (has due date) → mastered (30d+ interval, 3+ consecutive passes)
         └── failed → active (back to 1d interval)
```

---

## 6. Service Layer

All database access runs in Electron main process. Renderer communicates via typed IPC.

### Services

**PaperService**
- listPapers
- getPaperDetail
- createPaper
- updatePaper
- computePaperHealthScore

**QuestionService**
- listQuestionsByPaper
- getQuestionDetail
- createQuestion
- updateQuestion
- attachTopics
- computeQuestionStatus (pass count, best time, confidence avg, error count)

**TopicService**
- listTopics
- getTopicDetail
- createTopic
- updateMasteryState
- computeTopicMetrics (current reps, due drills, unresolved errors)

**DerivationService**
- listDerivationsByTopic
- getDerivationDetail
- createDerivation
- logDerivationAttempt
- computeDerivationStreak

**DrillService**
- createDrillSession (batch of due items)
- queueDueDrills (items with next_due_date ≤ today)
- queueFailedDrills
- submitDrillResult (updates interval, consecutive_passes, schedules next)
- rescheduleDrill

**SessionService**
- createSession
- startSession
- pauseSession
- resumeSession
- completeSession
- abandonSession
- trackSubtaskCompletion (stores timestamps and duration)
- logFocusEvent

**AttemptService**
- createAttempt
- completeAttempt
- reviewAttempt
- listAttemptsByQuestion

**ErrorService**
- createError
- resolveError
- reopenError
- listDueErrors (status = open OR review_due_date ≤ today)
- computeErrorAnalytics (by category, topic, trend)
- checkRepeated (same question + same category previously logged)

**MaterialService**
- importMaterial
- linkMaterial (to question | topic | derivation | error)
- listMaterialsByContext
- pinMaterial
- archiveMaterial

**ProgressService**
- computeDashboardSummary
- computePaperHealth (per paper composite score)
- computeWeakPaper (lowest composite score)
- computeWeeklyHours
- computeStreaks
- computeXP

**SettingsService**
- get (key)
- set (key, value)
- listAll

**SyncService**
- getWorkspacePath
- setWorkspacePath
- getLastBackupTime
- warnOnConflict

**BackupService**
- createSnapshot (timestamped JSON)
- exportFull (JSON all entities)
- importFromBackup (with pre-import snapshot)
- exportCSV (per entity type)

---

## 7. Computed Metrics

These are computed in application logic or SQL views, not stored as columns.

### Question status (per question)
- `attempted_count` — count of attempts
- `best_duration_seconds` — minimum duration across completed attempts
- `avg_confidence` — average confidence score across attempts
- `unresolved_error_count` — errors with status != 'resolved'
- `pass1_complete`, `pass2_complete`, `pass3_complete` — boolean flags
- `mastery_state` — derived from pass count and confidence avg

### Topic status (per topic)
- `current_reps` — count of completed attempts on linked questions
- `due_drills_count` — drill_items with next_due_date ≤ today
- `unresolved_error_count` — errors linked to this topic, not resolved
- `linked_question_count` — total questions tagged with this topic
- `recent_attempt_count` — attempts in last 7 days
- `mastery_state` — derived from reps, errors, confidence trend

### Paper health score (per paper)
Composite of:
- Coverage % (questions with ≥ 1 pass / total questions)
- Unresolved error count (higher = worse)
- Average confidence across all attempts (lower = worse)
- Average time delta vs target across timed attempts (higher overrun = worse)
- Days since last attempt (higher = worse)

Normalise each dimension 0–1, apply equal weights, invert to get health score 0–100.  
Paper with lowest health score = weak paper, highlighted on dashboard.

### Dashboard summary
- `streak_current` — from streaks table
- `weekly_hours` — sum of actual_duration_seconds / 3600 for sessions this week
- `due_errors_count` — errors with review_due_date ≤ today
- `due_drills_count` — drill_items with next_due_date ≤ today
- `weak_paper_id` — paper with lowest health score
- `total_xp` — sum of xp_delta from rewards
- `active_session_id` — any session with status = 'active'

---

## 8. Seed Data Structure

The coding agent must provide seed import templates for:

- `papers.csv` — id, name, code, year_range_start, year_range_end, question_count_per_year, target_time_seconds
- `questions.csv` — id, paper_id, year, question_number, sub_question, difficulty, target_duration_seconds
- `topics.csv` — id, paper_id, name, type, priority, target_reps
- `derivations.csv` — id, topic_id, name, final_form, skeleton_steps, common_failures, prerequisites
- `drill_items.csv` — id, topic_id, paper_id, prompt, answer, item_type, difficulty

Sample JSON fixtures must be included so the app is not empty on first launch.

---

## 9. Import / Export Requirements

### Import sources (v1)
- CSV: papers, topics, questions, drill items
- Folder import: materials (PDFs linked by path)
- JSON backup restore (full snapshot)

### Export targets (v1)
- Full JSON backup (all entities)
- CSV per entity: questions, errors, sessions, attempts
- Local SQLite file copy (manual backup option)

### Pre-import safety rule
Always create a timestamped snapshot before any import operation. Store in `/backups/pre-import-YYYY-MM-DD-HHmmss.json`.

---

## 10. Keyboard Shortcuts (v1)

| Shortcut | Action |
|---|---|
| `Ctrl+N` | New session |
| `Space` | Start / pause active timer |
| `Ctrl+Enter` | Complete current subtask |
| `Ctrl+E` | Add error (from active session) |
| `Ctrl+K` | Quick open / global search |
| `Ctrl+1` | Navigate to Dashboard |
| `Ctrl+2` | Navigate to Sessions |
| `Ctrl+3` | Navigate to Papers |
| `Ctrl+4` | Navigate to Topics |
| `Ctrl+5` | Navigate to Drills |
| `Ctrl+6` | Navigate to Errors |
| `Ctrl+7` | Navigate to Materials |
| `Ctrl+8` | Navigate to Progress |
| `Ctrl+9` | Navigate to Settings |

---

*End of Document 04: Data Architecture*
