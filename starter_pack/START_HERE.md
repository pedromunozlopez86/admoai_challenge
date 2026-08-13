# Starter package

This package accompanies the **UX Engineer (Senior) - Take-Home Challenge**.

## Files

- `starter/types.ts`: shared TypeScript types.
- `starter/seed.ts`: datasets, recipients, a new draft and one existing export.
- `starter/mockSave.ts`: asynchronous mock save behavior with validation, latency, success and a deterministic server failure.

Create a Next.js project and place these files wherever you consider appropriate, or copy them into an existing scaffold. No API keys or external services are required.

You may modify the starter files, but document material changes and assumptions in your README.

## Important behavior

- The mock save function defines and enforces the baseline blocking rules. Review mockSave.ts before implementing validation.
- Warning logic is intentionally left for you to design and implement.
- To reproduce the deterministic server failure, save the `support-tickets` dataset using the `xlsx` format.
- The mock function does not persist data after a page refresh.
