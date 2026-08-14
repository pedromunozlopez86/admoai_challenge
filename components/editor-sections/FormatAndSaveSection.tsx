"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { useExportEditorStore } from "../../store/export-editor-store";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  SectionHeading,
  sectionCardClass,
  primaryButtonClass,
} from "./shared";

type FormatAndSaveSectionProps = {
  blockingErrorCount: number;
  warningsCount: number;
  onInteraction: () => void;
};

export function FormatAndSaveSection({
  blockingErrorCount,
  warningsCount,
  onInteraction,
}: FormatAndSaveSectionProps) {
  const { control, formState, setValue } = useFormContext<ScheduledExportDraft>();
  const datasetId = useWatch({
    control,
    name: "datasetId",
  });
  const format = useWatch({
    control,
    name: "format",
  });
  const saveState = useExportEditorStore((state) => state.saveState);

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Output"
        title="Choose export format and save"
        description="Use this section to test the deterministic server recovery state for support tickets + XLSX."
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {(["csv", "xlsx", "json"] as const).map((formatOption) => {
          const checked = format === formatOption;

          return (
            <button
              key={formatOption}
              type="button"
              onClick={() => {
                onInteraction();
                setValue("format", formatOption, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
              className={`rounded-2xl border px-4 py-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${
                checked
                  ? "border-sky-500 bg-sky-50 text-sky-900 shadow-sm ring-1 ring-sky-100"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <p className="font-medium uppercase">{formatOption}</p>
              <p className="mt-1 text-sm">
                {formatOption === "csv" && "Best for lightweight tabular exports."}
                {formatOption === "xlsx" &&
                  "Spreadsheet-ready, but support tickets intentionally fail."}
                {formatOption === "json" && "Useful for structured downstream workflows."}
              </p>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {datasetId === "support-tickets" && format === "xlsx" ? (
          <motion.div
            key="degraded-xlsx-warning"
            initial={{ opacity: 0, height: 0, y: -12 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="mt-4 overflow-hidden"
          >
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-white/70 p-2">
                  <AlertTriangle className="h-5 w-5 text-amber-700" />
                </div>
                <div>
                  <p className="font-semibold text-amber-950">Known degradation</p>
                  <p className="mt-1">
                    XLSX exports for Support Tickets are currently degraded. Saving will fail.
                    Consider using CSV.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {blockingErrorCount > 0
            ? "Resolve blocking issues before saving."
            : warningsCount > 0
              ? "Warnings will not block saving."
              : "This export is ready to save."}
        </p>
        <button
          type="submit"
          disabled={formState.isSubmitting}
          className={`${primaryButtonClass} px-6 py-3 font-semibold disabled:cursor-not-allowed disabled:bg-slate-400`}
        >
          {formState.isSubmitting || saveState === "saving" ? "Saving..." : "Save export"}
        </button>
      </div>
    </section>
  );
}
