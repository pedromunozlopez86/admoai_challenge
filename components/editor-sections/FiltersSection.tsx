"use client";

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { findDatasetById } from "../../lib/scheduled-export/seed";
import { FILTER_OPERATOR_LABELS } from "../../lib/scheduled-export/utc";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  FieldError,
  SectionHeading,
  pillButtonClass,
  primaryButtonClass,
  sectionCardClass,
  selectInputClass,
  textInputClass,
} from "./shared";

type FiltersSectionProps = {
  error?: string;
  onInteraction: () => void;
};

export function FiltersSection({ error, onInteraction }: FiltersSectionProps) {
  const { control, register } = useFormContext<ScheduledExportDraft>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "filters",
  });
  const datasetId = useWatch({
    control,
    name: "datasetId",
  });
  const dataset = findDatasetById(datasetId ?? null);

  if (!dataset) {
    return null;
  }

  const addFilter = () => {
    if (dataset.columns.length === 0) {
      return;
    }

    onInteraction();
    append({
      columnId: dataset.columns[0].id,
      operator: "equals",
      value: "",
    });
  };

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Filters"
        title="Refine exported rows"
        description="Filters stay on the same page, but only appear after a dataset is known."
      />
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Filters are optional. Every filter must target this dataset and include a value.
        </p>
        <button
          type="button"
          onClick={addFilter}
          className={primaryButtonClass}
        >
          Add filter
        </button>
      </div>
      {fields.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600">
          No filters yet. Add one if this export should ship a subset of rows.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto]"
            >
              <label className="text-sm">
                <span className="font-medium text-slate-900">Column</span>
                <select
                  {...register(`filters.${index}.columnId`)}
                  className={selectInputClass}
                >
                  {dataset.columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm">
                <span className="font-medium text-slate-900">Operator</span>
                <select
                  {...register(`filters.${index}.operator`)}
                  className={selectInputClass}
                >
                  {Object.entries(FILTER_OPERATOR_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm">
                <span className="font-medium text-slate-900">Value</span>
                <input
                  {...register(`filters.${index}.value`)}
                  className={textInputClass}
                  placeholder="Enter a filter value"
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    onInteraction();
                    remove(index);
                  }}
                  className={pillButtonClass}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <FieldError message={error} />
    </section>
  );
}
