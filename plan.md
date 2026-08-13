## First commit plan

**Lane A — UX and Interface Depth**

- Build a **single-page scheduled export form** in Next.js App Router with **progressive disclosure**, not a wizard.
- Start from the provided starter files: [types.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/types.ts>), [seed.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/seed.ts>), and [mockSave.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/mockSave.ts>).
- Implement two routes:
  - `/create` -> hydrate from `emptyDraft`
  - `/edit/[id]` -> hydrate from `existingExport`
- Prioritize:
  1. routing + runnable local app (`npm run dev`)
  2. UTC-safe form state
  3. progressive disclosure UX
  4. blocking validation + non-blocking warnings
  5. live readiness summary
  6. save + deterministic server-error recovery
  7. one automated warning test
- **Cut line / intentionally left out if time gets tight:**
  - persistence beyond in-memory mocks / refresh
  - auth, backend, real API, DB
  - drag-and-drop column ordering
  - advanced filter builder UX beyond core rules
  - full E2E coverage / visual regression suite
  - polish extras that do not improve the core create/edit flow

## Step-by-step checklist

### 1) Bootstrap and baseline
- [ ] Scaffold a Next.js App Router project in the repo root since the workspace currently only contains starter files and no `package.json`.
- [ ] Add the selected stack: TypeScript, Tailwind, Zustand, React Hook Form, Zod, and a test runner (prefer **Vitest** for speed/simplicity).
- [ ] Copy/move starter data into app-owned modules while preserving the source contracts from [types.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/types.ts>) and save semantics from [mockSave.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/mockSave.ts>).
- [ ] Confirm the baseline runs with `npm run dev`.

### 2) Routing architecture
- [ ] Create App Router pages for:
  - [ ] `/create`
  - [ ] `/edit/[id]`
- [ ] Keep both routes thin and route them into a shared page/container component so create/edit stay behaviorally consistent.
- [ ] For `/create`, initialize from `emptyDraft`.
- [ ] For `/edit/[id]`, load `existingExport` when the id matches; decide a simple not-found state for unknown ids.
- [ ] Keep route-level data loading simple and local since persistence is mock-only.

### 3) Domain/state design
- [ ] Define one normalized client-side draft model that mirrors `ScheduledExportDraft`.
- [ ] Use **React Hook Form** for field state and validation wiring.
- [ ] Use **Zustand** only for cross-component/shared editor state that benefits from centralization (for example save status, derived warnings, or draft hydration/reset), not for duplicating every RHF field.
- [ ] Establish a single source of truth for:
  - [ ] current draft
  - [ ] selected dataset
  - [ ] blocking issues
  - [ ] warnings
  - [ ] save status / last result

### 4) UTC handling strategy
- [ ] Create a dedicated UTC utility layer before UI work.
- [ ] Enforce the exact rules from [types.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/types.ts>):
  - [ ] one-time schedule must serialize to full ISO UTC ending in `Z`
  - [ ] recurring time must remain `HH:mm` in UTC
  - [ ] recurring end date must remain `YYYY-MM-DD` interpreted as UTC
- [ ] Decide clear adapters between HTML inputs and stored values:
  - [ ] date input <-> UTC date string
  - [ ] time input <-> `timeUtc`
  - [ ] datetime-local input <-> ISO UTC `runAt`
- [ ] Avoid any local-time ambiguity in the form model, previews, validation, and save payload.

### 5) Shared form shell and progressive disclosure layout
- [ ] Build a single-page layout with a stable structure rather than step transitions.
- [ ] Recommended information architecture:
  - [ ] **Left/main column:** editable sections
  - [ ] **Right/sidebar or sticky panel:** readiness summary / live preview
- [ ] Order the main sections:
  1. [ ] Export name
  2. [ ] Dataset selection
  3. [ ] Column selection *(hidden/disabled until dataset chosen)*
  4. [ ] Filters *(hidden/disabled until dataset chosen)*
  5. [ ] Schedule
  6. [ ] Recipients
  7. [ ] Format + save actions
- [ ] Use progressive disclosure cues:
  - [ ] placeholder/empty state before dataset selection
  - [ ] reveal dependent sections immediately after selection
  - [ ] preserve context on one page instead of navigating steps

### 6) Dataset selection UX
- [ ] Present datasets with enough context to support decision-making:
  - [ ] name
  - [ ] description
  - [ ] row count
  - [ ] status (`active` / `legacy`)
  - [ ] refresh hour if present
- [ ] Make the selected dataset clearly visible after choice.
- [ ] Plan for edge datasets from [seed.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/seed.ts>):
  - [ ] wide schema (`analytics-wide`)
  - [ ] zero rows (`empty-import`)
  - [ ] legacy dataset (`legacy-audit`)

### 7) Column selection UX
- [ ] Once a dataset is chosen, load only that dataset’s columns.
- [ ] Support large-column usability:
  - [ ] searchable or scannable list
  - [ ] select all / clear all
  - [ ] long-label-safe layout
- [ ] Keep validation aligned with `mockSave`: at least one selected column, and only columns from the chosen dataset.
- [ ] Decide whether changing datasets clears incompatible selected columns automatically (recommended) and communicate it clearly.

