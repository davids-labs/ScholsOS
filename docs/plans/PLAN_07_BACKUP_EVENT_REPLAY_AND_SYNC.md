# PLAN_07_BACKUP_EVENT_REPLAY_AND_SYNC

Goal: nine-month durability.

Implemented concepts:

- Manual snapshots.
- Full JSON export/import.
- Pre-import/pre-restore/pre-sync backups.
- JSONL domain event writing.
- Event replay scaffold.
- Git sync scaffold.
- Conflict report creation.
- Material manifest in backup export.

Acceptance:

- App works offline.
- Backup can be exported.
- Workspace sync does not require syncing a live SQLite file as source of truth.
