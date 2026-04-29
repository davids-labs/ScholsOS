# The Ghost — Schols OS
## Document 01: Background

**Version:** 1.0  
**Status:** Authoritative  
**Scope:** Product identity, problem thesis, user definition, goals, success criteria

---

## 1. Product Identity

**Primary name:** The Ghost  
**System name:** Schols OS  
**Commercial name (future):** Schols Command Centre

### One-sentence definition

A local-first Electron study operating system designed to help an ADHD-prone engineering student execute a brutal, high-volume, high-discipline Schols preparation process through structured reps, timed work, error logging, past-paper tracking, and anti-distraction enforcement.

### What the app is

- A study execution machine
- A question bank and repetition tracker
- A timed exam training environment
- An error correction system
- A materials organiser
- A focus enforcement layer
- A daily command centre for Schols preparation

### What the app is not

- Not a notes app
- Not an AI tutor or AI chat interface
- Not a general productivity tool
- Not a passive archive that feels good but does not improve marks
- Not a social or collaborative platform (in v1)

---

## 2. Core Product Thesis

### The real problem

Schols prep is hard not because the content alone is hard. It is hard because:

- There are many papers, all of which must be covered
- Every paper has a 65% floor — weak papers cannot be ignored
- The campaign is long-horizon and mentally brutal
- ADHD makes drift, ambiguity, phone use, and browser wandering lethal
- Standard tools (Notion, spreadsheets, timers) do not create enough structure, friction, or feedback to sustain a 12-hour push consistently

### The solution

Convert study into a system with:

- Clear next actions at all times
- Short visible execution loops
- Hard timers with pacing intelligence
- Question-level tracking granularity
- Error-type diagnosis and structured review
- Gamified reinforcement that serves compliance
- Anti-drift mechanisms at the UX and OS level
- Cross-machine sync with robust local-first architecture

The app is a combat environment, not a planner.

---

## 3. Target User

### Primary user

A Trinity College Dublin engineering student:

- High ambition, willing to do extreme volume
- ADHD-sensitive — prone to distraction, drift, and decision paralysis
- Likes structure, pressure, and visible measurable progress
- Wants a clean, modern, serious-feeling UI
- Needs sync across a Windows desktop and a laptop
- Wants an environment that feels addictive in service of work

### Secondary user (future)

Any Trinity Schols candidate — particularly in engineering — who needs:

- Past paper coverage tracking
- Drill and derivation tracking
- Structured review of errors
- Anti-distraction workflow
- Progress dashboard
- Local knowledge vault

The first version is personal. The architecture must support generalisation without requiring a rewrite.

---

## 4. Product Goals

### Primary goal

Increase probability of Schols success by making the study process:

- Structured
- Trackable
- Intensive
- Repeatable
- Hard to abandon

### Secondary goals

- Reduce time lost deciding what to study
- Reduce distraction leakage
- Force coverage across all papers equally
- Surface weak areas before they become emergencies
- Create a reusable archive of solved questions, derivations, and errors
- Support a 12-hour study day without relying on willpower alone

---

## 5. Success Criteria

### Behavioural success

- User starts deep work faster with less activation friction
- User drifts less during sessions
- User completes more timed past papers
- User revisits errors more systematically
- User can immediately identify where they are weakest

### Academic success

- More question reps completed across all papers
- Faster solve times with better pacing
- Stronger retention of derivations and formulas
- Broader and more even paper coverage
- Fewer repeat mistakes of the same error type

### Product success

- Daily active use during prep season
- Becomes the home screen of the Schols campaign
- Can be shown to another student and immediately make sense
- Architecture can be generalised for a broader market post-Schols

---

## 6. Core Product Model

### Layer 1 — Source Materials

Raw inputs the user brings in:

- OCR-extracted past papers
- Lecture notes and tutorial sheets
- Solutions documents
- Syllabus documents
- External AI-generated explanation docs
- User-written derivation notes
- Error logs

### Layer 2 — Structured Study Objects

Entities in the database:

- Papers, questions, sub-questions
- Topics and syllabus nodes
- Derivations, formulas, algorithms
- Attempts, errors, sessions, drills

### Layer 3 — Execution Systems

How work gets done:

- Timer engine with pacing
- Session task engine with subtasks
- Drill engine with scheduling
- Focus/anti-drift enforcement
- Review queues
- Dashboards and analytics

### Layer 4 — Motivation Systems

How compliance is sustained:

- Streaks (daily, weekly)
- XP and levels
- Visual coverage progress
- Paper health indicators
- "Front Square" transformation visual
- ROI counter

### Layer 5 — Storage and Sync

How the system survives across machines and time:

- SQLite local database
- Local file system for materials
- JSON export and backup
- Workspace-folder-based sync (Git-compatible path)
- Crash-safe snapshot system

---

## 7. Product Scope Overview

### V1 (build now)

Dashboard, Kill-Zone Matrix, Timer, Session task engine, Error log, Materials vault, Drill engine, Basic streak/progress, Local storage, Backup/export.

### V1.5 (after initial Schols use)

Derivation library, Salvage Mode, Audio recall, Weak-paper warning cards, Confidence analytics.

### V2 (future)

C++ logic builder, Examiner-style question tagging, Dependency tree, Stronger focus enforcement, Deeper analytics, Exportable reports.

---

*End of Document 01: Background*