### 8) Filters UX
- [ ] Reveal filters only after dataset selection.
- [ ] Restrict filter column choices to the chosen dataset.
- [ ] Provide operator choices from the type contract.
- [ ] Support add/remove filter rows.
- [ ] Validate non-empty values and valid dataset column binding to match `mockSave`.

### 9) Schedule UX
- [ ] Support:
  - [ ] one-time
  - [ ] recurring daily
  - [ ] recurring weekly
  - [ ] recurring monthly
- [ ] Use conditional fields based on schedule type/frequency.
- [ ] Keep UTC explicit in labels, helper text, and summary text.
- [ ] For edit mode, prefill the seeded weekly finance schedule from [seed.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/seed.ts>).
- [ ] Make “UTC everywhere” visually obvious to reduce user error.

### 10) Recipient and format UX
- [ ] Render recipients with status visibility.
- [ ] Allow inactive recipients to be visible in edit mode so the blocking issue is understandable, but prevent silent acceptance.
- [ ] Make format selection straightforward (`csv`, `xlsx`, `json`).
- [ ] Ensure the seeded inactive recipient on edit is surfaced as a blocking issue immediately.

### 11) Blocking validation engine
- [ ] Mirror server-side blocking rules from [mockSave.ts](</Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/starter_pack/mockSave.ts>) in client-side validation for fast feedback:
  - [ ] empty name
  - [ ] invalid/missing dataset
  - [ ] zero selected columns
  - [ ] invalid selected columns for dataset
  - [ ] invalid filters / empty filter values
  - [ ] missing schedule
  - [ ] invalid one-time UTC instant
  - [ ] one-time schedule in the past
  - [ ] invalid recurring UTC time
  - [ ] invalid weekday / day-of-month
  - [ ] recurring end date in the past
  - [ ] no recipients
  - [ ] invalid recipients
  - [ ] inactive recipients
- [ ] Keep client validation messages close to server wording so save failures feel consistent.
- [ ] On save, still trust `mockSave` as the authoritative final check.

### 12) Warning engine (non-blocking)
- [ ] Implement a separate derived-warning layer, not mixed into blocking field errors.
- [ ] Add warnings for:
  - [ ] schedule time earlier than dataset `refreshHourUtc`
  - [ ] dataset status is `legacy`
  - [ ] dataset `rowCount` is `0`
- [ ] Define comparison behavior carefully:
  - [ ] for recurring schedules, compare `timeUtc` hour against `refreshHourUtc`
  - [ ] for one-time schedules, compare the UTC hour of `runAt`
  - [ ] only evaluate refresh warning when a dataset and schedule both exist and the dataset has `refreshHourUtc`
- [ ] Make warnings persistent and visible in both the section context and readiness summary.

### 13) Readiness summary / live preview
- [ ] Build a live-updating summary component that reads from current form state + derived validation/warnings.
- [ ] Show a clear status system:
  - [ ] **Green:** ready to save
  - [ ] **Yellow:** save allowed, but warnings present
  - [ ] **Red:** blocking issues prevent save
- [ ] Include concise sections such as:
  - [ ] export name
  - [ ] selected dataset
  - [ ] selected column count
  - [ ] filter count
  - [ ] schedule preview in UTC
  - [ ] recipients count / invalid recipients note
  - [ ] format
- [ ] Make the summary actionable by pointing users back to missing/problem areas.

### 14) Save flow and recovery states
- [ ] Wire save action to `saveScheduledExport`.
- [ ] Handle states cleanly:
  - [ ] idle
  - [ ] saving
  - [ ] validation error
  - [ ] server error
  - [ ] success
- [ ] Map returned `fieldErrors` back into RHF fields.
- [ ] Handle deterministic server error for `support-tickets + xlsx` as a recoverable state:
  - [ ] show a clear banner/message
  - [ ] preserve form state
  - [ ] guide the user to change format or retry
- [ ] On success, show confirmation without pretending persistence survives refresh.

### 15) Edit-mode specific acceptance checks
- [ ] Opening `/edit/[id]` with the seeded export should immediately show:
  - [ ] blocking inactive recipient
  - [ ] warning for schedule before dataset refresh hour
- [ ] Confirm the edit experience demonstrates the challenge’s intended recovery path.

### 16) Testing plan
- [ ] Add one automated test using **Vitest** for warning derivation.
- [ ] Recommended test: finance-summary weekly schedule at `03:00` UTC should produce the “before refresh hour” warning because refresh is `04:00` UTC.
- [ ] Keep the warning engine extracted enough to test without rendering the whole page.

### 17) Validation and final verification
- [ ] Run targeted tests.
- [ ] Run the app locally with `npm run dev`.
- [ ] Manually verify:
  - [ ] `/create` starts empty
  - [ ] `/edit/[id]` hydrates existing export
  - [ ] dataset-first progressive disclosure works
  - [ ] UTC inputs serialize correctly
  - [ ] warnings vs blocking errors are distinct
  - [ ] readiness summary updates live
  - [ ] deterministic server error recovery works

### 18) If time remains after MVP
- [ ] Polish responsive behavior and sticky summary layout.
- [ ] Improve empty/loading/not-found states.
- [ ] Add lightweight accessibility pass (labels, error associations, keyboard flow).
- [ ] Add subtle UX refinements for large datasets and long labels.