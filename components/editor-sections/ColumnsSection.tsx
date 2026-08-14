"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { findDatasetById } from "../../lib/scheduled-export/seed";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  FieldError,
  SectionHeading,
  checkboxClass,
  pillButtonClass,
  sectionCardClass,
} from "./shared";

type ColumnsSectionProps = {
  error?: string;
  onInteraction: () => void;
};

export function ColumnsSection({ error, onInteraction }: ColumnsSectionProps) {
  const { control, setValue } = useFormContext<ScheduledExportDraft>();
  const datasetId = useWatch({
    control,
    name: "datasetId",
  });
  const selectedColumnIds = useWatch({
    control,
    name: "selectedColumnIds",
  }) ?? [];
  const dataset = findDatasetById(datasetId ?? null);

  if (!dataset) {
    return null;
  }

  const toggleColumn = (columnId: string, checked: boolean) => {
    onInteraction();
    const nextSelectedColumnIds = checked
      ? [...selectedColumnIds, columnId]
      : selectedColumnIds.filter((selectedColumnId) => selectedColumnId !== columnId);

    setValue("selectedColumnIds", nextSelectedColumnIds, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const selectAllColumns = () => {
    onInteraction();
    setValue(
      "selectedColumnIds",
      dataset.columns.map((column) => column.id),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const clearColumns = () => {
    onInteraction();
    setValue("selectedColumnIds", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Columns"
        title="Choose output columns"
        description="Columns reset when you change datasets so stale selections do not leak across schemas."
      />
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={selectAllColumns}
          className={pillButtonClass}
        >
          Select all
        </button>
        <button
          type="button"
          onClick={clearColumns}
          className={pillButtonClass}
        >
          Clear all
        </button>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {dataset.columns.map((column) => {
          const checked = selectedColumnIds.includes(column.id);

          return (
            <label
              key={column.id}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition duration-200 ${
              checked
                ? "border-sky-400 bg-sky-50 shadow-sm ring-1 ring-sky-100"
                : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => toggleColumn(column.id, event.target.checked)}
                className={checkboxClass}
              />
              <div className="min-w-0">
                <p className="break-words font-medium text-slate-900">{column.label}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
                  {column.type}
                </p>
              </div>
            </label>
          );
        })}
      </div>
      <FieldError message={error} />
    </section>
  );
}
