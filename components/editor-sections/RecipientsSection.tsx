"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { recipients } from "../../lib/scheduled-export/seed";
import type { ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  FieldError,
  SectionHeading,
  checkboxClass,
  sectionCardClass,
} from "./shared";

type RecipientsSectionProps = {
  error?: string;
  onInteraction: () => void;
};

export function RecipientsSection({
  error,
  onInteraction,
}: RecipientsSectionProps) {
  const { control, setValue } = useFormContext<ScheduledExportDraft>();
  const recipientIds = useWatch({
    control,
    name: "recipientIds",
  }) ?? [];

  const toggleRecipient = (recipientId: string, checked: boolean) => {
    onInteraction();
    const nextRecipientIds = checked
      ? [...recipientIds, recipientId]
      : recipientIds.filter((selectedRecipientId) => selectedRecipientId !== recipientId);

    setValue("recipientIds", nextRecipientIds, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Recipients"
        title="Choose who receives the export"
        description="Inactive recipients remain visible so edit-mode blockers are easy to understand and fix."
      />
      <div className="mt-5 grid gap-3">
        {recipients.map((recipient) => {
          const checked = recipientIds.includes(recipient.id);

          return (
            <label
              key={recipient.id}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition duration-200 ${
                checked
                  ? "border-sky-400 bg-sky-50 shadow-sm ring-1 ring-sky-100"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => toggleRecipient(recipient.id, event.target.checked)}
                className={checkboxClass}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-slate-900">{recipient.name}</p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
                      recipient.status === "active"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-rose-100 text-rose-900"
                    }`}
                  >
                    {recipient.status}
                  </span>
                </div>
                <p className="mt-1 break-all text-sm text-slate-600">{recipient.email}</p>
              </div>
            </label>
          );
        })}
      </div>
      <FieldError message={error} />
    </section>
  );
}
