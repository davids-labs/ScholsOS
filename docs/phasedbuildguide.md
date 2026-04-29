## **Yes. It needs more than 5 plans if you want it properly finished.**

Your **first plan** is basically:

```text
PLAN_00_FULL_INTEGRATION_COMMANDER
```

That is the “what are we building and what laws govern the build?” document.

After that, I would use **8 actual implementation plans**:

```text
PLAN_01_FOUNDATION_KERNEL
PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM
PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE
PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER
PLAN_05_EXECUTION_LOOP
PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS
PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC
PLAN_08_REPO_LOCK_POLISH_AND_FIELD_RELEASE
```

The **minimum usable repo-lock point** is after **Plan 05**. At that point, the app can import questions, run timed attempts, mark them, log errors, schedule retests, and show next actions. That matches the existing MVP success condition: import 20 questions, start a timed attempt, score it, log errors, see the reattempt queue, and start tomorrow from the dashboard. 

The **proper full lock point** is after **Plan 08**.

Given your extraction roadmap, Arc 0 is explicitly the “Electron Exit” week: build, test, deploy, archive, and then stop coding from May 5 onward.  So the strategy is:

```text
Minimum lock: PLAN_00 -> PLAN_05
Ideal lock:   PLAN_00 -> PLAN_08
Do not go past PLAN_08 before study begins.
```

---

# **Plan stack overview**

| **Plan** | **Name**                    | **Purpose**                                | **Repo state after completion**       |
| -------: | --------------------------- | ------------------------------------------ | ------------------------------------- |
|       00 | Full Integration Commander  | Supreme build law                          | Agents know the target                |
|       01 | Foundation Kernel           | Workspace, SQLite, IPC, settings           | App opens and persists                |
|       02 | Linear Object Model + UI    | Shared issue-style model and layout        | App feels structurally like Linear    |
|       03 | Import, Triage + Materials  | Get real content into the app fast         | You can import and classify questions |
|       04 | Study Graph + Proof Layer   | Papers, topics, derivations, founding docs | Your syllabus becomes operational     |
|       05 | Execution Loop              | Timer, attempts, marking, errors, retests  | **Minimum lockable app**              |
|       06 | Review Engine + AI Handoffs | Drills, SRS, kill tests, AI import/export  | App becomes a feedback machine        |
|       07 | Backup, Event Replay + Sync | Durable workspace across machines          | App can survive months                |
|       08 | Repo Lock + Field Release   | Polish, QA, freeze, archive                | **Final lockable repo**               |

Your new docs make the priority even clearer: the app must protect against fake hours, drift, and burnout, and a valid hour requires a clear task, a timer, and an output.  The AI manual also says every AI interaction must produce an artifact: drill, mark, correction, flashcard, rubric, or retest.  So the app should be built around **evidence-producing workflows**, not beautiful planning.

---

# **PLAN_01_FOUNDATION_KERNEL**

````markdown
# Schols OS / The Ghost
## PLAN_01_FOUNDATION_KERNEL.md

**Status:** Implementation Plan  
**Depends on:** PLAN_00_FULL_INTEGRATION_COMMANDER  
**Primary agent:** Codex Architect Agent  
**Support agent:** Copilot Setup/Admin Agent  
**Goal:** Build the permanent local-first app foundation.

---

# 1. Purpose

This plan turns the repaired scaffold into the real Schols OS kernel.

After this plan, the app should:

- open reliably,
- create or load a workspace,
- create the required folder structure,
- create a SQLite database,
- run migrations idempotently,
- expose typed IPC,
- persist settings,
- show a Linear-style shell,
- and survive restart.

This is not yet the study app. This is the operating foundation.

---

# 2. Product reason

Schols OS is meant to become the daily command centre for the campaign. It cannot depend on fragile browser state, fake localStorage, random folders, or cloud availability. The existing build plan says the first milestone must include Electron, React, TypeScript, Tailwind, primary routes, SQLite in the main process, typed IPC, workspace settings, core layout, and dark mode. :contentReference[oaicite:4]{index=4}

This plan exists so every later feature writes into the same safe architecture.

---

# 3. Scope

## Build

- Workspace picker.
- Workspace open/create flow.
- Workspace folder creator.
- SQLite database file creation.
- Migration runner.
- Settings persistence.
- Typed IPC foundation.
- Activity event base table.
- Domain event base table.
- App health diagnostics.
- Linear-style shell placeholder.
- Primary routes.
- README update.

## Do not build

- Timer engine.
- Import wizard.
- Question bank.
- Error ledger.
- Analytics.
- Git sync.
- Focus mode.
- Browser extension.
- AI calls.
- Full dashboards.

---

# 4. Folder structure

The app source repo should use:

```text
/src
  /main
    /db
      connection.ts
      migrations.ts
      migrate.ts
      schema-version.ts
    /ipc
      registerIpcHandlers.ts
      ipcResult.ts
    /services
      workspaceService.ts
      settingsService.ts
      activityService.ts
      domainEventService.ts
      dbHealthService.ts
    main.ts

  /preload
    preload.ts

  /renderer
    /components
      /app-shell
      /navigation
      /command-menu
      /status
      /feedback
    /routes
      Dashboard.tsx
      Inbox.tsx
      MyDay.tsx
      Sessions.tsx
      Papers.tsx
      Questions.tsx
      Topics.tsx
      Drills.tsx
      Errors.tsx
      Materials.tsx
      Progress.tsx
      Settings.tsx
    /styles
      globals.css
    App.tsx
    main.tsx

  /shared
    /ipc
      channels.ts
      contracts.ts
      types.ts
    /types
      base.ts
      workspace.ts
      settings.ts
      activity.ts
      domainEvent.ts
    /validation
      workspaceSchemas.ts
      settingsSchemas.ts
    /constants
      app.ts
````

Workspace data folder should be created as:

```text
/ScholsOS-Workspace/
  schols.db
  workspace.json

  /events/
  /materials/
    /papers/
    /tutorials/
    /lectures/
    /solutions/
    /screenshots/
    /handwritten/
    /ai_outputs/

  /founding_docs/
  /exports/
  /backups/
    /daily/
    /weekly/
    /pre_import/
    /pre_migration/

  /sync/
  /templates/
```

---

# 5. Core data tables

This plan creates only the base infrastructure tables.

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  root_path TEXT NOT NULL,
  device_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_events (
  id TEXT PRIMARY KEY,
  entity_type TEXT,
  entity_id TEXT,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS domain_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  schema_version INTEGER NOT NULL,
  occurred_at TEXT NOT NULL,
  synced_at TEXT
);
```

---

# 6. Typed IPC contracts

Implement only these service groups:

```ts
workspace.getCurrent()
workspace.create(input)
workspace.open(input)
workspace.getFolderStatus()

settings.get(key)
settings.set(key, value)
settings.getAll()

db.healthCheck()
db.getSchemaVersion()

activity.listRecent()
activity.createSystemEvent(input)

app.healthCheck()
```

Every IPC response must use:

```ts
type IpcResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: {
        code: string;
        message: string;
        details?: unknown;
      };
    };
```

---

# 7. Canonical write rule

Every write in this plan must follow:

```text
renderer
-> preload API
-> typed IPC
-> Zod validation
-> main-process service
-> SQLite transaction
-> activity event if meaningful
-> domain event if state-changing
-> typed result
```

No renderer code may import `better-sqlite3`, `fs`, or Node filesystem APIs directly.

---

# 8. UI scope

Create a Linear-style shell only:

```text
Sidebar
Top command/search placeholder
Main route outlet
Optional right detail pane placeholder
Settings health panel
```

Primary routes:

```text
/dashboard
/inbox
/my-day
/sessions
/papers
/questions
/topics
/drills
/errors
/materials
/progress
/settings
```

Each route should show:

* title,
* purpose sentence,
* primary action placeholder,
* empty state placeholder.

---

# 9. Settings screen

Settings must show:

* current workspace path,
* workspace status,
* database health,
* schema version,
* device ID,
* app version placeholder,
* button: Create Workspace,
* button: Open Workspace,
* button: Run Health Check.

---

# 10. Acceptance tests

## Manual

* App opens.
* User can create workspace.
* Workspace folder structure appears on disk.
* `schols.db` appears in workspace.
* Migrations table exists.
* Settings persist after restart.
* Sidebar routes work.
* Health check returns OK.
* Recent system activity shows workspace creation.

## Terminal

```bash
npm install
npm run typecheck
npm run lint
npm run dev
```

If lint is not configured, document that.

---

# 11. Definition of done

PLAN_01 is done only when:

* workspace create/open works,
* database file is created,
* migrations are idempotent,
* IPC health checks work,
* no product persistence uses localStorage/sessionStorage,
* app survives restart,
* README documents the architecture,
* handoff report is complete.

---

# 12. Agent prompt

```text
You are the Codex Architect Agent for Schols OS / The Ghost.

Read:
- PLAN_00_FULL_INTEGRATION_COMMANDER.md
- PLAN_01_FOUNDATION_KERNEL.md
- 02_CONSTITUTION.md
- 04_DATA_ARCHITECTURE.md
- 05_BUILD_AND_WORKFLOWS.md

Implement PLAN_01 only.

Do not build questions, timer, imports, analytics, sync, focus mode, or AI features.

Build:
- workspace create/open,
- workspace folder structure,
- SQLite init,
- migration runner,
- settings persistence,
- typed IPC foundation,
- activity_events base table,
- domain_events base table,
- app health diagnostics,
- Linear-style shell routes,
- Settings health panel.

Obey:
- SQLite only in Electron main process.
- Renderer only uses preload-exposed APIs.
- Zod validate writes.
- Use typed IPC results.
- ISO 8601 UTC timestamps.
- Generate IDs consistently.
- No network calls.
- No AI APIs.

Return a handoff report.
```

````

---

# **PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM**

```markdown
# Schols OS / The Ghost
## PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM.md

**Status:** Implementation Plan  
**Depends on:** PLAN_01_FOUNDATION_KERNEL  
**Primary agent:** Codex Frontend/Architecture Agent  
**Support agent:** Copilot UI Scaffold Agent  
**Goal:** Build the shared Linear-style object model and reusable UI system.

---

# 1. Purpose

This plan creates the shared “everything is an issue” layer.

After this plan, the app should have:

- a universal base entity model,
- status systems,
- priorities,
- labels,
- linked objects,
- activity logs,
- list/detail UI primitives,
- reusable status pills,
- reusable priority badges,
- saved view infrastructure,
- command menu shell,
- and keyboard navigation primitives.

The app should begin to feel like Schols OS, not just an Electron shell.

---

# 2. Product reason

The coding-agent pack defines Schols OS as a Linear-inspired study operating system where the objects are papers, questions, topic nodes, attempts, errors, derivations, founding documents, drills, timed sessions, simulations, analytics, and weekly audits. It explicitly maps Linear concepts to Schols objects: workspace to Schols workspace, team to paper/domain, issue to study object, project to study campaign, cycle to study sprint, triage to intake queue, view to filtered work queue, priority to exam risk, and command menu to universal action launcher. :contentReference[oaicite:5]{index=5}

This plan builds that system before specific features get messy.

---

# 3. Scope

## Build

- Shared base entity types.
- Status enums.
- Priority enums.
- Label model.
- Linked object model.
- Activity log UI.
- Entity list primitive.
- Entity row primitive.
- Detail pane primitive.
- Metadata grid primitive.
- Status pill.
- Priority badge.
- Tag/label pill.
- View/filter scaffold.
- Command menu shell.
- Keyboard navigation utility.
- Empty/loading/error state components.

## Do not build

- Full question CRUD.
- Full attempt engine.
- Import wizard.
- Timer engine.
- Real analytics.
- Sync.
- Focus blocking.
- Browser extension.

---

# 4. Shared domain model

Create these shared types:

```ts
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

