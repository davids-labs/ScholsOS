# Paper-First Refactor Audit

Branch: `refactor/paper-first-vault`

Date: 2026-04-29

## Goal

Refactor Schols OS from a Linear-style productivity cockpit into a simpler paper-first study vault:

```text
Import CSVs -> Browse Vault -> Open Question -> Start Timer -> Attempt on Paper
-> Upload Screenshot -> Mark Solved/Shaky/Failed/Abandoned -> Tally Error
-> Reattempt Queue / Analytics
```

## Branch

- Created branch: `refactor/paper-first-vault`
- Base state: clean `v0.1-field-release` line before refactor work.

## Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm install` | Pass | Dependencies were already up to date. `npm audit` still reports 19 vulnerabilities; no forced audit fix was applied because this is a UI/domain refactor. |
| `npm run typecheck` | Pass | Baseline TypeScript passed before architecture changes. |
| `npm run lint` | Pass | Baseline ESLint passed before architecture changes. |
| `npm run build` | Pass | Baseline production build passed. Vite prints its CJS Node API deprecation warning. |

## Post-refactor Verification

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | Pass | Paper-first types, routes, API wrappers, IPC handlers, and DB helpers compile. |
| `npm run lint` | Pass | No ESLint violations in live source. |
| `npm run build` | Pass | Renderer and Electron main/preload bundles build. Vite still prints its CJS Node API deprecation warning. |
| `npm run dist` | Pass | `electron-builder --dir` creates `dist/win-unpacked`. Electron Builder still warns that `author` is missing from `package.json`. |

## Live Files

The live renderer/main/shared files for this refactor are:

```text
src/renderer/App.tsx
src/renderer/api.ts
src/renderer/components.tsx
src/renderer/LatexText.tsx
src/renderer/routes/*
src/renderer/styles/globals.css
src/main/main.ts
src/main/ipc/index.ts
src/main/db/index.ts
src/shared/ipc.ts
src/shared/types/*
```

## Archived Scaffold

`docs/old-agent-scaffold/` is reference-only. Do not import from it blindly, and do not reactivate archived scaffold components as live UI.

## Database Reality

- Live database/storage module exists at `src/main/db/index.ts`.
- `src/main/db.ts` does not exist.
- The refactor should extend/repair `src/main/db/index.ts` rather than introducing a parallel storage module.

## Paper-first Refactor Result

The active product architecture is now:

```text
Left Control Panel -> Center Arena -> Right Action Panel
```

Visible daily routes are:

```text
Arena
Papers
Topics
Question Bank
Drills
Reattempts
Calendar
Materials
Analytics
Settings
```

Old project-management surfaces are removed from daily navigation:

```text
Inbox / Triage
Standalone Now Playing
Standalone Sessions
Founding Docs main route
Codebase main route
```

Legacy routes are hidden or redirected rather than hard-deleted, so existing data and diagnostics remain recoverable.

The new core loop is implemented through intention-revealing renderer APIs and IPC handlers:

```text
Import CSVs
-> Browse Papers / Topics
-> Open Question
-> Start Timer
-> Mark solved / shaky / failed / abandoned
-> Upload attempt screenshot
-> Log simple error tally
-> Reattempt Queue and Analytics update
```

CSV templates now include the paper-first baseline imports:

```text
papers.csv
topics.csv
questions.csv
drills.csv
materials.csv
```

The DB adapter creates a one-time pre-refactor snapshot named with:

```text
pre-paper-first-refactor-*.json
```

## Baseline Risk

- Existing app still has legacy routes and generic entity APIs; these will be hidden from daily workflow rather than hard-deleted immediately.
- Existing workspace data should remain readable. The simplified paper-first model must map onto current collections before any destructive migration is considered.

## Remaining Watch Items

- `npm audit` still reports dependency vulnerabilities inherited from the existing Electron/Vite stack. No automatic audit fix was run because that can upgrade or break the build.
- The package metadata still lacks `author`, which Electron Builder reports as a warning only.
- The archived scaffold under `docs/old-agent-scaffold/` remains reference-only and should not be reactivated.
