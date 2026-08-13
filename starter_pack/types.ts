export type ColumnType = "string" | "number" | "date" | "boolean";

export type DatasetColumn = {
  id: string;
  label: string;
  type: ColumnType;
};

export type Dataset = {
  id: string;
  name: string;
  description: string;
  rowCount: number;
  columns: DatasetColumn[];
  status: "active" | "legacy";
  /** Hour of the day, in UTC, when the dataset finishes its daily refresh. */
  refreshHourUtc?: number;
};

export type Recipient = {
  id: string;
  name: string;
  email: string;
  status: "active" | "inactive";
};

export type ExportFormat = "csv" | "xlsx" | "json";

export type FilterOperator =
  | "equals"
  | "contains"
  | "greater_than"
  | "less_than";

export type ExportFilter = {
  columnId: string;
  operator: FilterOperator;
  value: string;
};

export type ExportFrequency = "daily" | "weekly" | "monthly";

/** Day of the week in UTC, matching `Date#getUTCDay()`: 0 = Sunday ... 6 = Saturday. */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

type RecurringScheduleBase = {
  type: "recurring";
  /** HH:mm in UTC. */
  timeUtc: string;
  /** Date-only ISO string (`YYYY-MM-DD`), interpreted as UTC. Optional. */
  endDate: string | null;
};

export type ExportSchedule =
  | {
      type: "once";
      /**
       * The instant to run at, as an ISO 8601 UTC string ending in `Z`
       * (for example `2026-08-12T09:30:00.000Z`).
       *
       * Timezone-less values such as `2026-08-12T09:30` are rejected: `Date.parse`
       * reads them as local time, which contradicts the rule that every schedule
       * time in this product is UTC. Convert before assigning, e.g.
       * `new Date(...).toISOString()`.
       */
      runAt: string;
    }
  | (RecurringScheduleBase & { frequency: "daily" })
  | (RecurringScheduleBase & {
      frequency: "weekly";
      /** Which weekday the export runs on, in UTC. Required for weekly schedules. */
      dayOfWeek: DayOfWeek;
    })
  | (RecurringScheduleBase & {
      frequency: "monthly";
      /**
       * Day of the month the export runs on, in UTC (1-31). Required for monthly
       * schedules. Months shorter than the chosen day run on their last day.
       */
      dayOfMonth: number;
    });

export type ScheduledExportDraft = {
  id?: string;
  name: string;
  datasetId: string | null;
  selectedColumnIds: string[];
  filters: ExportFilter[];
  schedule: ExportSchedule | null;
  recipientIds: string[];
  format: ExportFormat;
};

export type ExistingScheduledExport = ScheduledExportDraft & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type SaveResult =
  | { ok: true; export: ExistingScheduledExport }
  | {
      ok: false;
      type: "validation" | "server";
      message: string;
      fieldErrors?: Record<string, string>;
    };
