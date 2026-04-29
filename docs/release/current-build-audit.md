# Current Build Audit

Generated on 2026-04-29 from `C:\dev\schols-os`.

## Live Build Verdict

The live app path is now unambiguous:

- `src/main/**` owns workspace, storage, imports, sync, backups, and IPC handlers.
- `src/preload/preload.ts` exposes the guarded IPC bridge.
- `src/renderer/**` owns the React UI.
- `src/shared/ipc.ts`, `src/shared/constants.ts`, and `src/shared/types/index.ts` are the shared live contract.
- The alternate generated scaffold formerly under `src/shared/types/*.tsx`, `src/shared/types/*Service.ts`, `registerIpcHandlers.ts`, and `migrations.ts` has been moved to `docs/old-agent-scaffold/shared-types/`.

## Commands Run

| Command | Result | Notes |
| --- | --- | --- |
| `npm install` | Pass | Dependencies already up to date. `npm audit` reports 19 vulnerabilities in the current dependency tree; no forced audit fix was applied because that could introduce breaking upgrades during field release. |
| `npm run typecheck` | Pass | TypeScript checked the live app path. |
| `npm run lint` | Pass | ESLint checks live main/preload/renderer/shared contract files only. |
| `npm run build` | Pass | Renderer and Electron main/preload bundles generated. Vite still prints its upstream CJS API deprecation warning. |
| `npm run dist` | Pass | Windows unpacked app generated at `dist/win-unpacked/Schols OS.exe`. Electron Builder warns that `author` is missing in `package.json`; this does not block the build. |
| Renderer smoke | Pass | `http://127.0.0.1:5173` returned HTTP 200. A pre-existing dev server was already using 5173; a temporary smoke server tried 5174 and was stopped. |
| Packaged app smoke | Pass | `dist/win-unpacked/Schols OS.exe` launched and stayed running for the smoke window after clearing `ELECTRON_RUN_AS_NODE`. |

## Known Runtime Notes

- `better-sqlite3` native bindings are optional. If unavailable, Schols OS uses `schols.local.json` in the workspace as a local-first fallback store.
- The packaged app should be launched with `ELECTRON_RUN_AS_NODE` unset. The dev scripts already clear it; a shell that manually sets it can make Electron behave like Node.
- Git sync is a workspace-level private repo workflow. It is local/offline safe, and conflict handling is report-first rather than silent overwrite.

## Stabilisation Changes In This Audit

- Quarantined dead scaffold files out of the live shared type folder.
- Added a first-run onboarding route.
- Added `global_import_schema.csv` to make topic/question/material crosslinking explicit.
- Added question filtering by search, paper, status, priority, topic, and due-retest state.
- Added topic detail panes showing related questions by `primary_topic_id`, `topic_family`, topic tags, and technique overlap.
- Added safe attachment data-url IPC so question screenshots render inside the question detail pane.
- Improved Settings imports with duplicate policy, template loading, structured preview reports, and visible crosslinking rules.

## Risk Assessment

- Main remaining durability risk: SQLite native bindings may be unavailable on some installs, so JSON fallback remains important.
- Main workflow risk: CSV quality still matters. The app now exposes schema/preview/crosslink rules clearly, but bad source data can still require triage.
- Main product risk: continuing to build after field release. Future extras should go to `docs/later/POST_ARC1_BACKLOG.md`.
