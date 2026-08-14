# Atlas Scheduled Export

Lane A implementation for the UX and interface-depth take-home challenge.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/create` for the empty draft flow or `http://localhost:3000/edit/export-existing-001` for the seeded edit flow.

## What is implemented

- Next.js App Router routes for `/create` and `/edit/[id]`
- a single-page, dataset-first progressive disclosure form
- React Hook Form + Zod validation aligned with the blocking rules from the provided mock save behavior
- warning detection for:
  - schedule before dataset refresh hour
  - legacy datasets
  - zero-row datasets
- a live readiness summary with red / yellow / green states
- deterministic server-error recovery for `support-tickets` + `xlsx`
- one automated Vitest check for the schedule-before-refresh warning

## Starter file assumptions and material changes

- The starter files were copied into [lib/scheduled-export/](/Users/peter/Downloads/UX Engineer- Take-home test/pedro_admoai/lib/scheduled-export) and kept close to their original contracts.
- The warning engine was intentionally added separately because it is not part of the starter save logic.
- One-time scheduling uses separate UTC date and UTC time inputs, then serializes to an ISO UTC string ending in `Z`. This avoids browser-local timezone ambiguity from `datetime-local`.
- Mock save results are session-local only and do not persist after a refresh, matching the provided challenge constraints.

## Test

```bash
npm run test
```
