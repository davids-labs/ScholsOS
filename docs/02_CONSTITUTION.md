# The Ghost — Schols OS
## Document 02: Constitution

**Version:** 1.0  
**Status:** Authoritative  
**Scope:** Product constitution, design principles, UX constraints, non-negotiables

---

## Preamble

This constitution defines the rules the product must obey. Every feature, screen, and design decision must be evaluated against these articles. If a feature conflicts with the constitution, the feature is cut or redesigned. The constitution is not a wishlist — it is a constraint system.

---

## Article 1 — Execution Over Planning

Every screen must help the user do exactly one of the following:

- Start work
- Continue work
- Review mistakes
- Measure progress
- Recover from a bad day

If a feature does not directly improve execution, it must be cut.  
Planning tools, aesthetic features, and passive archives are not acceptable substitutes for execution infrastructure.

---

## Article 2 — No AI in the App

The app must not contain:

- Embedded AI chat
- AI response generation
- AI reasoning or inference
- Cloud model calls of any kind

External AI tools are part of the broader study workflow but exist outside the app. The app may store:

- External AI-generated documents (as materials)
- Prompt templates (as references)
- Links to external sessions

The app does not run AI. The app stores and organises the outputs of AI used elsewhere.

---

## Article 3 — Local-First Always

The app must work offline without degradation.

Source of truth is local. Sync is a second layer that augments the local foundation — it does not replace it.

The app must never fail to open, load data, or run a session due to missing internet connectivity.

---

## Article 4 — ADHD-First UX

Every workflow must reduce:

- Ambiguity about what to do next
- Task switching costs
- Drift and distraction
- Friction to begin work
- Overwhelm from long or dense lists

Every workflow must increase:

- Visible progress
- Urgency and time pressure
- Reward and completion feedback
- Clarity of the immediate next step
- Sense of momentum

The UX must assume the user has a short attention window and design around it rather than fighting it.

---

## Article 5 — Question-Level Granularity

Study state must be tracked at the level of:

- Paper
- Year
- Question
- Sub-question
- Topic
- Derivation
- Formula or drill item
- Error instance

"I studied mechanics today" is not trackable. "I attempted Paper II 2022 Q3a and logged one algebraic slip" is.

---

## Article 6 — Speed Matters

The app is not only training for correctness. It trains for:

- Correctness
- Retrieval speed (drill recall)
- Solve speed (timed questions)
- Transition speed (between questions)
- Endurance (126-minute simulations)

Speed must be a first-class tracked metric alongside confidence and correctness. The 126-minute full-paper simulation mode is a product pillar, not an optional feature.

---

## Article 7 — Errors Are Assets

Mistakes must never disappear.

Every meaningful failure must be:

- Logged with error type and root cause
- Classified by category (algebraic slip, concept gap, speed failure, misread, logic gap, blanked, etc.)
- Reviewable in a dedicated error queue
- Schedulable for review follow-up
- Traceable back to the exact source question

An error left unclassified is a wasted rep. The error log is not a shame record — it is a training database.

---

## Article 8 — One Source of Operational Truth

The app must become the daily home base.

When a study day begins, the user must not need to ask: "What do I do now?"

The app answers that question. It displays:

- What is due
- What is weak
- What was missed
- What to do next

The dashboard must be functional enough to replace a handwritten plan.

---

## Article 9 — Motivation Is Instrumental

Gamification exists to increase study compliance. It does not exist to be a game.

Points, streaks, XP, dashboards, and visual progress elements must:

- Increase the probability of starting work
- Increase the probability of completing a block
- Increase the probability of returning the next day

If a gamification element creates avoidance behaviour, adds cognitive overhead, or turns the app into a toy, it must be removed or hidden.

The user must be able to turn off or hide gamification elements entirely if they become counterproductive.

---

## Article 10 — Build for Resale Later

Version 1 is personal and Schols-specific. The architecture must nonetheless support generalisation.

This means:

- Modular data model with configurable papers and modules
- Importable syllabus structures via CSV or JSON
- Editable drill banks and derivation libraries
- Reusable timer, error, and session systems
- No hard-coded Trinity-specific logic inside core services

The system must be extractable into a product for any student preparing for high-stakes competitive exams, without a full rewrite.

---

## UX Non-Negotiables

### The app must feel

- Minimal and low-clutter
- Sharp and visually decisive
- Modern with strong typography and spacing
- Serious — not a game, not a toy
- Easy to resume after being away for hours
- Rewarding without being distracting

### The app must avoid

- Deeply nested navigation
- Decorative visual elements with no functional purpose
- Social feed energy or notification spam
- Requiring extensive typing for small actions (e.g. logging an error)
- Messy or confusing onboarding
- Noisy or decorative colour use

### Design direction

- Dark mode first, light mode optional
- Colour reserved for urgency, status, and reward signalling only
- Strong spacing and typographic hierarchy
- Obvious primary call-to-action buttons on every screen
- Key metrics visible above the fold on every major screen
- Keyboard shortcuts for all primary actions

---

## Constraint Summary Table

| Constraint | Rule |
|---|---|
| AI in app | Never |
| Offline operation | Always |
| Question tracking granularity | Paper → Year → Question → Sub-question |
| Speed tracking | Required on all attempt records |
| Error classification | Required on all error logs |
| UI complexity | Minimal. Cut if not directly serving execution |
| Gamification | Allowed only if it increases compliance |
| Future generalisation | Architecture must support it |
| Focus enforcement | Configurable — never enforced at max strictness without override |
| Data backup | Required before all destructive operations |

---

*End of Document 02: Constitution*