export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';

export type BaseEntity = {
  id: string;
  entityType: EntityType;
  title: string;
  description?: string | null;
  status: string;
  priority?: Priority | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
};
````

Priority meanings:

```text
P0 = Award-killer
P1 = High ROI / likely
P2 = Normal
P3 = Maintenance
P4 = Low ROI
```

---

# 5. Status systems

Create central status definitions.

## Question status

```text
Triage
Backlog
Ready
Active
Attempted
Marked
Reattempt Due
Kill Ready
Mastered
Archived
```

## Attempt status

```text
Planned
Running
Submitted
Marking
Marked
Reviewed
Superseded
```

## Error status

```text
Open
Patch Planned
Patch In Progress
Retest Due
Resolved
Recurring
Archived
```

## Topic status

```text
Locked
Active
Drill Ready
Kill Ready
Passed
Decaying
Retired
```

## Founding document status

```text
Missing
Draft
Usable
Gold
Needs Repair
```

## Material status

```text
Triage
Ready
Pinned
Archived
Missing File
```

---

# 6. Database additions

Add generic label/link/view tables.

```sql
CREATE TABLE labels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  color_token TEXT,
  label_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE label_links (
  id TEXT PRIMARY KEY,
  label_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (label_id) REFERENCES labels(id)
);

CREATE TABLE entity_links (
  id TEXT PRIMARY KEY,
  from_entity_type TEXT NOT NULL,
  from_entity_id TEXT NOT NULL,
  to_entity_type TEXT NOT NULL,
  to_entity_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE views (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  entity_type TEXT,
  filter_json TEXT NOT NULL,
  sort_json TEXT NOT NULL,
  icon TEXT,
  is_system INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

# 7. UI primitives

Build these components:

```text
<AppShell />
<Sidebar />
<TopCommandBar />
<CommandMenu />
<EntityList />
<EntityRow />
<DetailPane />
<MetadataGrid />
<ActivityLog />
<StatusPill />
<PriorityBadge />
<LabelPill />
<EmptyState />
<LoadingState />
<ErrorState />
<PageHeader />
<PrimaryActionBar />
```

---

# 8. Linear-style layout

Default screen layout:

```text
┌──────────────────────────────────────────────────────────────┐
│ Top command/search bar                                        │
├───────────────┬────────────────────────────┬─────────────────┤
│ Sidebar       │ Main list / matrix / view   │ Detail pane      │
│               │                            │                 │
│ Navigation    │ Dense object rows           │ Metadata/actions │
│ Views         │ Keyboard selected item      │ Activity log     │
└───────────────┴────────────────────────────┴─────────────────┘
```

The app should not use giant dashboard cards as the default for everything. Lists are the main interface.

---

# 9. Sidebar

Implement structure:

```text
Schols OS

Inbox / Triage
My Day
Now Playing

Papers
  Paper 1
  Paper 2
  Paper 3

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

Counts may be placeholder until real data exists.

---

# 10. Command menu shell

Shortcut:

```text
Ctrl+K
```

Command menu actions for now:

```text
Go to Dashboard
Go to Inbox
Go to My Day
Go to Questions
Go to Errors
Go to Materials
Go to Settings
Create Placeholder Item
Run Health Check
Open Workspace Folder
```

Future actions should be registered through a central command registry.

---

# 11. Keyboard navigation

Implement reusable list keyboard support:

```text
ArrowDown / J = next row
ArrowUp / K = previous row
Enter = open selected detail
Esc = close detail/modal
Ctrl+K = command menu
N = new item placeholder
```

---

# 12. Demo data

Create lightweight seed/demo objects only if workspace is empty:

* 3 paper shells,
* 5 labels,
* 5 system views,
* 3 placeholder questions,
* 2 placeholder errors,
* 1 placeholder drill.

These must be clearly marked as sample data and removable.

---

# 13. Acceptance tests

* Sidebar renders.
* Command menu opens with Ctrl+K.
* EntityList can render mixed sample objects.
* DetailPane opens when row is selected.
* StatusPill renders each status.
* PriorityBadge renders P0-P4.
* ActivityLog renders recent events.
* All primary routes still work.
* Settings health panel still works.
* Typecheck passes.

---

# 14. Definition of done

PLAN_02 is done only when:

* the app has a reusable Linear-style shell,
* object rows are reusable,
* detail panes are reusable,
* statuses/priorities/labels have a single source of truth,
* command menu shell works,
* keyboard list navigation works,
* no feature-specific screen invents its own layout pattern.

---

# 15. Agent prompt

```text
You are the UI/Object Model Agent for Schols OS.

Read:
- PLAN_00_FULL_INTEGRATION_COMMANDER.md
- PLAN_01_FOUNDATION_KERNEL.md
- PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM.md
- schols_os_coding_agent_behavior_workflow_pack.md

Implement PLAN_02 only.

Build the shared Linear-style object model and reusable UI primitives.

Do not build full questions, attempts, imports, timer, analytics, sync, focus mode, or AI features.

Acceptance:
- EntityList and DetailPane work with seed/demo entities.
- Sidebar and command menu behave correctly.
- Status and priority systems are centralised.
- All routes still work.
- Typecheck passes.

Return a handoff report.
```

````

---

# **PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE**

```markdown
# Schols OS / The Ghost
## PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE.md

**Status:** Implementation Plan  
**Depends on:** PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM  
**Primary agent:** Codex Data/Import Agent  
**Support agent:** Copilot Template/Admin Agent  
**Goal:** Make real source material enter the app quickly and safely.

---

# 1. Purpose

This plan builds the intake system.

After this plan, the user should be able to:

- import CSV files,
- import JSON files,
- import material files,
- paste screenshots from clipboard,
- preview import rows,
- validate rows,
- detect duplicates,
- put incomplete items into Triage,
- and create pre-import backups.

This is where the app stops being a shell and starts eating real Schols material.

---

# 2. Product reason

The Schols method starts with collecting source materials, extracting every question, classifying every question by paper/topic/technique/difficulty/trick, and creating founding documents for each topic. :contentReference[oaicite:6]{index=6} The AI manual also warns that a bank without tags is junk volume and that generated material must have topic, trigger, difficulty, expected time, and answer-key status. :contentReference[oaicite:7]{index=7}

So import is not just “upload files.” It is the first stage of the execution machine.

---

# 3. Scope

## Build

- Import dashboard.
- CSV import engine.
- JSON import engine.
- Template generator.
- Row preview.
- Column mapping.
- Zod validation.
- Duplicate detection.
- Import report.
- Pre-import backup snapshot.
- Triage queue.
- Source document records.
- Material file import.
- Clipboard image capture.
- Screenshot storage.
- Lightbox image preview.
- Import guide.

## Do not build

- Full question attempt engine.
- Full error ledger.
- Git sync.
- AI APIs.
- OCR engine.
- Browser extension.
- Advanced analytics.

---

# 4. Import types

Support templates for:

```text
papers.csv
source_documents.csv
questions.csv
topics.csv
techniques.csv
drills.csv
derivations.csv
materials_manifest.csv
attempts.csv
errors.csv
ai_marking_feedback.json
backup_YYYY-MM-DD.json
````

The existing coding-agent pack already defines schemas for questions, topics, drills, attempts, errors, full backup, external AI marking import, and founding document Markdown.  

---

# 5. Database additions

```sql
CREATE TABLE source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL,
  original_filename TEXT,
  stored_path TEXT,
  file_hash TEXT,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  ocr_status TEXT NOT NULL DEFAULT 'unknown',
  metadata_json TEXT,
  status TEXT NOT NULL DEFAULT 'Triage',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE resource_attachments (
  id TEXT PRIMARY KEY,
  source_document_id TEXT,
  original_filename TEXT NOT NULL,
  stored_path TEXT NOT NULL,
  file_hash TEXT NOT NULL,
  mime_type TEXT,
  size_bytes INTEGER,
  attachment_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE import_jobs (
  id TEXT PRIMARY KEY,
  import_type TEXT NOT NULL,
  filename TEXT,
  status TEXT NOT NULL,
  total_rows INTEGER,
  imported_count INTEGER DEFAULT 0,
  updated_count INTEGER DEFAULT 0,
  skipped_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  report_json TEXT,
  backup_path TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE import_rows (
  id TEXT PRIMARY KEY,
  import_job_id TEXT NOT NULL,
  row_number INTEGER NOT NULL,
  status TEXT NOT NULL,
  raw_json TEXT NOT NULL,
  normalized_json TEXT,
  error_json TEXT,
  created_entity_type TEXT,
  created_entity_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (import_job_id) REFERENCES import_jobs(id)
);
```

---

# 6. Import workflow

## Step 1 — User chooses import type

```text
Settings
-> Import / Export
-> Import Questions CSV
```

## Step 2 — App creates pre-import snapshot

Before importing anything, create:

```text
/backups/pre_import/pre_import_<timestamp>.json
```

## Step 3 — Preview

Show:

* first 20 rows,
* detected columns,
* missing required fields,
* warnings,
* duplicate candidates,
* trust level,
* estimated created records.

## Step 4 — Column mapping

If headers are wrong, allow user to map:

```text
CSV column -> schema field
```

## Step 5 — Validation

Each row gets:

```text
Valid
Warning
Invalid
Duplicate
Needs Triage
```

## Step 6 — Commit

Valid rows are inserted inside transaction batches.

## Step 7 — Report

Show:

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

# 7. Triage queue

Triage is a first-class route:

```text
/inbox
```

Triage items should include:

* raw item preview,
* source file,
* missing fields,
* suggested paper/year/question,
* duplicate candidates,
* suggested tags,
* buttons: Accept, Edit, Merge, Archive, Mark Ready.

Keyboard shortcuts:

```text
A = accept suggestion
T = add topic
D = set difficulty
R = mark ready
M = merge duplicate
S = skip
```

---

# 8. Material capture

## File import

User can drag/drop:

```text
PDF
PNG/JPG
Markdown
TXT
DOCX-exported text
CSV
JSON
```

Material import pipeline:

```text
drag file
-> compute hash
-> check duplicate
-> copy into workspace/materials/*
-> create source_documents/resource_attachments
-> ask metadata
-> status Triage or Ready
```

## Clipboard screenshot import

Required because question entry friction is dangerous.

Workflow:

```text
Win+Shift+S
-> copy screenshot
-> New Question or New Material
-> Ctrl+V
-> Electron main process saves PNG
-> attachment record created
```

Store screenshots in:

```text
/materials/screenshots/YYYY/MM/
```

Extra Features specifically flags image-first data, clipboard support, screenshot vaulting, and lightbox viewing as the ADHD-proof way to get from “finding a question” to “executing the attempt” quickly. 

---

# 9. Services

Implement typed service groups:

```text
imports
materials
sourceDocuments
templates
triage
backupSnapshot
```

IPC methods:

