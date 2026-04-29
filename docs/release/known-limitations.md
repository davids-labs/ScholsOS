# Known Limitations

- `better-sqlite3` is optional; this machine may use `schols.local.json` fallback until native bindings are installed for Electron.
- Git sync is a local Git workflow scaffold, not a hosted cloud account system.
- Conflict reports are generated; perfect automatic conflict resolution is intentionally not built.
- Clipboard image paste depends on OS/browser clipboard permissions. File import remains the reliable fallback.
- No AI APIs are called. AI workflows are export/import artifacts only.
- Focus mode logs and warns; it does not dangerously lock the machine.
- The generated files under `src/shared/types/*.tsx` are excluded from the build because they are an alternate scaffold, not the live app path.
