import { findDatasetById } from "./seed";
import { formatRefreshHourUtc, getUtcMinutesFromSchedule } from "./utc";
import type { ScheduledExportDraft } from "./types";

export type DraftWarning = {
  code: "schedule-before-refresh" | "legacy-dataset" | "empty-dataset";
  title: string;
  message: string;
};

export const getDraftWarnings = (draft: ScheduledExportDraft): DraftWarning[] => {
  const warnings: DraftWarning[] = [];
  const dataset = findDatasetById(draft.datasetId);

  if (!dataset) {
    return warnings;
  }

  if (dataset.status === "legacy") {
    warnings.push({
      code: "legacy-dataset",
      title: "Legacy dataset",
      message: `${dataset.name} is marked legacy. Double-check that downstream consumers still expect this source.`,
    });
  }

  if (dataset.rowCount === 0) {
    warnings.push({
      code: "empty-dataset",
      title: "No rows available",
      message: `${dataset.name} currently has 0 rows, so the export may arrive empty until the next successful sync.`,
    });
  }

  if (dataset.refreshHourUtc !== undefined) {
    const scheduledMinutes = getUtcMinutesFromSchedule(draft.schedule);
    const refreshMinutes = dataset.refreshHourUtc * 60;

    if (scheduledMinutes !== null && scheduledMinutes < refreshMinutes) {
      warnings.push({
        code: "schedule-before-refresh",
        title: "Schedule is before dataset refresh",
        message: `${dataset.name} finishes refreshing at ${formatRefreshHourUtc(dataset.refreshHourUtc)}. This export is scheduled earlier, so it may use stale data.`,
      });
    }
  }

  return warnings;
};
