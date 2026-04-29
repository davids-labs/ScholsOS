# PLAN_01_FOUNDATION_KERNEL

Goal: workspace, persistence, IPC, settings, diagnostics, and shell.

Field state:

- Default workspace is created.
- Required workspace folders are created.
- SQLite is attempted, JSON fallback is available.
- IPC exposes workspace, entities, imports, sessions, attempts, errors, drills, analytics, backup, sync, focus.
- Linear-style shell and routes are active.

Acceptance:

- App opens.
- Workspace survives restart.
- Health check works.
- No renderer filesystem access.
