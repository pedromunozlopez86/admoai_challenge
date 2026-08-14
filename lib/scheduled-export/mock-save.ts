import { datasets, existingExport, recipients } from "./seed";
import type { SaveResult, ScheduledExportDraft } from "./types";

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const isValidUtcTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/**
 * `ExportSchedule["runAt"]` must be an ISO 8601 instant in UTC, ending in `Z`.
 * A timezone-less string like `2026-08-12T09:30` parses as local time, so it would
 * silently disagree with the UTC-everywhere rule. Requiring the `Z` keeps the
 * comparison below unambiguous. Documented on the type in `types.ts`.
 */
const isIsoUtcInstant = (value: string) =>
  /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?Z$/.test(value) &&
  !Number.isNaN(Date.parse(value));

/** Date-only ISO string (`YYYY-MM-DD`), which `Date.parse` already reads as UTC. */
const isIsoUtcDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

const isValidDayOfWeek = (value: number) =>
  Number.isInteger(value) && value >= 0 && value <= 6;

const isValidDayOfMonth = (value: number) =>
  Number.isInteger(value) && value >= 1 && value <= 31;

export async function saveScheduledExport(
  draft: ScheduledExportDraft,
): Promise<SaveResult> {
  await wait(700);

  const fieldErrors: Record<string, string> = {};

  if (!draft.name.trim()) {
    fieldErrors.name = "Give the export a name.";
  }

  const dataset = datasets.find((item) => item.id === draft.datasetId);

  if (!dataset) {
    fieldErrors.datasetId = "Select a valid dataset.";
  }

  if (draft.selectedColumnIds.length === 0) {
    fieldErrors.selectedColumnIds = "Select at least one column.";
  } else if (
    dataset &&
    draft.selectedColumnIds.some(
      (columnId) => !dataset.columns.some((column) => column.id === columnId),
    )
  ) {
    fieldErrors.selectedColumnIds =
      "One or more selected columns do not belong to this dataset.";
  }

  const hasInvalidFilter = draft.filters.some(
    (filter) =>
      !dataset?.columns.some((column) => column.id === filter.columnId) ||
      !filter.value.trim(),
  );

  if (hasInvalidFilter) {
    fieldErrors.filters =
      "Each filter needs a valid column and a non-empty value.";
  }

  if (!draft.schedule) {
    fieldErrors.schedule = "Configure when the export should run.";
  } else if (draft.schedule.type === "once") {
    if (!isIsoUtcInstant(draft.schedule.runAt)) {
      fieldErrors.schedule =
        "Choose a valid date and time. It must be sent as UTC, ending in “Z”.";
    } else if (Date.parse(draft.schedule.runAt) <= Date.now()) {
      fieldErrors.schedule = "The one-time export must run in the future.";
    }
  } else {
    if (!isValidUtcTime(draft.schedule.timeUtc)) {
      fieldErrors.schedule = "Choose a valid recurring UTC time.";
    } else if (
      draft.schedule.frequency === "weekly" &&
      !isValidDayOfWeek(draft.schedule.dayOfWeek)
    ) {
      fieldErrors.schedule = "Choose which weekday the export should run on.";
    } else if (
      draft.schedule.frequency === "monthly" &&
      !isValidDayOfMonth(draft.schedule.dayOfMonth)
    ) {
      fieldErrors.schedule = "Choose a day of the month between 1 and 31.";
    } else if (
      draft.schedule.endDate &&
      (!isIsoUtcDate(draft.schedule.endDate) ||
        draft.schedule.endDate < new Date().toISOString().slice(0, 10))
    ) {
      fieldErrors.schedule = "The recurring end date cannot be in the past.";
    }
  }

  if (draft.recipientIds.length === 0) {
    fieldErrors.recipientIds = "Select at least one active recipient.";
  } else {
    const selectedRecipients = draft.recipientIds.map((id) =>
      recipients.find((recipient) => recipient.id === id),
    );

    if (selectedRecipients.some((recipient) => !recipient)) {
      fieldErrors.recipientIds = "One or more recipients are invalid.";
    } else if (
      selectedRecipients.some((recipient) => recipient?.status !== "active")
    ) {
      fieldErrors.recipientIds =
        "Inactive recipients must be removed or replaced before saving.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      type: "validation",
      message: "Review the highlighted fields before saving.",
      fieldErrors,
    };
  }

  // Deterministic server failure for demonstrating a recovery state.
  if (draft.datasetId === "support-tickets" && draft.format === "xlsx") {
    return {
      ok: false,
      type: "server",
      message:
        "XLSX exports are temporarily unavailable. Choose another format or try again later.",
    };
  }

  const now = new Date().toISOString();
  const originalCreatedAt =
    draft.id === existingExport.id ? existingExport.createdAt : now;

  return {
    ok: true,
    export: {
      ...draft,
      id: draft.id ?? `export-${Date.now()}`,
      createdAt: originalCreatedAt,
      updatedAt: now,
    },
  };
}
