# PLAN_00_FULL_INTEGRATION_COMMANDER

Supreme build law for Schols OS.

The app is a local-first, Linear-style Electron command centre. It optimises for evidence-producing study workflows, not planning aesthetics. A valid hour must have a task, timer, and output.

Permanent loop:

```text
import -> triage/tag -> timed attempt -> mark -> log error -> schedule retest -> dashboard next action -> backup/sync
```

Rules:

- No AI APIs inside the app.
- AI interactions are manual handoff artifacts only.
- Renderer uses typed preload IPC; main owns storage/files.
- SQLite is preferred; JSON fallback must keep the app usable.
- Append-only events and backups protect the nine-month campaign.
- Copy Linear interaction grammar without Linear assets or trademarks.
- Stop at PLAN_08 before study begins.
