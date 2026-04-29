# Live Path Map

This document records the build path agents should edit. Anything outside this path is documentation, archived scaffold, generated output, or future backlog.

## Entry Points

```text
package.json
  main: dist-electron/main.js
  scripts:
    dev -> scripts/dev.cjs
    build -> scripts/build.cjs
    dist -> electron-builder --dir

src/main/main.ts
  -> src/main/db/index.ts
  -> src/main/ipc/index.ts
  -> src/shared/constants.ts

src/preload/preload.ts
  -> src/shared/ipc.ts

src/renderer/main.tsx
  -> src/renderer/App.tsx
  -> src/renderer/styles/globals.css
  -> katex/dist/katex.min.css

src/renderer/App.tsx
  -> src/renderer/api.ts
  -> src/renderer/routes/*
  -> src/renderer/components.tsx

src/shared/types/index.ts
  -> canonical runtime TypeScript types used by main and renderer
```

## Main Process Ownership

```text
src/main/db/index.ts
  workspace creation
  folder creation
  SQLite-or-JSON storage adapter
  entity CRUD
  CSV parsing/import
  templates
  sessions/timers/attempts/errors/drills
  analytics
  backup/export/import
  Git sync scaffold
  focus events

src/main/ipc/index.ts
  typed IPC handler registration
  file picker import
  clipboard screenshot save
  safe attachment preview reads
```

Renderer code must not import `fs`, `path`, `better-sqlite3`, or direct Node storage APIs.

## Preload Bridge

```text
src/preload/preload.ts
  exposes window.schols.invoke(channel, payload)
  rejects unknown IPC channels using src/shared/ipc.ts
  exposes focus-event subscription
```

All renderer storage access must go through `src/renderer/api.ts`, then preload, then IPC.

## Renderer Routes

```text
src/renderer/routes/Dashboard.tsx
src/renderer/routes/Onboarding.tsx
src/renderer/routes/Sessions.tsx
src/renderer/routes/Questions.tsx
src/renderer/routes/Topics.tsx
src/renderer/routes/Drills.tsx
src/renderer/routes/Errors.tsx
src/renderer/routes/Materials.tsx
src/renderer/routes/Papers.tsx
src/renderer/routes/ReattemptQueue.tsx
src/renderer/routes/Triage.tsx
src/renderer/routes/FoundingDocs.tsx
src/renderer/routes/Progress.tsx
src/renderer/routes/Codebase.tsx
src/renderer/routes/Settings.tsx
```

The route convention is Linear-style: dense list, detail pane where useful, visible primary action, empty/error/loading state, and command-menu access.

## Shared Contract

```text
src/shared/ipc.ts
src/shared/constants.ts
src/shared/types/index.ts
```

These are the only shared files currently included by `tsconfig.json` and lint. Other type helper files may exist, but live imports should resolve through `src/shared/types/index.ts`.

## Quarantined Scaffold

The following generated alternate scaffold has been moved out of the live path:

```text
docs/old-agent-scaffold/shared-types/*.tsx
docs/old-agent-scaffold/shared-types/*Service.ts
docs/old-agent-scaffold/shared-types/registerIpcHandlers.ts
docs/old-agent-scaffold/shared-types/migrations.ts
```

Do not edit those files to implement product behavior. If useful ideas are needed, port them into the live files listed above.

## Import Crosslink Rule

The global schema is visible in Settings and generated as:

```text
workspace/templates/global_import_schema.csv
```

It is a planning sheet, not a direct import entity. Split rows into:

```text
topic_nodes.csv
questions.csv
materials_manifest.csv
```

Question-to-topic links resolve in this order:

1. `questions.primary_topic_id` equals `topic_nodes.topic_id`.
2. `questions.topic_family` equals `topic_nodes.topic_family`.
3. `questions.topic_tags` contains the topic id, name, family, or domain.
4. `questions.technique_tags` overlaps `topic_nodes.technique_tags`.