```ts
imports.previewCsv(input)
imports.commitCsv(input)
imports.getJob(id)
imports.listJobs()
imports.generateTemplates()
imports.openTemplatesFolder()

materials.importFiles(input)
materials.pasteClipboardImage(input)
materials.list(input)
materials.get(id)
materials.linkToEntity(input)
materials.openFile(id)
materials.revealInFolder(id)

triage.list(input)
triage.updateItem(input)
triage.markReady(input)
triage.mergeDuplicate(input)
```

---

# 10. UI screens

## Import / Export screen

Sections:

* Import Questions CSV.
* Import Topics CSV.
* Import Drills CSV.
* Import Materials Manifest.
* Import AI Marking Feedback JSON.
* Restore from Backup JSON.
* Generate Templates.
* Open Templates Folder.

## Import preview modal

Shows:

* row table,
* validation badges,
* duplicate warnings,
* column mapping,
* commit button.

## Import report screen

Shows:

* imported,
* updated,
* skipped,
* invalid,
* needs triage,
* backup path,
* errors table.

## Inbox/Triage

Linear-style dense list + detail pane.

## Materials Vault basic

List imported materials with:

* title,
* type,
* status,
* trust level,
* linked objects count,
* created date.

---

# 11. Trust levels

Use AI manual trust levels:

```text
Gold = official papers, tutorials, lecture notes
Silver = textbooks / verified notes
Bronze = AI-generated but checked
Untrusted = AI first draft
```

No AI-generated material enters the trusted drill bank unless verified, tagged, and purposeful. 

---

# 12. Acceptance tests

* Generate template CSV files.
* Import valid questions CSV.
* Import invalid CSV and show errors.
* Detect duplicate year/paper/question/subquestion.
* Import material PDF.
* Import screenshot from clipboard.
* Link material to placeholder entity.
* Triage incomplete question.
* Mark triage item Ready.
* Pre-import backup appears.
* Import report persists.
* Restart app and imported items remain.

---

# 13. Definition of done

PLAN_03 is done only when:

* user can import at least 20 questions,
* invalid rows are not silently accepted,
* duplicates are handled,
* screenshot paste works,
* materials are copied into workspace,
* triage queue exists,
* backup is created before import,
* import templates exist,
* README explains import format.

---

# 14. Agent prompt

```text
You are the Import/Triage Agent for Schols OS.

Read:
- PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE.md
- schols_os_coding_agent_behavior_workflow_pack.md
- Schols_AI_Leverage_Operating_Manual.pdf summary if available

Implement PLAN_03 only.

Build:
- import templates,
- import preview,
- CSV/JSON validation,
- duplicate detection,
- import report,
- pre-import backup,
- source documents,
- materials vault basics,
- clipboard screenshot capture,
- triage queue.

Do not build timer, attempts, full analytics, sync, focus mode, browser extension, or AI APIs.

Return a handoff report.
```

````

---

# **PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER**

```markdown
# Schols OS / The Ghost
## PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER.md

**Status:** Implementation Plan  
**Depends on:** PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE  
**Primary agent:** Codex Domain/Data Agent  
**Support agent:** Codex Frontend Agent  
**Goal:** Turn imported material into a real Schols study graph.

---

# 1. Purpose

This plan builds the academic substrate:

- Papers.
- Questions.
- Topic nodes.
- Techniques.
- Four-facet tagging.
- Kill-Zone Matrix.
- Derivations.
- Formula/rote items.
- Founding documents.
- Material links.
- Schols Twist library.

After this plan, the app knows what the user is studying.

---

# 2. Product reason

The official Schols syllabus covers three major exam papers: Engineering Science I in mathematics/computer science, Engineering Science II in mechanics/materials, and Engineering Science III in electronics/electricity/instrumentation, each with its own attempted-question structure. :contentReference[oaicite:12]{index=12} The Proof Layer defines 8 sections, 74 techniques, 54 high-ROI items, and strict rote/derivation/kill-test standards. :contentReference[oaicite:13]{index=13}

This plan operationalises that into the app.

---

# 3. Scope

## Build

- Papers CRUD.
- Question CRUD.
- Bulk Paper Creator.
- Kill-Zone Matrix.
- Topic Node Matrix.
- Technique database.
- Four-facet tagging schema.
- Question-topic links.
- Technique links.
- Derivation records.
- Founding documents.
- Markdown editor/preview.
- KaTeX/LaTeX rendering.
- Material linking.
- Schols Twist capture and review view.

## Do not build

- Full timer.
- Full attempt marking.
- Error retest engine.
- SRS algorithm.
- Git sync.
- Advanced analytics.
- Browser extension.

---

# 4. Four-facet tagging schema

Every question/drill/derivation should support:

```text
Facet 1: Domain Layer
Facet 2: Topic Family
Facet 3: Technique / Proof Layer
Facet 4: Asset Type & Standard
````

Examples:

```text
Domain: P2-Mechanics
Topic Family: T-Statics-Structures
Technique: Tech-FBD, Tech-Moments
Asset Type: Type-PPQ
```

Use the existing Tagging System document as seed data.

---

# 5. Database tables

```sql
CREATE TABLE papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_number INTEGER NOT NULL,
  code TEXT,
  year_range_start INTEGER,
  year_range_end INTEGER,
  question_count_per_year INTEGER,
  target_time_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  question_number TEXT NOT NULL,
  subquestion TEXT,
  title TEXT,
  raw_text TEXT,
  clean_text TEXT,
  image_attachment_id TEXT,
  marks_available INTEGER,
  estimated_minutes INTEGER,
  difficulty INTEGER,
  status TEXT NOT NULL DEFAULT 'Triage',
  priority TEXT,
  schols_twist TEXT,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  source_document_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);

CREATE TABLE topic_nodes (
  id TEXT PRIMARY KEY,
  paper_id TEXT,
  module_code TEXT,
  topic_name TEXT NOT NULL,
  parent_topic_id TEXT,
  topic_type TEXT NOT NULL,
  roi_band TEXT,
  roi_score INTEGER,
  roteability_score INTEGER,
  insight_demand INTEGER,
  friction_score INTEGER,
  exam_frequency INTEGER,
  priority_tier TEXT,
  mastery_standard TEXT,
  target_reps INTEGER DEFAULT 0,
  current_reps INTEGER DEFAULT 0,
  timed_attempts INTEGER DEFAULT 0,
  latest_score_percent INTEGER,
  confidence INTEGER,
  status TEXT NOT NULL DEFAULT 'Locked',
  review_due_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE techniques (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  topic_family TEXT,
  roi_band TEXT,
  rote_standard TEXT,
  derivation_standard TEXT,
  kill_test TEXT,
  source_reference TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE question_topics (
  question_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  PRIMARY KEY (question_id, topic_id)
);

CREATE TABLE question_techniques (
  question_id TEXT NOT NULL,
  technique_id TEXT NOT NULL,
  PRIMARY KEY (question_id, technique_id)
);

CREATE TABLE derivations (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  final_form_latex TEXT,
  skeleton_steps_markdown TEXT,
  first_principle TEXT,
  common_failures TEXT,
  kill_test TEXT,
  best_time_seconds INTEGER,
  clean_streak INTEGER DEFAULT 0,
  peek_count INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE founding_documents (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  markdown_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_from TEXT,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE material_links (
  id TEXT PRIMARY KEY,
  material_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

---

# 6. Bulk Paper Creator

Cold-start entry must be fast.

Workflow:

```text
Create Paper Skeleton
-> Paper number
-> Year range
-> Questions per paper
-> Subquestion pattern
-> Default estimated minutes
-> Create question shells
```

Example:

```text
Paper 2
Years: 2014-2025
Questions: 1-7
Subquestions: a,b,c
Default status: Triage
```

This prevents the app from becoming database admin instead of study.

---

# 7. Kill-Zone Matrix

Route:

```text
/papers/:paperId
```

Rows:

```text
Exam years
```

Columns:

```text
Question numbers
```

Cell shows:

* status,
* pass count,
* best score,
* best time,
* confidence,
* error count,
* speed risk flag.

Actions:

* Open question detail.
* Start timed attempt placeholder.
* Mark pass manually.
* Attach material.
* Edit tags.

---

# 8. Topic Node Matrix

Route:

```text
/topics
```

Views:

* by paper,
* by topic family,
* by ROI,
* by proof layer,
* by mastery standard,
* by due review.

Each topic node detail shows:

* linked questions,
* linked errors placeholder,
* linked materials,
* derivations,
* founding doc,
* reps,
* mastery state,
* kill-test standard.

---

# 9. Proof Layer engine base

Do not build full SRS yet. Build records and manual logging.

For each technique/derivation:

* rote prompt,
* final expression,
* derivation skeleton,
* first principle,
* kill test,
* common failure points,
* linked questions.

The Proof Layer standard says rote means writing the final expression in under 5 seconds, derivation means rebuilding from primitive law on a blank page, and failing a kill test means the user does not move on. 

---

# 10. Founding documents

Each founding doc should follow this Markdown structure:

```markdown
---
topic_id: TOP-P3-CIR-001
status: usable
created_from: ai_handoff
last_reviewed: 2026-05-04
---

# Topic Name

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

This mirrors the existing founding document schema. 

---

# 11. Schols Twist Library

Every question already has a `schols_twist` field. This plan makes it useful.

Create route:

```text
/topics/:topicId/twists
```

Shows:

* twist text,
* linked question,
* year,
* paper,
* technique,
* attempt status,
* whether twist caused error.

Purpose:

```text
Turn examiner tricks into reviewable patterns.
```

---

# 12. LaTeX rendering

Implement KaTeX rendering for:

* question text,
* derivation final form,
* derivation skeleton,
* founding docs,
* drill prompts,
* corrected solutions later.

Use original content only. No external API.

---

# 13. UI screens

* `/papers`
* `/papers/:paperId`
* `/questions`
* `/questions/:questionId`
* `/topics`
* `/topics/:topicId`
* `/techniques`
* `/derivations`
* `/founding-docs`
* `/materials`
* `/twists`

All use EntityList + DetailPane.

---

# 14. Acceptance tests

* Create paper.
* Bulk create 5 years of question shells.
* Import questions and link to paper.
* Tag question with topic and technique.
* Open Kill-Zone Matrix.
* Open question detail.
* Attach screenshot/material.
* Create topic node.
* Create derivation.
* Create founding doc.
* Render LaTeX.
* View twists by topic.
* Restart app and data persists.

---

# 15. Definition of done

PLAN_04 is done only when:

* full paper -> question -> topic -> technique -> material graph exists,
* Kill-Zone Matrix works,
* topic node matrix works,
* derivation records exist,
* founding docs exist as files and records,
* four-facet tagging is usable,
* cold-start paper creation is fast.

---

# 16. Agent prompt

```text
You are the Study Graph Agent for Schols OS.

Implement PLAN_04 only.

Build:
- Papers CRUD,
- Bulk Paper Creator,
- Questions CRUD,
- Kill-Zone Matrix,
- Topic Nodes,
- Techniques,
- four-facet tagging,
- Derivations,
- Founding Documents,
- Material links,
- Schols Twist Library,
- KaTeX rendering.

Do not build full timer, marking, error retest, sync, focus mode, or AI APIs.

Return a handoff report.
```

````

---

# **PLAN_05_EXECUTION_LOOP**

