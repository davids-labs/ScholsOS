# Known Limitations

- `better-sqlite3` is optional; this machine may use `schols.local.json` fallback until native bindings are installed for Electron.
- Git sync is a local Git workflow scaffold, not a hosted cloud account system.
- Conflict reports are generated; perfect automatic conflict resolution is intentionally not built.
- Clipboard image paste depends on OS/browser clipboard permissions. File import remains the reliable fallback.
- No AI APIs are called. AI workflows are export/import artifacts only.
- Focus mode logs and warns; it does not dangerously lock the machine.
- The generated scaffold formerly under `src/shared/types/*.tsx` and `src/shared/types/*Service.ts` has been quarantined in `docs/old-agent-scaffold/shared-types/`. It is archive/reference only.
