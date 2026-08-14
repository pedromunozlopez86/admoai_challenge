import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

import { describeSchedule, formatRowCount, formatRefreshHourUtc } from "../lib/scheduled-export/utc";
import type { Dataset, ScheduledExportDraft } from "../lib/scheduled-export/types";
import type { DraftFieldErrors } from "../lib/scheduled-export/validation";
import type { DraftWarning } from "../lib/scheduled-export/warnings";

type ReadinessSummaryProps = {
  draft: ScheduledExportDraft;
  dataset: Dataset | undefined;
  blockingErrors: DraftFieldErrors;
  warnings: DraftWarning[];
};

const toneClasses = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-900 shadow-emerald-100/60",
  yellow: "border-amber-200 bg-amber-50 text-amber-900 shadow-amber-100/60",
  red: "border-rose-200 bg-rose-50 text-rose-900 shadow-rose-100/60",
};

export function ReadinessSummary({
  draft,
  dataset,
  blockingErrors,
  warnings,
}: ReadinessSummaryProps) {
  const blockingItems = Object.entries(blockingErrors);
  const tone = blockingItems.length > 0 ? "red" : warnings.length > 0 ? "yellow" : "green";
  const statusConfig =
    tone === "green"
      ? {
          icon: CheckCircle2,
          label: "Ready to save",
          description: "All blocking checks pass. You can save this export as configured.",
        }
      : tone === "yellow"
        ? {
            icon: AlertTriangle,
            label: "Ready with warnings",
            description:
              "Saving is allowed, but you should review the warning states before continuing.",
          }
        : {
            icon: XCircle,
            label: "Needs attention",
            description:
              "Blocking issues still need to be resolved before this export can be saved.",
          };
  const StatusIcon = statusConfig.icon;

  return (
    <aside className="space-y-4 lg:sticky lg:top-8">
      <section className={`rounded-3xl border p-5 shadow-sm ${toneClasses[tone]}`}>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-2xl bg-white/70 p-2">
            <StatusIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em]">Readiness</p>
            <h2 className="mt-2 text-2xl font-semibold">{statusConfig.label}</h2>
            <p className="mt-2 text-sm">{statusConfig.description}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">Live preview</h3>
        <dl className="mt-4 space-y-3 text-sm text-slate-700">
          <SummaryRow label="Name" value={draft.name.trim() || "Untitled export"} />
          <SummaryRow
            label="Dataset"
            value={dataset ? `${dataset.name} • ${formatRowCount(dataset.rowCount)} rows` : "Not selected"}
          />
          <SummaryRow
            label="Refresh window"
            value={dataset ? formatRefreshHourUtc(dataset.refreshHourUtc) : "Select a dataset first"}
          />
          <SummaryRow label="Columns" value={`${draft.selectedColumnIds.length} selected`} />
          <SummaryRow label="Filters" value={`${draft.filters.length} configured`} />
          <SummaryRow label="Schedule" value={describeSchedule(draft.schedule)} />
          <SummaryRow label="Recipients" value={`${draft.recipientIds.length} selected`} />
          <SummaryRow label="Format" value={draft.format.toUpperCase()} />
        </dl>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <XCircle className="h-5 w-5 text-rose-600" />
          <h3 className="text-base font-semibold text-slate-900">Blocking issues</h3>
        </div>
        {blockingItems.length === 0 ? (
          <p className="mt-3 text-sm text-emerald-700">No blocking issues detected.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-rose-700">
            {blockingItems.map(([field, message]) => (
              <li key={field} className="rounded-2xl bg-rose-50 px-3 py-2">
                <span className="font-medium capitalize">
                  {field === "datasetId" ? "Dataset" : field.replace(/([A-Z])/g, " $1")}
                </span>
                : {message}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <h3 className="text-base font-semibold text-slate-900">Warnings</h3>
        </div>
        {warnings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No warning conditions detected.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-amber-800">
            {warnings.map((warning) => (
              <li key={warning.code} className="rounded-2xl bg-amber-50 px-3 py-2">
                <p className="font-medium">{warning.title}</p>
                <p className="mt-1">{warning.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="max-w-[16rem] text-right font-medium text-slate-900">{value}</dd>
    </div>
  );
}
