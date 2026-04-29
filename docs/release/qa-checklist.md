# QA Checklist

## Fresh Install

- App opens.
- Workspace is created.
- Templates exist.
- Health check succeeds.

## Import

- Valid `questions.csv` imports.
- LaTeX renders in question detail.
- Missing required fields appear in report.
- Duplicate question is skipped or updated according to option.

## Study Loop

- Start attempt from question detail.
- Active session timer appears.
- Mark attempt.
- Log error.
- Retest queue updates.
- Dashboard next action changes.

## Review

- Create drill.
- Run Morning Kill Test.
- Pass schedules later.
- Fail remains due today.

## Backup/Sync

- Manual snapshot writes file.
- Full JSON export copies.
- Sync status loads offline.

## Release

- Codebase panel loads.
- Known limitations are current.
- Repo-lock checklist is actionable.
