"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertOctagon, CheckCircle2, X, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type BaseSyntheticEvent } from "react";
import {
  FormProvider,
  useForm,
  useWatch,
  type DeepPartialSkipArrayKey,
} from "react-hook-form";

import { ColumnsSection } from "./editor-sections/ColumnsSection";
import { DatasetSection } from "./editor-sections/DatasetSection";
import { EmptyDatasetPlaceholder } from "./editor-sections/EmptyDatasetPlaceholder";
import { FiltersSection } from "./editor-sections/FiltersSection";
import { FormatAndSaveSection } from "./editor-sections/FormatAndSaveSection";
import { NameSection } from "./editor-sections/NameSection";
import { RecipientsSection } from "./editor-sections/RecipientsSection";
import { ScheduleSection } from "./editor-sections/ScheduleSection";
import { ReadinessSummary } from "./readiness-summary";
import { saveScheduledExport } from "../lib/scheduled-export/mock-save";
import { findDatasetById } from "../lib/scheduled-export/seed";
import { describeSchedule } from "../lib/scheduled-export/utc";
import {
  pickDraftFieldErrors,
  scheduledExportSchema,
  validateDraft,
  type DraftFieldErrors,
} from "../lib/scheduled-export/validation";
import { getDraftWarnings } from "../lib/scheduled-export/warnings";
import { useExportEditorStore } from "../store/export-editor-store";
import type {
  ExportFilter,
  ExportSchedule,
  ExistingScheduledExport,
  ScheduledExportDraft,
} from "../lib/scheduled-export/types";

type ScheduledExportEditorProps = {
  mode: "create" | "edit";
  initialDraft: ScheduledExportDraft | ExistingScheduledExport;
};