```markdown
# Schols OS / The Ghost
## PLAN_05_EXECUTION_LOOP.md

**Status:** Implementation Plan  
**Depends on:** PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER  
**Primary agent:** Codex Execution Agent  
**Support agent:** Codex UI Agent  
**Goal:** Build the minimum complete study loop.

---

# 1. Purpose

This is the most important plan.

After this plan, the app should support the permanent loop:

```text
question
-> timed attempt
-> submit evidence
-> mark
-> log errors
-> schedule retest
-> dashboard next action
````

This is the first point where the repo can be locked if time runs out.

---

# 2. Product reason

The Execution Template says a valid hour requires focused work with a clear task, a timer, and an output. It also says every evening should end with tomorrow’s first task chosen and every week should end with a written review of hours, weak topics, repeated errors, and one correction. 

This plan makes that possible in software.

---

# 3. Scope

## Build

* Session planner.
* Active session.
* Timer engine.
* Timer persistence.
* Subtask splits.
* 126-minute exam mode.
* Attempt logger.
* Attempt attachment.
* Marking records.
* Contamination flags.
* Error ledger.
* Error taxonomy.
* Retest scheduling.
* Reattempt queue.
* Dashboard next-action card.
* Basic daily plan.
* Basic My Day.
* Attempt report.
* AI handoff bundle export for marking.

## Do not build

* SRS drill algorithm.
* Full Git sync.
* Advanced analytics.
* Browser extension.
* Full focus blocker.
* Advanced gamification.
* AI API calls.

---

