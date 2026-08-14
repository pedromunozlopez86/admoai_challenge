import { z } from "zod";

import { datasets, recipients } from "./seed";
import { isIsoUtcDate, isIsoUtcInstant, isValidUtcTime } from "./utc";
import type { ScheduledExportDraft } from "./types";

const filterSchema = z.object({
  columnId: z.string(),
  operator: z.enum(["equals", "contains", "greater_than", "less_than"]),
  value: z.string(),
});

const onceScheduleSchema = z.object({
  type: z.literal("once"),
  runAt: z.string(),
});

const dailyScheduleSchema = z.object({
  type: z.literal("recurring"),
  frequency: z.literal("daily"),
  timeUtc: z.string(),
  endDate: z.string().nullable(),
});

const dayOfWeekSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

const weeklyScheduleSchema = z.object({
  type: z.literal("recurring"),
  frequency: z.literal("weekly"),
  timeUtc: z.string(),
  endDate: z.string().nullable(),
  dayOfWeek: dayOfWeekSchema,
});

const monthlyScheduleSchema = z.object({
  type: z.literal("recurring"),
  frequency: z.literal("monthly"),
  timeUtc: z.string(),
  endDate: z.string().nullable(),
  dayOfMonth: z.number(),
});

const scheduleSchema = z.union([
  onceScheduleSchema,
  dailyScheduleSchema,
  weeklyScheduleSchema,
  monthlyScheduleSchema,
]);

const isValidDayOfWeek = (value: number) =>
  Number.isInteger(value) && value >= 0 && value <= 6;

const isValidDayOfMonth = (value: number) =>
  Number.isInteger(value) && value >= 1 && value <= 31;

export const scheduledExportSchema = z
  .object({
    id: z.string().optional(),
    name: z.string(),
    datasetId: z.string().nullable(),
    selectedColumnIds: z.array(z.string()),
    filters: z.array(filterSchema),
    schedule: scheduleSchema.nullable(),
    recipientIds: z.array(z.string()),
    format: z.enum(["csv", "xlsx", "json"]),
  })
  .superRefine((draft, ctx) => {
    if (!draft.name.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["name"],
        message: "Give the export a name.",
      });
    }

    const dataset = datasets.find((item) => item.id === draft.datasetId);

    if (!dataset) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["datasetId"],
        message: "Select a valid dataset.",
      });
    }

    if (draft.selectedColumnIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["selectedColumnIds"],
        message: "Select at least one column.",
      });
    } else if (
      dataset &&
      draft.selectedColumnIds.some(
        (columnId) => !dataset.columns.some((column) => column.id === columnId),
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["selectedColumnIds"],
        message: "One or more selected columns do not belong to this dataset.",
      });
    }

    const hasInvalidFilter = draft.filters.some(
      (filter) =>
        !dataset?.columns.some((column) => column.id === filter.columnId) ||
        !filter.value.trim(),
    );

    if (hasInvalidFilter) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["filters"],
        message: "Each filter needs a valid column and a non-empty value.",
      });
    }

    if (!draft.schedule) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["schedule"],
        message: "Configure when the export should run.",
      });
    } else if (draft.schedule.type === "once") {
      if (!isIsoUtcInstant(draft.schedule.runAt)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "Choose a valid date and time. It must be sent as UTC, ending in “Z”.",
        });
      } else if (Date.parse(draft.schedule.runAt) <= Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "The one-time export must run in the future.",
        });
      }
    } else {
      if (!isValidUtcTime(draft.schedule.timeUtc)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "Choose a valid recurring UTC time.",
        });
      } else if (
        draft.schedule.frequency === "weekly" &&
        !isValidDayOfWeek(draft.schedule.dayOfWeek)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "Choose which weekday the export should run on.",
        });
      } else if (
        draft.schedule.frequency === "monthly" &&
        !isValidDayOfMonth(draft.schedule.dayOfMonth)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "Choose a day of the month between 1 and 31.",
        });
      } else if (
        draft.schedule.endDate &&
        (!isIsoUtcDate(draft.schedule.endDate) ||
          draft.schedule.endDate < new Date().toISOString().slice(0, 10))
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule"],
          message: "The recurring end date cannot be in the past.",
        });
      }
    }

    if (draft.recipientIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["recipientIds"],
        message: "Select at least one active recipient.",
      });
    } else {
      const selectedRecipients = draft.recipientIds.map((id) =>
        recipients.find((recipient) => recipient.id === id),
      );

      if (selectedRecipients.some((recipient) => !recipient)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["recipientIds"],
          message: "One or more recipients are invalid.",
        });
      } else if (
        selectedRecipients.some((recipient) => recipient?.status !== "active")
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["recipientIds"],
          message: "Inactive recipients must be removed or replaced before saving.",
        });
      }
    }
  });

export type DraftFieldErrors = Partial<
  Record<
    "name" | "datasetId" | "selectedColumnIds" | "filters" | "schedule" | "recipientIds",
    string
  >
>;

const draftFieldNames = [
  "name",
  "datasetId",
  "selectedColumnIds",
  "filters",
  "schedule",
  "recipientIds",
] as const;

const isDraftFieldName = (
  value: string,
): value is keyof DraftFieldErrors => draftFieldNames.includes(value as keyof DraftFieldErrors);

export const validateDraft = (draft: ScheduledExportDraft) => {
  const result = scheduledExportSchema.safeParse(draft);

  if (result.success) {
    return {
      isValid: true,
      fieldErrors: {} satisfies DraftFieldErrors,
    };
  }

  const fieldErrors: DraftFieldErrors = {};

  for (const issue of result.error.issues) {
    const fieldName = issue.path[0];

    if (typeof fieldName === "string" && isDraftFieldName(fieldName) && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = issue.message;
    }
  }

  return {
    isValid: false,
    fieldErrors,
  };
};

export const pickDraftFieldErrors = (
  fieldErrors: Record<string, string> | undefined,
): DraftFieldErrors => {
  if (!fieldErrors) {
    return {};
  }

  const nextFieldErrors: DraftFieldErrors = {};

  for (const [fieldName, message] of Object.entries(fieldErrors)) {
    if (isDraftFieldName(fieldName)) {
      nextFieldErrors[fieldName] = message;
    }
  }

  return nextFieldErrors;
};