export function ScheduledExportEditor({
  mode,
  initialDraft,
}: ScheduledExportEditorProps) {
  const form = useForm<ScheduledExportDraft>({
    resolver: zodResolver(scheduledExportSchema),
    defaultValues: initialDraft,
    mode: "onChange",
  });
  const { control, handleSubmit, reset } = form;
  const draft = normalizeDraft(
    useWatch({
      control,
      defaultValue: initialDraft,
    }),
    initialDraft,
  );
  const dataset = useMemo(() => findDatasetById(draft.datasetId), [draft.datasetId]);
  const liveValidation = useMemo(() => validateDraft(draft), [draft]);
  const warnings = useMemo(() => getDraftWarnings(draft), [draft]);
  const [saveFieldErrors, setSaveFieldErrors] = useState<DraftFieldErrors>({});
  const saveState = useExportEditorStore((state) => state.saveState);
  const saveMessage = useExportEditorStore((state) => state.message);
  const setSaving = useExportEditorStore((state) => state.setSaving);
  const setValidationError = useExportEditorStore((state) => state.setValidationError);
  const setServerError = useExportEditorStore((state) => state.setServerError);
  const setSuccess = useExportEditorStore((state) => state.setSuccess);
  const clearFailure = useExportEditorStore((state) => state.clearFailure);
  const resetStore = useExportEditorStore((state) => state.reset);
  const revealedSectionsRef = useRef<HTMLDivElement | null>(null);
  const previousDatasetIdRef = useRef<string | null>(initialDraft.datasetId ?? null);

  useEffect(() => {
    resetStore();
  }, [resetStore]);

  useEffect(() => {
    const previousDatasetId = previousDatasetIdRef.current;

    if (!previousDatasetId && draft.datasetId && revealedSectionsRef.current) {
      window.requestAnimationFrame(() => {
        revealedSectionsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }

    previousDatasetIdRef.current = draft.datasetId;
  }, [draft.datasetId]);

  const mergedFieldErrors = useMemo(
    () => ({ ...liveValidation.fieldErrors, ...saveFieldErrors }),
    [liveValidation.fieldErrors, saveFieldErrors],
  );
  const pageTitle = mode === "create" ? "Create scheduled export" : "Edit scheduled export";
  const blockingErrorCount = Object.keys(mergedFieldErrors).length;

  const clearTransientErrors = () => {
    if (Object.keys(saveFieldErrors).length > 0) {
      setSaveFieldErrors({});
    }

    clearFailure();
  };

  const onValidSubmit = async (values: ScheduledExportDraft) => {
    setSaving();
    const result = await saveScheduledExport(values);

    if (!result.ok) {
      if (result.type === "validation") {
        setSaveFieldErrors(pickDraftFieldErrors(result.fieldErrors));
        setValidationError(result.message);
        return;
      }

      setServerError(result.message);
      return;
    }

    reset(result.export);
    setSuccess(
      `Saved ${result.export.name}. Changes are stored in memory for this session and will not survive a refresh.`,
    );
  };

  const onInvalidSubmit = () => {
    setValidationError("Review the highlighted fields before saving.");
  };

  const submitForm = (event?: BaseSyntheticEvent) => {
    void handleSubmit(onValidSubmit, onInvalidSubmit)(event);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-sky-700">
            Atlas Scheduled Export
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">
            {pageTitle}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-slate-600">
            Build a single export configuration with dataset-first progressive disclosure.
            Column selection and filters stay hidden until a dataset is chosen, while the
            live summary keeps readiness visible the whole time.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <p className="font-medium text-slate-900">UTC schedule preview</p>
          <p className="mt-1">{describeSchedule(draft.schedule)}</p>
        </div>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {saveMessage ? (
          <motion.div
            key={saveState}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={`fixed right-6 bottom-6 z-50 w-[min(28rem,calc(100vw-3rem))] rounded-2xl border px-4 py-3 text-sm shadow-2xl ${
              saveState === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : saveState === "server-error"
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-xl bg-white/75 p-2">
                {saveState === "success" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                ) : saveState === "server-error" ? (
                  <AlertOctagon className="h-5 w-5 text-rose-700" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-700" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {saveState === "success"
                    ? "Saved successfully"
                    : saveState === "server-error"
                      ? "Server error — recovery available"
                      : "Validation issues found"}
                </p>
                <p className="mt-1">{saveMessage}</p>
              </div>
              <button
                type="button"
                onClick={resetStore}
                className="rounded-full p-1 text-slate-500 transition hover:bg-white/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <FormProvider {...form}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
          <form className="space-y-6" onChange={clearTransientErrors} onSubmit={submitForm}>
            <NameSection error={mergedFieldErrors.name} />
            <DatasetSection
              error={mergedFieldErrors.datasetId}
              onInteraction={clearTransientErrors}
            />

            <AnimatePresence initial={false} mode="wait">
              {dataset ? (
                <motion.div
                  key="dataset-sections"
                  ref={revealedSectionsRef}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="space-y-6 overflow-hidden"
                >
                  <ColumnsSection
                    error={mergedFieldErrors.selectedColumnIds}
                    onInteraction={clearTransientErrors}
                  />
                  <FiltersSection
                    error={mergedFieldErrors.filters}
                    onInteraction={clearTransientErrors}
                  />
                  <ScheduleSection
                    error={mergedFieldErrors.schedule}
                    onInteraction={clearTransientErrors}
                  />
                  <RecipientsSection
                    error={mergedFieldErrors.recipientIds}
                    onInteraction={clearTransientErrors}
                  />
                  <FormatAndSaveSection
                    blockingErrorCount={blockingErrorCount}
                    warningsCount={warnings.length}
                    onInteraction={clearTransientErrors}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="dataset-placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <EmptyDatasetPlaceholder />
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <ReadinessSummary
            draft={draft}
            dataset={dataset}
            blockingErrors={mergedFieldErrors}
            warnings={warnings}
          />
        </div>
      </FormProvider>
    </div>
  );
}

function normalizeDraft(
  draft: DeepPartialSkipArrayKey<ScheduledExportDraft> | undefined,
  fallbackDraft: ScheduledExportDraft | ExistingScheduledExport,
): ScheduledExportDraft {
  return {
    id: draft?.id ?? fallbackDraft.id,
    name: draft?.name ?? fallbackDraft.name,
    datasetId: draft?.datasetId ?? fallbackDraft.datasetId,
    selectedColumnIds: draft?.selectedColumnIds ?? fallbackDraft.selectedColumnIds,
    filters: normalizeFilters(draft?.filters, fallbackDraft.filters),
    schedule: normalizeSchedule(draft?.schedule, fallbackDraft.schedule),
    recipientIds: draft?.recipientIds ?? fallbackDraft.recipientIds,
    format: draft?.format ?? fallbackDraft.format,
  };
}

function normalizeFilters(
  filters: DeepPartialSkipArrayKey<ScheduledExportDraft>["filters"],
  fallbackFilters: ExportFilter[],
): ExportFilter[] {
  if (!filters) {
    return fallbackFilters;
  }

  const nextFilters: ExportFilter[] = [];

  for (const filter of filters) {
    if (
      filter &&
      typeof filter.columnId === "string" &&
      typeof filter.operator === "string" &&
      typeof filter.value === "string"
    ) {
      nextFilters.push({
        columnId: filter.columnId,
        operator: filter.operator,
        value: filter.value,
      });
    }
  }

  return nextFilters;
}

function normalizeSchedule(
  schedule: DeepPartialSkipArrayKey<ScheduledExportDraft>["schedule"],
  fallbackSchedule: ExportSchedule | null,
): ExportSchedule | null {
  if (schedule === undefined) {
    return fallbackSchedule;
  }

  if (schedule === null) {
    return null;
  }

  if (schedule.type === "once" && typeof schedule.runAt === "string") {
    return {
      type: "once",
      runAt: schedule.runAt,
    };
  }

  if (
    schedule.type === "recurring" &&
    schedule.frequency === "daily" &&
    typeof schedule.timeUtc === "string"
  ) {
    return {
      type: "recurring",
      frequency: "daily",
      timeUtc: schedule.timeUtc,
      endDate: schedule.endDate ?? null,
    };
  }

  if (
    schedule.type === "recurring" &&
    schedule.frequency === "weekly" &&
    typeof schedule.timeUtc === "string" &&
    (schedule.dayOfWeek === 0 ||
      schedule.dayOfWeek === 1 ||
      schedule.dayOfWeek === 2 ||
      schedule.dayOfWeek === 3 ||
      schedule.dayOfWeek === 4 ||
      schedule.dayOfWeek === 5 ||
      schedule.dayOfWeek === 6)
  ) {
    return {
      type: "recurring",
      frequency: "weekly",
      timeUtc: schedule.timeUtc,
      endDate: schedule.endDate ?? null,
      dayOfWeek: schedule.dayOfWeek,
    };
  }

  if (
    schedule.type === "recurring" &&
    schedule.frequency === "monthly" &&
    typeof schedule.timeUtc === "string" &&
    typeof schedule.dayOfMonth === "number"
  ) {
    return {
      type: "recurring",
      frequency: "monthly",
      timeUtc: schedule.timeUtc,
      endDate: schedule.endDate ?? null,
      dayOfMonth: schedule.dayOfMonth,
    };
  }

  return fallbackSchedule;
}