# 4. Database tables

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  session_type TEXT NOT NULL,
  status TEXT NOT NULL,
  paper_id TEXT,
  planned_duration_seconds INTEGER,
  actual_duration_seconds INTEGER,
  timer_mode TEXT NOT NULL,
  focus_mode TEXT NOT NULL DEFAULT 'off',
  started_at TEXT,
  paused_at TEXT,
  completed_at TEXT,
  abandoned_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE blocks (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  title TEXT NOT NULL,
  block_type TEXT NOT NULL,
  target_seconds INTEGER,
  actual_seconds INTEGER,
  sort_order INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE subtasks (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  block_id TEXT,
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  target_seconds INTEGER,
  started_at TEXT,
  completed_at TEXT,
  actual_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL,
  session_id TEXT,
  attempt_number INTEGER NOT NULL,
  mode TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT,
  submitted_at TEXT,
  marked_at TEXT,
  duration_seconds INTEGER,
  target_seconds INTEGER,
  score_raw REAL,
  marks_available REAL,
  score_percent REAL,
  confidence INTEGER,
  used_notes INTEGER NOT NULL DEFAULT 0,
  peeked_solution INTEGER NOT NULL DEFAULT 0,
  interrupted INTEGER NOT NULL DEFAULT 0,
  manual_time_adjusted INTEGER NOT NULL DEFAULT 0,
  ai_marked INTEGER NOT NULL DEFAULT 0,
  self_marked INTEGER NOT NULL DEFAULT 0,
  partial_attempt INTEGER NOT NULL DEFAULT 0,
  reflection_short TEXT,
  schols_twist_observed TEXT,
  next_action TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE marking_records (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL,
  marker_type TEXT NOT NULL,
  score_raw REAL,
  marks_available REAL,
  score_percent REAL,
  lost_marks_json TEXT,
  first_wrong_line TEXT,
  model_answer_markdown TEXT,
  feedback_markdown TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE errors (
  id TEXT PRIMARY KEY,
  attempt_id TEXT,
  question_id TEXT,
  topic_id TEXT,
  technique_id TEXT,
  title TEXT NOT NULL,
  error_type TEXT NOT NULL,
  error_subtype TEXT,
  severity TEXT NOT NULL,
  root_cause TEXT NOT NULL,
  lost_marks_estimate REAL,
  fix_action TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  repeated INTEGER NOT NULL DEFAULT 0,
  retest_due_at TEXT,
  resolved_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE daily_plans (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL UNIQUE,
  mission TEXT,
  capacity_level TEXT,
  status TEXT NOT NULL,
  plan_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

# 5. Timer engine

Timer modes:

```text
25-minute micro sprint
50-minute focus block
126-minute exam mode
Custom countdown
Stopwatch
```

The functional spec says the deep work timer should track per-question splits, target vs actual time, pace indicator, red-zone alerts, completion timestamp, overrun flag, and pause events. It also defines a 126-minute exam mode as 70% of a standard 180-minute paper. 

Timer persistence:

```text
Every 5 seconds:
- session status,
- timer state,
- elapsed time,
- current subtask,
- pause state,
- active question,
- wall-clock started_at.
```

On restart:

```text
Resume
Submit partial
Mark interrupted
Discard only if no work done
```

---

# 6. Attempt workflow

```text
Question detail
-> Start Attempt
-> choose mode
-> rules screen
-> timer starts
-> work externally
-> submit
-> attach scan/screenshot
-> status Submitted
-> mark
-> log errors
-> schedule retest
```

Modes:

```text
Learn
Drill
Kill-Zone
Reattempt
Exam Simulation
```

Attempt evidence:

* screenshot,
* scan,
* written summary,
* external AI feedback import later,
* marking notes.

---

# 7. Marking workflow

Marking screen fields:

```text
score_raw
marks_available
score_percent
confidence
first_wrong_line
lost marks table
method efficient?
notation exam-safe?
model answer markdown
next action
```

Marking can be:

```text
self_marked
ai_marked_external
tutor_marked
official_solution_checked
```

No AI API is allowed. AI marking means external manual workflow only.

---

# 8. Error taxonomy

Error types:

```text
Knowledge
Recognition
Execution
Structure
Time
Rigour
Setup
Algebra
Units
Diagram
Code Logic
Proof Gap
```

The AI manual’s error repair system uses root causes like knowledge, recognition, execution, structure, time, and rigour, then converts each error into a fix rule, drills, retest, and closure condition. 

Error severity:

```text
award_killer
major
minor
speed_risk
cosmetic
```

Error statuses:

```text
Open
Patch Planned
Patch In Progress
Retest Due
Resolved
Recurring
Archived
```

Resolution rule:

```text
Error cannot be marked Resolved unless linked retest attempt exists
OR user explicitly overrides with reason.
```

---

# 9. Retest scheduling

Default retest schedule:

```text
First retest: 48 hours
Second retest: 7 days
Third retest: 21 days
```

When error is logged:

```text
if severity = award_killer -> retest_due_at = now + 48h
if error_type = Knowledge -> create drill suggestion
if error_type = Time -> create speed ladder suggestion
if repeated = true -> priority P0
```

---

# 10. Reattempt queue

Route:

```text
/views/reattempt-queue
```

Sort by:

```text
P0 first
oldest due first
repeated errors first
weakest paper bonus
speed risk
```

Row fields:

```text
priority
question
topic
error type
due date
last score
last time
action
```

---

# 11. Dashboard / My Day

Dashboard required cards:

* Next Action.
* Resume Last Session.
* Morning Kill Test placeholder.
* Weakest Paper placeholder.
* Due Retests.
* Open Errors.
* Recent Attempts.
* Today’s Plan.

The spec says the dashboard must show today’s study target, resume/start buttons, Morning Kill Test, weak paper warning, recommended tasks, weekly hours, streak, recent errors, and upcoming drills. 

Daily plan generator v1:

```text
candidate tasks:
- overdue retests
- open P0 errors
- active cycle tasks placeholder
- neglected paper questions
- due drills placeholder

sort:
- priority
- due date
- weak paper
- recency decay
```

---

# 12. AI handoff bundle for marking

Export Markdown to clipboard:

```markdown
# AI Marking Bundle

## Question Metadata
- ID:
- Paper:
- Year:
- Topic:
- Difficulty:
- Target time:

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
7. JSON block matching Schols OS import schema.
```

This aligns with the existing handoff-bundle contract. 

---

# 13. UI screens

* Session launcher.
* Active session.
* Attempt submit.
* Attempt review.
* Marking form.
* Error modal.
* Error detail.
* Reattempt queue.
* My Day.
* Dashboard.
* Attempt report.

---

# 14. Acceptance tests

## Core loop test

1. Import or create question.
2. Tag it.
3. Start timed attempt.
4. Close app.
5. Reopen and resume timer.
6. Complete subtask.
7. Submit attempt.
8. Attach screenshot.
9. Mark attempt.
10. Log error.
11. Schedule retest.
12. Dashboard shows next action.
13. Reattempt queue shows item.

## Edge tests

* Abandon attempt.
* Submit partial.
* Pause session.
* Manual time adjustment flagged.
* Used notes flag.
* Peeked solution flag.
* Error cannot silently resolve without retest.
* Restart app after active timer.

---

# 15. Definition of done

PLAN_05 is done only when:

* full import -> attempt -> mark -> error -> retest -> dashboard loop works,
* timer survives restart,
* attempts are linked to questions,
* errors are linked to attempts/questions/topics,
* retest queue exists,
* dashboard gives a next action,
* AI handoff export works without AI API.

This is the minimum repo-lock point.

---

# 16. Agent prompt

```text
You are the Execution Loop Agent for Schols OS.

Implement PLAN_05 only.

Build:
- session planner,
- active session,
- timer persistence,
- subtasks,
- 126-minute mode,
- attempts,
- marking records,
- contamination flags,
- error ledger,
- retest scheduling,
- reattempt queue,
- dashboard next action,
- AI marking handoff export.

Do not build SRS, full sync, browser extension, advanced analytics, or AI APIs.

Acceptance:
A user can import/create a question, attempt it under timer, mark it, log an error, schedule a retest, and see the next action on the dashboard.

Return a handoff report.
```

````

---

# **PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS**

```markdown
# Schols OS / The Ghost
## PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS.md

**Status:** Implementation Plan  
**Depends on:** PLAN_05_EXECUTION_LOOP  
**Primary agent:** Codex Review/Algorithm Agent  
**Support agent:** Codex UI Agent  
**Goal:** Turn the app into a feedback-rate multiplier.

---

# 1. Purpose

This plan builds the review and repair layer:

- drill engine,
- spaced repetition,
- Morning Kill Test,
- derivation kill tests,
- repair packs,
- external AI import/export,
- weekly audit,
- salvage mode,
- holiday/decompression mode,
- weak-paper priority engine.

After this plan, Schols OS is no longer just a tracker. It becomes a repair machine.

---

# 2. Product reason

The AI manual says AI should increase feedback rate, not replace reps. It frames AI as extractor, drill factory, examiner, error analyst, red-team checker, Anki builder, and scheduler, but every AI session must end in a concrete saved artifact. :contentReference[oaicite:21]{index=21}

It also states that the correct model is a closed loop:

```text
Learn pattern -> targeted drill -> timed attempt -> AI marking -> error classification -> repair pack -> retest -> spaced review
````

So this plan builds the non-AI app infrastructure that catches those artifacts.

---

# 3. Scope

## Build

* Drill engine.
* Drill queue.
* Morning Kill Test.
* Pass/fail/shaky grading.
* Spaced repetition.
* Failed same-day requeue.
* Rote 5-second mode.
* Blank-page derivation mode.
* Repair pack records.
* External AI marking import.
* External AI drill import.
* Red-team trust gates.
* Weekly audit.
* Salvage Mode.
* Holiday Mode.
* Weak-paper priority engine.
* Speed-risk detector.
* Output-quality scoring.

## Do not build

* AI API calls.
* Automatic browser blocking.
* Full Git sync.
* Browser extension.
* Complex achievement game.
* Fancy visual unlocks beyond basic metrics.

---

# 4. Database tables

```sql
CREATE TABLE drill_items (
  id TEXT PRIMARY KEY,
  topic_id TEXT,
  technique_id TEXT,
  question_id TEXT,
  derivation_id TEXT,
  title TEXT NOT NULL,
  prompt_markdown TEXT NOT NULL,
  answer_markdown TEXT,
  drill_type TEXT NOT NULL,
  source_type TEXT NOT NULL,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  difficulty INTEGER,
  target_seconds INTEGER,
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_due_at TEXT,
  last_result TEXT,
  consecutive_passes INTEGER DEFAULT 0,
  total_attempts INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Unattempted',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE drill_results (
  id TEXT PRIMARY KEY,
  drill_item_id TEXT NOT NULL,
  session_id TEXT,
  result TEXT NOT NULL,
  duration_seconds INTEGER,
  confidence INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE repair_packs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  topic_id TEXT,
  error_id TEXT,
  root_cause TEXT NOT NULL,
  fix_rule TEXT NOT NULL,
  closure_condition TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE repair_pack_items (
  id TEXT PRIMARY KEY,
  repair_pack_id TEXT NOT NULL,
  linked_entity_type TEXT NOT NULL,
  linked_entity_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE weekly_audits (
  id TEXT PRIMARY KEY,
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  hours_completed REAL,
  attempts_completed INTEGER,
  errors_resolved INTEGER,
  repeated_errors_json TEXT,
  weakest_paper_id TEXT,
  top_topics_json TEXT,
  recommendation_json TEXT,
  user_reflection TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE holidays (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  mode TEXT NOT NULL,
  streak_freeze INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

---

# 5. Drill engine

Drill types:

```text
formula_recall
theorem_statement
derivation_skeleton
first_step_prompt
classification
trigger_phrase
error_variant
speed_ladder
code_structure
exam_script_template
```

Results:

```text
Pass
Fail
Shaky
Peeked
Skipped
```

SRS v1 rules:

```text
Fail -> later today
Shaky -> tomorrow
Pass 0 streak -> 3 days
Pass 1 streak -> 7 days
Pass 2 streak -> 14 days
Pass 3+ streak -> 30 days
Peeked -> reset streak
```

---

# 6. Morning Kill Test

Route/card:

```text
Dashboard -> Morning Kill Test
```

Default:

```text
5-15 items
highest priority due drills
P0/P1 topics first
failed yesterday first
weakest paper bonus
```

Flow:

```text
Prompt
-> 5-second self-check for rote items
-> reveal answer
-> Pass/Fail/Shaky
-> log result
-> schedule next
```

The existing build plan already defines Morning Kill Test as five high-priority due drill items, with failed items added to the day’s priority queue and dashboard updated afterward. 

---

# 7. Derivation Kill Tests

Modes:

```text
Rote 5s
Blank-page derivation
Scaffolded derivation
Missing-step test
First-principle reconstruction
```

Rules:

```text
Rote:
- target_seconds = 5
- fail if hesitation

Derivation:
- set target duration
- user reconstructs externally
- mark clean / peeked / failed
```

Extra Features explicitly says the app needs a dedicated Proof Layer engine where rote recall and derivation reconstruction are separate standards. 

---

# 8. Repair packs

Repair pack format:

```text
Topic:
Error pattern:
Root cause:
Fix rule:
Drills:
Retest:
Closure condition:
```

Default closure condition:

```text
90%+ on retest without notes
```

This directly follows the AI manual repair-pack format. 

---

# 9. AI handoff/import system

No AI APIs.

Build:

```text
Export AI Marking Bundle
Export Error Analyst Bundle
Export Drill Generator Bundle
Export Red-Team Checker Bundle
Import AI Marking JSON
Import Drill Pack JSON
Import Repair Pack JSON
Import Anki-style card JSON/CSV
```

Trust gates:

```text
Gold = official/source material
Silver = verified notes/textbooks
Bronze = checked AI-generated
Untrusted = first-draft AI
```

Validation gates:

* known topic family,
* checked answer key,
* believable difficulty,
* exam-relevant algebra/code,
* trains an actual needed skill.

No AI-generated material enters trusted drill bank without verified answer, topic tag, difficulty tag, and clear purpose. 

---

# 10. Salvage Mode

Trigger:

```text
Dashboard button: I am cooked
or no session started by threshold time
```

Generated micro-session:

```text
10 easy/medium drill items
2 oldest unresolved errors
1 short derivation reconstruction
1 small sub-question
1 optional topic note cleanup
```

The spec says Salvage Mode hides large scary task blocks, suppresses full paper simulations, shows achievable short-form tasks, and counts toward streak only through actual completion. 

---

# 11. Holiday Mode

Used for planned decompression periods like DC or Spain.

Behaviour:

* streak freezes,
* no overdue penalty accumulation,
* dashboard shows return ramp,
* first 48 hours after holiday suggests salvage/cold-start mode.

This prevents planned recovery from causing the system to feel broken.

---

# 12. Weekly audit

Weekly audit must answer:

```text
What is currently most likely to stop me clearing the floor?
```

Sections:

* hours completed,
* attempts completed,
* score trend by paper,
* weakest paper,
* weakest topic,
* most common error type,
* overdue reattempts,
* best win,
* next week focus,
* one thing to stop doing.

The Execution Template says weekly review should be numerical and diagnostic, not a diary entry. 

---

# 13. Weak-paper engine

Compute:

```ts
paperHealth =
  coverageScore
  - unresolvedErrorPenalty
  - lowConfidencePenalty
  - timeOverrunPenalty
  - staleAttemptPenalty
  + recentImprovementBonus;
```

Dashboard uses lowest paper health as floor risk.

This follows the product rule that the app should protect the weakest paper and optimise the minimum paper score. 

---

# 14. Acceptance tests

* Create drill item.
* Run Morning Kill Test.
* Failed item returns same day.
* Passed item schedules later.
* Run derivation kill test.
* Peek resets streak.
* Log error and generate repair pack.
* Import external AI marking JSON.
* Import external drill JSON as Untrusted/Bronze.
* Red-team validation changes trust level.
* Start Salvage Mode.
* Create Holiday Mode.
* Generate weekly audit.
* Dashboard shows weak paper.

---

# 15. Definition of done

PLAN_06 is done only when:

* drills are scheduled and reviewable,
* Morning Kill Test works,
* derivation kill tests work,
* repair packs exist,
* external AI artifacts can be imported without AI APIs,
* salvage mode works,
* weekly audit works,
* weak paper influences next actions.

---

# 16. Agent prompt

```text
You are the Review Engine Agent for Schols OS.

Implement PLAN_06 only.

Build:
- drill engine,
- SRS scheduling,
- Morning Kill Test,
- derivation kill tests,
- repair packs,
- AI handoff exports,
- AI artifact imports,
- trust gates,
- salvage mode,
- holiday mode,
- weekly audit,
- weak-paper priority engine.

Do not call any AI API.
Do not build Git sync or browser extension.
Do not overbuild gamification.

Return a handoff report.
```

````

---

# **PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC**

```markdown
# Schols OS / The Ghost
## PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC.md

**Status:** Implementation Plan  
**Depends on:** PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS  
**Primary agent:** Codex Data Durability Agent  
**Support agent:** Codex QA Agent  
**Goal:** Make the workspace survive crashes, months of use, and multi-device movement.

---

# 1. Purpose

This plan builds durability:

- full JSON backup,
- restore,
- event replay,
- workspace rebuild,
- device IDs,
- local event logs,
- Git sync UI,
- Git LFS handling,
- conflict reports.

After this plan, Schols OS can be trusted for a nine-month campaign.

---

# 2. Product reason

Your architecture already says local-first storage is essential and the system must survive across machines and time through SQLite, local files, JSON export/backup, workspace sync, and crash-safe snapshots. :contentReference[oaicite:29]{index=29} The master spec recommends Git-backed sync with append-only event logs and content-addressed attachments, because syncing a live SQLite file directly can conflict badly. :contentReference[oaicite:30]{index=30}

---

# 3. Scope

## Build

- Manual backup export.
- Manual backup restore.
- Automatic daily snapshot.
- Pre-import snapshot verification.
- Pre-migration snapshot.
- Domain event writer completion.
- JSONL event files.
- Event replay into fresh DB.
- Rebuild DB from events.
- Device ID handling.
- Git repo init/link UI.
- Git status UI.
- Commit/pull/push workflow.
- Conflict reports.
- Material file manifest.
- Git LFS guidance and detection.

## Do not build

- Perfect automatic conflict resolver.
- Browser extension.
- Cloud account integration.
- AI APIs.
- Collaborative multi-user sync.

---

# 4. Backup format

Use:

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
````

This matches the existing backup schema contract. 

---

# 5. Event format

Domain events are append-only JSONL.

```ts
type DomainEvent = {
  id: string;
  workspaceId: string;
  deviceId: string;
  entityType: string;
  entityId: string;
  eventType: string;
  schemaVersion: number;
  occurredAt: string;
  payload: unknown;
  causationId?: string;
  correlationId?: string;
};
```

Stored in:

```text
/events/device_<deviceId>_YYYY-MM.jsonl
```

---

# 6. Event replay

Implement:

```text
events.readAll()
events.validate()
events.sortByOccurredAt()
events.applyToEmptyDatabase()
events.reportConflicts()
```

Replay must be deterministic where possible.

If event application fails:

* stop,
* report event ID,
* report reason,
* do not corrupt existing DB.

---

# 7. Backup workflows

## Manual export

```text
Settings
-> Backup
-> Export Full Backup
```

Creates:

```text
/backups/manual/backup_<timestamp>.json
```

## Restore

```text
Settings
-> Backup
-> Restore Backup
-> app creates pre-restore snapshot
-> imports JSON
-> verifies counts
```

## Daily automatic snapshot

Once per day on app close or first open:

```text
/backups/daily/backup_<date>.json
```

Keep retention configurable.

---

# 8. Git sync flow

```text
1. Check workspace Git status.
2. Create pre-sync backup.
3. Append local domain events.
4. Commit local events and attachments.
5. Pull remote.
6. Import unseen remote events.
7. Detect same-record conflicts.
8. Generate conflict reports.
9. Rebuild derived views if needed.
10. Push merge commit.
11. Show sync status.
```

No silent overwrites.

---

# 9. Conflict model

Most conflicts avoided by append-only events.

Conflict generated when:

```text
same entity
same field
different value
from different devices
after common base
```

Conflict report fields:

```text
entity_type
entity_id
field
local_value
remote_value
local_event_id
remote_event_id
suggested_resolution
status
```

---

# 10. Material manifest

For attachments:

```json
{
  "attachmentId": "ATTACH-123",
  "hash": "sha256...",
  "storedPath": "materials/screenshots/2026/05/file.png",
  "originalFilename": "snip.png",
  "sizeBytes": 123456,
  "mimeType": "image/png",
  "linkedEntities": [
    {
      "type": "question",
      "id": "Q-2024-P2-03A"
    }
  ]
}
```

---

# 11. Git LFS handling

Build a settings panel that:

* detects if Git LFS is installed,
* warns when large files exceed threshold,
* suggests tracking large materials through LFS,
* never blocks core local app use.

---

# 12. Sync UI

Settings route:

```text
/settings/sync
```

Shows:

* workspace repo status,
* current branch,
* last sync,
* uncommitted events,
* unpushed commits,
* remote status,
* conflict count,
* buttons: Init Repo, Commit, Pull, Push, Sync Now, Open Conflict Reports.

---

# 13. Acceptance tests

* Export backup.
* Restore backup into fresh workspace.
* Create event.
* Append JSONL.
* Rebuild empty DB from events.
* Import material manifest.
* Simulate second device event.
* Sync separate records without conflict.
* Sync same record with conflict report.
* No silent data loss.
* App still works offline.

---

# 14. Definition of done

PLAN_07 is done only when:

* full backup/export works,
* restore works,
* domain events are written for major changes,
* DB can rebuild from events,
* sync status UI exists,
* conflicts create reports,
* app never requires internet for core workflows.

---

# 15. Agent prompt

```text
You are the Backup/Event Replay/Sync Agent for Schols OS.

Implement PLAN_07 only.

Build:
- full JSON backup,
- restore,
- daily snapshots,
- domain event JSONL writer,
- event replay,
- DB rebuild,
- device IDs,
- Git sync UI,
- material manifest,
- conflict reports,
- Git LFS detection/warnings.

Do not build browser extension, AI APIs, cloud auth, or perfect collaborative sync.

Return a handoff report.
```

````

---

# **PLAN_08_REPO_LOCK_POLISH_AND_FIELD_RELEASE**

```markdown
# Schols OS / The Ghost
## PLAN_08_REPO_LOCK_POLISH_AND_FIELD_RELEASE.md

**Status:** Final Implementation Plan  
**Depends on:** PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC  
**Primary agent:** Codex QA/Release Agent  
**Support agent:** Copilot Admin Agent  
**Goal:** Make the app usable for the real campaign, then freeze the repo.

---

# 1. Purpose

This plan finishes the app enough to stop coding.

After this plan:

- the app is field-usable,
- major workflows are tested,
- command menu reaches all major actions,
- focus mode is safe,
- analytics are action-oriented,
- onboarding works,
- release build works,
- repo is tagged,
- final backup exists,
- and the source repo is frozen.

This is the “Builder exits, Scholar starts” plan.

---

# 2. Product reason

The extraction roadmap explicitly frames Arc 0 as “Ship & Close” and says that after May 4 the build should be archived so the campaign can begin. :contentReference[oaicite:32]{index=32} The product docs repeatedly warn that the app itself can become the new procrastination object, so final polish must end in a hard lock, not another feature rabbit hole. :contentReference[oaicite:33]{index=33}

---

# 3. Scope

## Build

- Command-menu completion.
- Keyboard shortcut pass.
- Onboarding checklist.
- Settings diagnostics.
- Focus/Ghost Mode v1.
- Emergency unlock.
- Basic analytics.
- Weak paper card.
- Activity heatmap.
- Error trend chart.
- Paper coverage chart.
- Performance pass.
- Empty state pass.
- Error toast/confirmation pass.
- Release packaging.
- QA scripts.
- Final seed templates.
- Final README.
- Repo lock protocol.

## Optional only if time remains

- Browser whitelist extension stub.
- Advanced visual polish.
- Front Square cosmetic.
- XP tier names.
- Screenshot regression tests.

## Do not build

- New major features.
- AI APIs.
- Complex browser extension.
- Social/collab.
- New data model unless bug fix.
- Major redesign.

---

# 4. Focus/Ghost Mode v1

Focus modes:

```text
Off
Soft
Strict
Nuclear placeholder
````

Soft:

* logs window blur,
* prompts return-to-task.

Strict:

* logs blur,
* shows warning,
* requires reason to pause/exit.

Nuclear placeholder:

* not a dangerous lockout,
* shows “future browser extension required” notice,
* emergency unlock always available.

Emergency unlock records:

```text
reason
timestamp
session_id
focus_mode
reflection_optional
```

The coding-agent pack says focus mode must be safe, must never dangerously trap the user, and emergency unlocks are allowed but logged. 

---

# 5. Analytics v1

Only action-oriented analytics.

Screens:

```text
/progress
/analytics/papers
/analytics/errors
/weekly-audit
```

Metrics:

* attempts this week,
* marked attempts,
* unresolved errors,
* resolved errors,
* retests overdue,
* coverage per paper,
* weak paper composite,
* average score by paper,
* average time overrun,
* salvage usage,
* drill pass rate.

No vanity charts without actions.

Every chart should link to:

```text
Open queue
Start block
Review errors
Run drill
Create retest
```

The app’s progress layer already tracks streaks, XP, activity heatmap, hours, questions attempted per paper, coverage percentage, weakest paper composite score, and error resolution rate. 

---

# 6. Onboarding

First-run checklist:

```text
[ ] Create/open workspace
[ ] Generate templates
[ ] Import first questions
[ ] Create first topic
[ ] Attach first material
[ ] Run first timed attempt
[ ] Log first error
[ ] Schedule first retest
[ ] Export backup
```

Do not block app use.

---

# 7. Command menu completion

Commands:

```text
Create question
Create error
Create attempt
Start session
Start Morning Kill Test
Start Salvage Mode
Start Paper Simulation
Import CSV
Import Material
Paste Screenshot
Export AI Bundle
Import AI Feedback
Export Backup
Sync Now
Open Reattempt Queue
Open Error Ledger
Open Weakest Paper
Open Settings
Emergency Unlock
```

---

# 8. Performance pass

Test with:

```text
5,000 questions
2,000 drills
2,000 attempts
2,000 errors
500 materials
100 founding docs
```

Requirements:

* list loads quickly,
* filters remain responsive,
* route changes acceptable,
* DB queries indexed,
* no massive renderer memory spike.

Add indexes:

```sql
CREATE INDEX IF NOT EXISTS idx_questions_paper_year ON questions(paper_id, year);
CREATE INDEX IF NOT EXISTS idx_questions_status ON questions(status);
CREATE INDEX IF NOT EXISTS idx_attempts_question ON attempts(question_id);
CREATE INDEX IF NOT EXISTS idx_errors_status_due ON errors(status, retest_due_at);
CREATE INDEX IF NOT EXISTS idx_drills_due ON drill_items(next_due_at, status);
CREATE INDEX IF NOT EXISTS idx_activity_entity ON activity_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_domain_events_entity ON domain_events(entity_type, entity_id);
```

---

# 9. QA test suite

## Fresh install

* app opens,
* workspace created,
* folders created,
* DB created,
* migrations run,
* routes work.

## Import

* valid CSV,
* invalid CSV,
* duplicate questions,
* material import,
* clipboard screenshot.

## Study loop

* start session,
* timer survives restart,
* submit attempt,
* attach image,
* mark attempt,
* log error,
* schedule retest,
* dashboard updates.

## Review

* run Morning Kill Test,
* failed drill reschedules,
* derivation test logs result,
* repair pack created,
* weekly audit generated.

## Backup/sync

* export backup,
* restore backup,
* event replay,
* conflict report.

## UX

* command menu,
* keyboard navigation,
* empty states,
* error states,
* focus emergency unlock.

---

# 10. Release package

Create:

```text
release-notes.md
field-user-guide.md
known-limitations.md
repo-lock-checklist.md
```

Build:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run electron:build
```

If packaging fails but dev build works, document clearly and create a source release tag.

---

# 11. Repo lock checklist

```text
[ ] All critical workflows pass.
[ ] Backup exported.
[ ] Workspace template exported.
[ ] README updated.
[ ] Known limitations written.
[ ] Release tag created.
[ ] GitHub issues for future improvements moved to Later.
[ ] Branch protected or repo archived.
[ ] IDE removed from daily study workflow.
[ ] Schols OS installed or launch command pinned.
[ ] First study day plan created.
```

Create tag:

```bash
git tag -a v0.1-field-release -m "Schols OS field release for Arc 1"
git push origin v0.1-field-release
```

Optional freeze:

```text
Archive source repo
or
Protect main branch
or
Move repo shortcut away from desktop
or
Create README banner: CODE FREEZE DURING SCHOLS ARC 1
```

---

# 12. Field release acceptance

The app is field-ready if:

* David can open it,
* know the next task,
* start timer in under 60 seconds,
* import/capture a question,
* attempt it,
* mark it,
* log error,
* schedule retest,
* export backup,
* close app,
* reopen tomorrow,
* continue without planning spiral.

---

# 13. Definition of done

PLAN_08 is done when:

* all core QA tests pass,
* release notes exist,
* known limitations exist,
* final backup exists,
* release tag exists,
* repo is frozen,
* first Arc 1 study day is created in the app.

---

# 14. Agent prompt

```text
You are the Release/QA Agent for Schols OS.

Implement PLAN_08 only.

Do not add major new features.

Finish:
- command menu actions,
- keyboard shortcuts,
- onboarding,
- focus mode v1,
- emergency unlock,
- basic analytics,
- performance indexes,
- empty/error states,
- release docs,
- QA checklist,
- package/release workflow,
- repo lock checklist.

Acceptance:
The app is usable for a real study day and the repo can be frozen.

Return final handoff report and repo-lock recommendation.
```

````

---

# **What to actually do next**

Use this order:

```text
1. Put PLAN_00_FULL_INTEGRATION_COMMANDER.md in the repo.
2. Put PLAN_01 to PLAN_08 into /docs/plans/.
3. Give Copilot PLAN_00 + PLAN_01 only for scaffold/admin.
4. Give Codex PLAN_01 for the first serious implementation.
5. Do not show Codex PLAN_06/07/08 until PLAN_05 passes.
````

Your danger is not lack of spec anymore. Your danger is **context soup**.

Each agent should see:

```text
PLAN_00
current plan only
relevant source docs only
handoff report from previous plan
```

Not the entire universe.

---

# **The repo-lock decision tree**

## **Lock after Plan 05 if:**

```text
- app can import/create questions
- timer works
- attempt logger works
- marking works
- errors work
- retest queue works
- dashboard next action works
- backup export works manually
```

This is enough to begin the Schols campaign.

## **Lock after Plan 08 if:**

```text
- review engine works
- backup/replay/sync works
- focus mode works
- analytics are useful
- release build works
- QA passes
```

This is the ideal “full field release.”

## **Do not chase past Plan 08.**

Anything after Plan 08 goes into:

```text
/docs/later/POST_ARC1_BACKLOG.md
```

Examples:

```text
browser extension
advanced gamification
dependency graph
advanced C++ runner
mobile app
collaboration
full public product polish
```

---

# **Final compressed build roadmap**

```text
PLAN_00 — Commander
Locks laws, architecture, build philosophy.

PLAN_01 — Foundation Kernel
Workspace, DB, migrations, IPC, settings, shell.

PLAN_02 — Linear Object Model/UI
Everything behaves like an issue: status, priority, labels, activity, views.

PLAN_03 — Import/Triage/Materials
CSV/JSON import, templates, validation, materials, screenshots, triage.

PLAN_04 — Study Graph/Proof Layer
Papers, questions, topics, techniques, derivations, founding docs, Kill-Zone Matrix.

PLAN_05 — Execution Loop
Sessions, timer, attempts, marking, errors, retests, dashboard next action.

PLAN_06 — Review Engine/AI Handoffs
Drills, SRS, Morning Kill Test, repair packs, AI artifact import/export, salvage, weekly audit.

PLAN_07 — Backup/Event Replay/Sync
JSON backups, event logs, rebuild, Git sync, conflict reports.

PLAN_08 — Field Release/Repo Lock
Polish, focus mode, analytics, QA, release tag, repo freeze.
```

That is the build.

---

## **Anki flashcard**

```latex
Front:
How many implementation plans should Schols OS use before repo lock?

Back:
Schols OS should use:

\[
\text{PLAN\_00}
\rightarrow
\text{PLAN\_08}
\]

where:

\[
\text{PLAN\_00} = \text{Commander}
\]

\[
\text{PLAN\_01} = \text{Foundation Kernel}
\]

\[
\text{PLAN\_02} = \text{Linear Object Model and UI}
\]

\[
\text{PLAN\_03} = \text{Import, Triage, and Materials}
\]

\[
\text{PLAN\_04} = \text{Study Graph and Proof Layer}
\]

\[
\text{PLAN\_05} = \text{Execution Loop}
\]

\[
\text{PLAN\_06} = \text{Review Engine and AI Handoffs}
\]

\[
\text{PLAN\_07} = \text{Backup, Event Replay, and Sync}
\]

\[
\text{PLAN\_08} = \text{Field Release and Repo Lock}
\]

Minimum repo lock:

\[
\text{after PLAN\_05}
\]

Ideal repo lock:

\[
\text{after PLAN\_08}
\]

Core rule:

\[
\text{No new features after PLAN\_08. Study begins.}
\]
```

---

# **PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE**

```markdown
# Schols OS / The Ghost
## PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE.md

**Status:** Implementation Plan  
**Depends on:** PLAN_02_LINEAR_OBJECT_MODEL_AND_UI_SYSTEM  
**Primary agent:** Codex Data/Import Agent  
**Support agent:** Copilot Template/Admin Agent  
**Goal:** Make real source material enter the app quickly and safely.

---

# 1. Purpose

This plan builds the intake system.

After this plan, the user should be able to:

- import CSV files,
- import JSON files,
- import material files,
- paste screenshots from clipboard,
- preview import rows,
- validate rows,
- detect duplicates,
- put incomplete items into Triage,
- and create pre-import backups.

This is where the app stops being a shell and starts eating real Schols material.

---

# 2. Product reason

The Schols method starts with collecting source materials, extracting every question, classifying every question by paper/topic/technique/difficulty/trick, and creating founding documents for each topic. The AI manual also warns that a bank without tags is junk volume and that generated material must have topic, trigger, difficulty, expected time, and answer-key status. 

So import is not just “upload files.” It is the first stage of the execution machine.

---

# 3. Scope

## Build

- Import dashboard.
- CSV import engine.
- JSON import engine.
- Template generator.
- Row preview.
- Column mapping.
- Zod validation.
- Duplicate detection.
- Import report.
- Pre-import backup snapshot.
- Triage queue.
- Source document records.
- Material file import.
- Clipboard image capture.
- Screenshot storage.
- Lightbox image preview.
- Import guide.

## Do not build

- Full question attempt engine.
- Full error ledger.
- Git sync.
- AI APIs.
- OCR engine.
- Browser extension.
- Advanced analytics.

---

# 4. Import types

Support templates for:

```text
papers.csv
source_documents.csv
questions.csv
topics.csv
techniques.csv
drills.csv
derivations.csv
materials_manifest.csv
attempts.csv
errors.csv
ai_marking_feedback.json
backup_YYYY-MM-DD.json
```

The existing coding-agent pack already defines schemas for questions, topics, drills, attempts, errors, full backup, external AI marking import, and founding document Markdown.  

---

# 5. Database additions

```sql
CREATE TABLE source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  source_type TEXT NOT NULL,
  original_filename TEXT,
  stored_path TEXT,
  file_hash TEXT,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  ocr_status TEXT NOT NULL DEFAULT 'unknown',
  metadata_json TEXT,
  status TEXT NOT NULL DEFAULT 'Triage',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE resource_attachments (
  id TEXT PRIMARY KEY,
  source_document_id TEXT,
  original_filename TEXT NOT NULL,
  stored_path TEXT NOT NULL,
  file_hash TEXT NOT NULL,
  mime_type TEXT,
  size_bytes INTEGER,
  attachment_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE import_jobs (
  id TEXT PRIMARY KEY,
  import_type TEXT NOT NULL,
  filename TEXT,
  status TEXT NOT NULL,
  total_rows INTEGER,
  imported_count INTEGER DEFAULT 0,
  updated_count INTEGER DEFAULT 0,
  skipped_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  report_json TEXT,
  backup_path TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE import_rows (
  id TEXT PRIMARY KEY,
  import_job_id TEXT NOT NULL,
  row_number INTEGER NOT NULL,
  status TEXT NOT NULL,
  raw_json TEXT NOT NULL,
  normalized_json TEXT,
  error_json TEXT,
  created_entity_type TEXT,
  created_entity_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (import_job_id) REFERENCES import_jobs(id)
);
```

---

# 6. Import workflow

## Step 1 — User chooses import type

```text
Settings
-> Import / Export
-> Import Questions CSV
```

## Step 2 — App creates pre-import snapshot

Before importing anything, create:

```text
/backups/pre_import/pre_import_<timestamp>.json
```

## Step 3 — Preview

Show:

* first 20 rows,
* detected columns,
* missing required fields,
* warnings,
* duplicate candidates,
* trust level,
* estimated created records.

## Step 4 — Column mapping

If headers are wrong, allow user to map:

```text
CSV column -> schema field
```

## Step 5 — Validation

Each row gets:

```text
Valid
Warning
Invalid
Duplicate
Needs Triage
```

## Step 6 — Commit

Valid rows are inserted inside transaction batches.

## Step 7 — Report

Show:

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

# 7. Triage queue

Triage is a first-class route:

```text
/inbox
```

Triage items should include:

* raw item preview,
* source file,
* missing fields,
* suggested paper/year/question,
* duplicate candidates,
* suggested tags,
* buttons: Accept, Edit, Merge, Archive, Mark Ready.

Keyboard shortcuts:

```text
A = accept suggestion
T = add topic
D = set difficulty
R = mark ready
M = merge duplicate
S = skip
```

---

# 8. Material capture

## File import

User can drag/drop:

```text
PDF
PNG/JPG
Markdown
TXT
DOCX-exported text
CSV
JSON
```

Material import pipeline:

```text
drag file
-> compute hash
-> check duplicate
-> copy into workspace/materials/*
-> create source_documents/resource_attachments
-> ask metadata
-> status Triage or Ready
```

## Clipboard screenshot import

Required because question entry friction is dangerous.

Workflow:

```text
Win+Shift+S
-> copy screenshot
-> New Question or New Material
-> Ctrl+V
-> Electron main process saves PNG
-> attachment record created
```

Store screenshots in:

```text
/materials/screenshots/YYYY/MM/
```

Extra Features specifically flags image-first data, clipboard support, screenshot vaulting, and lightbox viewing as the ADHD-proof way to get from “finding a question” to “executing the attempt” quickly. 

---

# 9. Services

Implement typed service groups:

```text
imports
materials
sourceDocuments
templates
triage
backupSnapshot
```

IPC methods:

```ts
imports.previewCsv(input)
imports.commitCsv(input)
imports.getJob(id)
imports.listJobs()
imports.generateTemplates()
imports.openTemplatesFolder()

materials.importFiles(input)
materials.pasteClipboardImage(input)
materials.list(input)
materials.get(id)
materials.linkToEntity(input)
materials.openFile(id)
materials.revealInFolder(id)

triage.list(input)
triage.updateItem(input)
triage.markReady(input)
triage.mergeDuplicate(input)
```

---

# 10. UI screens

## Import / Export screen

Sections:

* Import Questions CSV.
* Import Topics CSV.
* Import Drills CSV.
* Import Materials Manifest.
* Import AI Marking Feedback JSON.
* Restore from Backup JSON.
* Generate Templates.
* Open Templates Folder.

## Import preview modal

Shows:

* row table,
* validation badges,
* duplicate warnings,
* column mapping,
* commit button.

## Import report screen

Shows:

* imported,
* updated,
* skipped,
* invalid,
* needs triage,
* backup path,
* errors table.

## Inbox/Triage

Linear-style dense list + detail pane.

## Materials Vault basic

List imported materials with:

* title,
* type,
* status,
* trust level,
* linked objects count,
* created date.

---

# 11. Trust levels

Use AI manual trust levels:

```text
Gold = official papers, tutorials, lecture notes
Silver = textbooks / verified notes
Bronze = AI-generated but checked
Untrusted = AI first draft
```

No AI-generated material enters the trusted drill bank unless verified, tagged, and purposeful. 

---

# 12. Acceptance tests

* Generate template CSV files.
* Import valid questions CSV.
* Import invalid CSV and show errors.
* Detect duplicate year/paper/question/subquestion.
* Import material PDF.
* Import screenshot from clipboard.
* Link material to placeholder entity.
* Triage incomplete question.
* Mark triage item Ready.
* Pre-import backup appears.
* Import report persists.
* Restart app and imported items remain.

---

# 13. Definition of done

PLAN_03 is done only when:

* user can import at least 20 questions,
* invalid rows are not silently accepted,
* duplicates are handled,
* screenshot paste works,
* materials are copied into workspace,
* triage queue exists,
* backup is created before import,
* import templates exist,
* README explains import format.

---

# 14. Agent prompt

```text
You are the Import/Triage Agent for Schols OS.

Read:
- PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE.md
- schols_os_coding_agent_behavior_workflow_pack.md
- Schols_AI_Leverage_Operating_Manual.pdf summary if available

Implement PLAN_03 only.

Build:
- import templates,
- import preview,
- CSV/JSON validation,
- duplicate detection,
- import report,
- pre-import backup,
- source documents,
- materials vault basics,
- clipboard screenshot capture,
- triage queue.

Do not build timer, attempts, full analytics, sync, focus mode, browser extension, or AI APIs.

Return a handoff report.
```
```

---

# **PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER**

```markdown
# Schols OS / The Ghost
## PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER.md

**Status:** Implementation Plan  
**Depends on:** PLAN_03_IMPORT_TRIAGE_AND_MATERIAL_CAPTURE  
**Primary agent:** Codex Domain/Data Agent  
**Support agent:** Codex Frontend Agent  
**Goal:** Turn imported material into a real Schols study graph.

---

# 1. Purpose

This plan builds the academic substrate:

- Papers.
- Questions.
- Topic nodes.
- Techniques.
- Four-facet tagging.
- Kill-Zone Matrix.
- Derivations.
- Formula/rote items.
- Founding documents.
- Material links.
- Schols Twist library.

After this plan, the app knows what the user is studying.

---

# 2. Product reason

The official Schols syllabus covers three major exam papers: Engineering Science I, II, and III, each with its own attempted-question structure. The Proof Layer defines strict rote/derivation/kill-test standards.

This plan operationalises that into the app.

---

# 3. Scope

## Build

- Papers CRUD.
- Question CRUD.
- Bulk Paper Creator.
- Kill-Zone Matrix.
- Topic Node Matrix.
- Technique database.
- Four-facet tagging schema.
- Question-topic links.
- Technique links.
- Derivation records.
- Founding documents.
- Markdown editor/preview.
- KaTeX/LaTeX rendering.
- Material linking.
- Schols Twist capture and review view.

## Do not build

- Full timer.
- Full attempt marking.
- Error retest engine.
- SRS algorithm.
- Git sync.
- Advanced analytics.
- Browser extension.

---

# 4. Four-facet tagging schema

Every question/drill/derivation should support:

```text
Facet 1: Domain Layer
Facet 2: Topic Family
Facet 3: Technique / Proof Layer
Facet 4: Asset Type & Standard
```

---

# 5. Database tables

```sql
CREATE TABLE papers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  paper_number INTEGER NOT NULL,
  code TEXT,
  year_range_start INTEGER,
  year_range_end INTEGER,
  question_count_per_year INTEGER,
  target_time_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  question_number TEXT NOT NULL,
  subquestion TEXT,
  title TEXT,
  raw_text TEXT,
  clean_text TEXT,
  image_attachment_id TEXT,
  marks_available INTEGER,
  estimated_minutes INTEGER,
  difficulty INTEGER,
  status TEXT NOT NULL DEFAULT 'Triage',
  priority TEXT,
  schols_twist TEXT,
  trust_level TEXT NOT NULL DEFAULT 'gold',
  source_document_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (paper_id) REFERENCES papers(id)
);

CREATE TABLE topic_nodes (
  id TEXT PRIMARY KEY,
  paper_id TEXT,
  module_code TEXT,
  topic_name TEXT NOT NULL,
  parent_topic_id TEXT,
  topic_type TEXT NOT NULL,
  roi_band TEXT,
  roi_score INTEGER,
  roteability_score INTEGER,
  insight_demand INTEGER,
  friction_score INTEGER,
  exam_frequency INTEGER,
  priority_tier TEXT,
  mastery_standard TEXT,
  target_reps INTEGER DEFAULT 0,
  current_reps INTEGER DEFAULT 0,
  timed_attempts INTEGER DEFAULT 0,
  latest_score_percent INTEGER,
  confidence INTEGER,
  status TEXT NOT NULL DEFAULT 'Locked',
  review_due_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE techniques (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  topic_family TEXT,
  roi_band TEXT,
  rote_standard TEXT,
  derivation_standard TEXT,
  kill_test TEXT,
  source_reference TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE question_topics (
  question_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  PRIMARY KEY (question_id, topic_id)
);

CREATE TABLE question_techniques (
  question_id TEXT NOT NULL,
  technique_id TEXT NOT NULL,
  PRIMARY KEY (question_id, technique_id)
);

CREATE TABLE derivations (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  final_form_latex TEXT,
  skeleton_steps_markdown TEXT,
  first_principle TEXT,
  common_failures TEXT,
  kill_test TEXT,
  best_time_seconds INTEGER,
  clean_streak INTEGER DEFAULT 0,
  peek_count INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE founding_documents (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  markdown_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_from TEXT,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE material_links (
  id TEXT PRIMARY KEY,
  material_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

---

# 6. Bulk Paper Creator

Cold-start entry must be fast. Prevents the app from becoming database admin instead of study tool.

---

# 7. Kill-Zone Matrix

Route: `/papers/:paperId`  
Cells show: status, pass count, best score, best time, confidence, error count.

---

# 15. Definition of done

PLAN_04 is done only when:

* full paper -> question -> topic -> technique -> material graph exists,
* Kill-Zone Matrix works,
* topic node matrix works,
* derivation records exist,
* founding docs exist as files and records,
* four-facet tagging is usable,
* cold-start paper creation is fast.

---

# 16. Agent prompt

```text
You are the Study Graph Agent for Schols OS.

Implement PLAN_04 only.

Build:
- Papers CRUD,
- Bulk Paper Creator,
- Questions CRUD,
- Kill-Zone Matrix,
- Topic Nodes,
- Techniques,
- four-facet tagging,
- Derivations,
- Founding Documents,
- Material links,
- Schols Twist Library,
- KaTeX rendering.

Do not build full timer, marking, error retest, sync, focus mode, or AI APIs.

Return a handoff report.
```
```

---

# **PLAN_05_EXECUTION_LOOP**

```markdown
# Schols OS / The Ghost
## PLAN_05_EXECUTION_LOOP.md

**Status:** Implementation Plan  
**Depends on:** PLAN_04_STUDY_GRAPH_AND_PROOF_LAYER  
**Primary agent:** Codex Execution Agent  
**Support agent:** Codex UI Agent  
**Goal:** Build the minimum complete study loop.

---

# 1. Purpose

This is the most important plan.

After this plan, the app should support the permanent loop:

```text
question
-> timed attempt
-> submit evidence
-> mark
-> log errors
-> schedule retest
-> dashboard next action
```

This is the first point where the repo can be locked if time runs out.

---

# 3. Scope

## Build

* Session planner.
* Active session.
* Timer engine.
* Timer persistence.
* Subtask splits.
* 126-minute exam mode.
* Attempt logger.
* Attempt attachment.
* Marking records.
* Contamination flags.
* Error ledger.
* Error taxonomy.
* Retest scheduling.
* Reattempt queue.
* Dashboard next-action card.
* Basic daily plan.
* Basic My Day.
* Attempt report.
* AI handoff bundle export for marking.

---

# 5. Timer engine

Timer persistence: Every 5 seconds, sync status, timer state, elapsed time, current subtask, pause state, and wall-clock started_at to SQLite.

---

# 8. Error taxonomy

Error types: Knowledge, Recognition, Execution, Structure, Time, Rigour, Setup, Algebra, Units, Diagram, Code Logic, Proof Gap.

---

# 15. Definition of done

PLAN_05 is done only when:

* full import -> attempt -> mark -> error -> retest -> dashboard loop works,
* timer survives restart,
* attempts are linked to questions,
* errors are linked to attempts/questions/topics,
* retest queue exists,
* dashboard gives a next action,
* AI handoff export works without AI API.

This is the minimum repo-lock point.

---

# 16. Agent prompt

```text
You are the Execution Loop Agent for Schols OS.

Implement PLAN_05 only.

Build:
- session planner,
- active session,
- timer persistence,
- subtasks,
- 126-minute mode,
- attempts,
- marking records,
- contamination flags,
- error ledger,
- retest scheduling,
- reattempt queue,
- dashboard next action,
- AI marking handoff export.

Do not build SRS, full sync, browser extension, advanced analytics, or AI APIs.

Acceptance:
A user can import/create a question, attempt it under timer, mark it, log an error, schedule a retest, and see the next action on the dashboard.

Return a handoff report.
```
```

---

# **PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS**

```markdown
# Schols OS / The Ghost
## PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS.md

**Status:** Implementation Plan  
**Depends on:** PLAN_05_EXECUTION_LOOP  
**Primary agent:** Codex Review/Algorithm Agent  
**Support agent:** Codex UI Agent  
**Goal:** Turn the app into a feedback-rate multiplier.

---

# 3. Scope

## Build

* Drill engine.
* Drill queue.
* Morning Kill Test.
* Pass/fail/shaky grading.
* Spaced repetition (SRS).
* Failed same-day requeue.
* Rote 5-second mode.
* Blank-page derivation mode.
* Repair pack records.
* External AI marking import.
* External AI drill import.
* Weekly audit.
* Salvage Mode.
* Holiday Mode.
* Weak-paper priority engine.

---

# 5. Drill engine

SRS v1 rules:
Fail -> later today
Shaky -> tomorrow
Pass 0 streak -> 3 days
Pass 1 streak -> 7 days
Pass 2 streak -> 14 days
Pass 3+ streak -> 30 days
Peeked -> reset streak

---

# 15. Definition of done

PLAN_06 is done only when:

* drills are scheduled and reviewable,
* Morning Kill Test works,
* derivation kill tests work,
* repair packs exist,
* external AI artifacts can be imported without AI APIs,
* salvage mode works,
* weekly audit works,
* weak paper influences next actions.

---

# 16. Agent prompt

```text
You are the Review Engine Agent for Schols OS.

Implement PLAN_06 only.

Build:
- drill engine,
- SRS scheduling,
- Morning Kill Test,
- derivation kill tests,
- repair packs,
- AI handoff exports,
- AI artifact imports,
- trust gates,
- salvage mode,
- holiday mode,
- weekly audit,
- weak-paper priority engine.

Do not call any AI API.
Do not build Git sync or browser extension.

Return a handoff report.
```
```

---

# **PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC**

```markdown
# Schols OS / The Ghost
## PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC.md

**Status:** Implementation Plan  
**Depends on:** PLAN_06_REVIEW_ENGINE_AND_AI_HANDOFFS  
**Primary agent:** Codex Data Durability Agent  
**Goal:** Make the workspace survive crashes, months of use, and multi-device movement.

---

# 3. Scope

## Build

- Manual backup export/restore.
- Automatic daily snapshot.
- Domain event writer completion.
- JSONL event files.
- Event replay into fresh DB.
- Rebuild DB from events.
- Device ID handling.
- Git repo init/link UI.
- Git status UI.
- Conflict reports.
- Material file manifest.

---

# 5. Event format

Domain events are append-only JSONL.
Stored in: `/events/device_<deviceId>_YYYY-MM.jsonl`

---

# 14. Definition of done

PLAN_07 is done only when:

* full backup/export works,
* restore works,
* domain events are written for major changes,
* DB can rebuild from events,
* sync status UI exists,
* conflicts create reports,
* app never requires internet for core workflows.

---

# 15. Agent prompt

```text
You are the Backup/Event Replay/Sync Agent for Schols OS.

Implement PLAN_07 only.

Build:
- full JSON backup,
- restore,
- daily snapshots,
- domain event JSONL writer,
- event replay,
- DB rebuild,
- device IDs,
- Git sync UI,
- material manifest,
- conflict reports,
- Git LFS detection/warnings.

Return a handoff report.
```
```

---

# **PLAN_08_REPO_LOCK_POLISH_AND_FIELD_RELEASE**

```markdown
# Schols OS / The Ghost
## PLAN_08_REPO_LOCK_POLISH_AND_FIELD_RELEASE.md

**Status:** Final Implementation Plan  
**Depends on:** PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC  
**Primary agent:** Codex QA/Release Agent  
**Goal:** Make the app usable for the real campaign, then freeze the repo.

---

# 3. Scope

## Build

- Command-menu completion.
- Keyboard shortcut pass.
- Onboarding checklist.
- Focus/Ghost Mode v1.
- Emergency unlock.
- Basic analytics (Weak paper card, Activity heatmap).
- Performance pass (DB Indexes).
- Release packaging.
- Final README and repo lock protocol.

---

# 13. Definition of done

PLAN_08 is done when:

* all core QA tests pass,
* release notes exist,
* final backup exists,
* release tag created,
* repo is frozen,
* first Arc 1 study day is created in the app.

---

# 14. Agent prompt

```text
You are the Release/QA Agent for Schols OS.

Implement PLAN_08 only.

Finish:
- command menu actions,
- keyboard shortcuts,
- onboarding,
- focus mode v1,
- emergency unlock,
- basic analytics,
- performance indexes,
- release docs,
- QA checklist,
- package/release workflow,
- repo lock checklist.

Acceptance:
The app is usable for a real study day and the repo can be frozen.

Return final handoff report.
```
```
