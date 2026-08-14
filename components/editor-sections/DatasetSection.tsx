"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { datasets } from "../../lib/scheduled-export/seed";
import { formatRefreshHourUtc, formatRowCount } from "../../lib/scheduled-export/utc";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  FieldError,
  SectionHeading,
  cardOptionClass,
  sectionCardClass,
} from "./shared";

type DatasetSectionProps = {
  error?: string;
  onInteraction: () => void;
};

export function DatasetSection({ error, onInteraction }: DatasetSectionProps) {
  const { control, setValue } = useFormContext<ScheduledExportDraft>();
  const datasetId = useWatch({
    control,
    name: "datasetId",
  });

  const selectDataset = (nextDatasetId: string) => {
    onInteraction();
    const isSameDataset = datasetId === nextDatasetId;

    setValue("datasetId", nextDatasetId, {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (!isSameDataset) {
      setValue("selectedColumnIds", [], {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("filters", [], {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Dataset"
        title="Choose the source dataset"
        description="This is the primary decision. We only reveal columns and filters once a dataset is selected."
      />
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {datasets.map((datasetOption) => {
          const isSelected = datasetId === datasetOption.id;

          return (
            <button
              key={datasetOption.id}
              type="button"
              onClick={() => selectDataset(datasetOption.id)}
              className={`rounded-3xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${cardOptionClass} ${
                isSelected
                  ? "border-sky-500 bg-sky-50 shadow-sm ring-1 ring-sky-100"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">{datasetOption.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{datasetOption.description}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
                    datasetOption.status === "legacy"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {datasetOption.status}
                </span>
              </div>
              <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p>Rows: {formatRowCount(datasetOption.rowCount)}</p>
                <p>Refresh: {formatRefreshHourUtc(datasetOption.refreshHourUtc)}</p>
                <p>Columns: {datasetOption.columns.length}</p>
                <p>ID: {datasetOption.id}</p>
              </div>
            </button>
          );
        })}
      </div>
      <FieldError message={error} />
    </section>
  );
}
