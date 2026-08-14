"use client";

import { useFormContext } from "react-hook-form";

import { FieldError, SectionHeading, sectionCardClass, textInputClass } from "./shared";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";

export function NameSection({ error }: { error?: string }) {
  const { register } = useFormContext<ScheduledExportDraft>();

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Basics"
        title="Name your export"
        description="Start with a clear label so the summary and recipient context make sense."
      />
      <label className="mt-5 block">
        <span className="text-sm font-medium text-slate-900">Export name</span>
        <input
          {...register("name")}
          className={textInputClass}
          placeholder="Weekly finance summary"
          aria-invalid={Boolean(error)}
        />
      </label>
      <FieldError message={error} />
    </section>
  );
}
