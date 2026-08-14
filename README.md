# Atlas Scheduled Export - UX Engineer Challenge

Lane A implementation for the UX and interface-depth take-home challenge.

## Run locally

\`\`\`bash
npm install
npm run dev
\`\`\`

Open `http://localhost:3000/create` for the empty draft flow or `http://localhost:3000/edit/export-existing-001` for the seeded edit flow.

## Selected Lane & Priorities
**Selected:** Lane A — UX and Interface Depth

**Prioritized:**
- Creating a robust progressive disclosure UX (avoiding a basic multi-step wizard) with smooth auto-scroll and Framer Motion animations.
- Implementing a live, sticky Readiness Summary to provide constant feedback.
- Floating Toast notifications for clear save/error visibility on long forms.
- Strict, fail-safe UTC handling to prevent timezone drift.
- Graceful error recovery (especially preemptive warnings for known backend constraints).

**Deliberately left out (Cut Line):**
- Persistence beyond the mock session (no real backend/DB integration).
- Drag-and-drop column reordering.
- A comprehensive end-to-end testing suite (Playwright/Cypress), prioritizing instead a fast Vitest unit test for the warning engine.
- Dark mode styling.

## What is implemented
- Next.js App Router routes for `/create` and `/edit/[id]`
- A single-page, dataset-first progressive disclosure form
- React Hook Form + Zod validation aligned with the blocking rules from the provided mock save behavior
- Warning detection for:
  - schedule before dataset refresh hour
  - legacy datasets
  - zero-row datasets
- A live readiness summary with red / yellow / green states
- Deterministic server-error recovery for `support-tickets` + `xlsx`
- One automated Vitest check for the schedule-before-refresh warning

## Three Important Decisions and Rationale
1. **Separation of Form State and Global State:** I used React Hook Form (`<FormProvider>`) to handle all local draft state and Zod for blocking validation. Zustand was strictly reserved for global workflow state (saving, success, server errors). *Rationale:* This prevents the anti-pattern of duplicating form fields in a global store, avoiding unnecessary re-renders and keeping the architecture scalable.
2. **Decoupled Warning Engine:** Non-blocking warnings (like the refresh hour mismatch or legacy datasets) are evaluated independently from the Zod validation schema. *Rationale:* Zod is meant for blocking issues. Decoupling warnings allows the UI to surface risks (Yellow state) without blocking the user from saving, honoring the business requirements cleanly.
3. **Progressive Disclosure via Framer Motion:** The Dataset selection acts as a primary gate. Columns and Filters are hidden until a dataset is chosen, and they animate in smoothly using Framer Motion. *Rationale:* It reduces cognitive load for the user initially, while keeping the entire context on a single page, which is faster to navigate than a traditional wizard.

## Starter file assumptions and material changes
- The starter files were copied into `lib/scheduled-export/` and kept close to their original contracts.
- The warning engine was intentionally added separately because it is not part of the starter save logic.
- One-time scheduling uses separate UTC date and UTC time inputs, then serializes to an ISO UTC string ending in `Z`. This avoids browser-local timezone ambiguity from `datetime-local`.
- Mock save results are session-local only and do not persist after a refresh, matching the provided challenge constraints.
- When hydrating the `existingExport`, the seeded data contains an inactive recipient. I assumed the UI should render this recipient but flag it immediately as a blocking error, rather than silently filtering it out, so the user understands exactly why the export cannot run.

## What I would do with 5 additional hours
- Implement full End-to-End testing using Playwright to cover the critical path (Select Dataset -> Configure -> Save).
- Enhance the UI by displaying the user's local timezone next to the UTC inputs (e.g., "09:00 UTC (05:00 AM your time)") to provide better context without breaking the UTC-everywhere rule.
- Add drag-and-drop functionality for the selected columns to allow users to define the exact export order.

## Artificial Intelligence Usage
- **Tools used:** GitHub Copilot (Agent Mode).
- **How I used it:** I used Copilot to rapidly scaffold the Next.js App Router structure, generate repetitive Tailwind CSS classes, and extract the massive single-file form into modular `<Section>` components using `<FormProvider>`.
- **Recommendation rejected:** Copilot initially attempted to store all the form inputs directly inside the Zustand store. I rejected this and commanded it to refactor the architecture, delegating the draft state to React Hook Form and keeping Zustand strictly for global UI states.
- **Manual review required:** The UTC conversion utilities and the Zod validation `.superRefine` methods required careful manual review and adjustments to ensure they strictly adhered to the business rules defined in `mockSave.ts`.

## Test

```bash
npm run test
```