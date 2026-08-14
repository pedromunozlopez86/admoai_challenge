"use client";

import { useFormContext, useWatch } from "react-hook-form";

import {
  buildUtcInstant,
  getDayOfWeekLabel,
  getDefaultOnceRunAt,
  splitUtcInstant,
} from "../../lib/scheduled-export/utc";
import type { DayOfWeek, ExportFrequency, ScheduledExportDraft } from "../../lib/scheduled-export/types";
import {
  FieldError,
  ScheduleButton,
  SectionHeading,
  sectionCardClass,
  selectInputClass,
  textInputClass,
} from "./shared";

type ScheduleSectionProps = {
  error?: string;
  onInteraction: () => void;
};

export function ScheduleSection({ error, onInteraction }: ScheduleSectionProps) {
  const { control, setValue } = useFormContext<ScheduledExportDraft>();
  const schedule = useWatch({
    control,
    name: "schedule",
  }) ?? null;
  const onceSchedule = schedule?.type === "once" ? splitUtcInstant(schedule.runAt) : null;
  const recurringSchedule = schedule?.type === "recurring" ? schedule : null;

  const setScheduleFrequency = (frequency: "once" | ExportFrequency) => {
    onInteraction();

    if (frequency === "once") {
      setValue(
        "schedule",
        {
          type: "once",
          runAt: getDefaultOnceRunAt(),
        },
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );
      return;
    }

    if (frequency === "daily") {
      setValue(
        "schedule",
        {
          type: "recurring",
          frequency: "daily",
          timeUtc: "09:00",
          endDate: null,
        },
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );
      return;
    }

    if (frequency === "weekly") {
      setValue(
        "schedule",
        {
          type: "recurring",
          frequency: "weekly",
          dayOfWeek: 1,
          timeUtc: "09:00",
          endDate: null,
        },
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      );
      return;
    }

    setValue(
      "schedule",
      {
        type: "recurring",
        frequency: "monthly",
        dayOfMonth: 1,
        timeUtc: "09:00",
        endDate: null,
      },
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const updateOnceDate = (date: string) => {
    onInteraction();
    const time = onceSchedule?.time || "09:00";
    const runAt = buildUtcInstant(date, time) ?? "";

    setValue(
      "schedule",
      {
        type: "once",
        runAt,
      },
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const updateOnceTime = (time: string) => {
    onInteraction();
    const date = onceSchedule?.date || new Date().toISOString().slice(0, 10);
    const runAt = buildUtcInstant(date, time) ?? "";

    setValue(
      "schedule",
      {
        type: "once",
        runAt,
      },
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  return (
    <section className={sectionCardClass}>
      <SectionHeading
        eyebrow="Schedule"
        title="Set the UTC delivery schedule"
        description="Every schedule value is stored and displayed in UTC to avoid local-time drift."
      />
      <div className="mt-5 flex flex-wrap gap-3">
        <ScheduleButton
          active={schedule?.type === "once"}
          label="Once"
          onClick={() => setScheduleFrequency("once")}
        />
        <ScheduleButton
          active={schedule?.type === "recurring" && schedule.frequency === "daily"}
          label="Daily"
          onClick={() => setScheduleFrequency("daily")}
        />
        <ScheduleButton
          active={schedule?.type === "recurring" && schedule.frequency === "weekly"}
          label="Weekly"
          onClick={() => setScheduleFrequency("weekly")}
        />
        <ScheduleButton
          active={schedule?.type === "recurring" && schedule.frequency === "monthly"}
          label="Monthly"
          onClick={() => setScheduleFrequency("monthly")}
        />
      </div>

      {schedule?.type === "once" ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium text-slate-900">Run date (UTC)</span>
            <input
              type="date"
              value={onceSchedule?.date ?? ""}
              onChange={(event) => updateOnceDate(event.target.value)}
              className={textInputClass}
            />
          </label>

          <label className="text-sm">
            <span className="font-medium text-slate-900">Run time (UTC)</span>
            <input
              type="time"
              value={onceSchedule?.time ?? ""}
              onChange={(event) => updateOnceTime(event.target.value)}
              className={textInputClass}
            />
          </label>
        </div>
      ) : recurringSchedule ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              <span className="font-medium text-slate-900">Time (UTC)</span>
              <input
                type="time"
                value={recurringSchedule.timeUtc}
                onChange={(event) => {
                  onInteraction();
                  setValue(
                    "schedule",
                    {
                      ...recurringSchedule,
                      timeUtc: event.target.value,
                    },
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                }}
                className={textInputClass}
              />
            </label>

            <label className="text-sm">
              <span className="font-medium text-slate-900">End date (UTC, optional)</span>
              <input
                type="date"
                value={recurringSchedule.endDate ?? ""}
                onChange={(event) => {
                  onInteraction();
                  setValue(
                    "schedule",
                    {
                      ...recurringSchedule,
                      endDate: event.target.value || null,
                    },
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                }}
                className={textInputClass}
              />
            </label>
          </div>

          {recurringSchedule.frequency === "weekly" ? (
            <label className="block text-sm">
              <span className="font-medium text-slate-900">Weekday (UTC)</span>
              <select
                value={recurringSchedule.dayOfWeek}
                onChange={(event) => {
                  onInteraction();
                  setValue(
                    "schedule",
                    {
                      ...recurringSchedule,
                      dayOfWeek: parseDayOfWeek(event.target.value),
                    },
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                }}
                className={selectInputClass}
              >
                {Array.from({ length: 7 }, (_, index) => (
                  <option key={index} value={index}>
                    {getDayOfWeekLabel(index)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {recurringSchedule.frequency === "monthly" ? (
            <label className="block text-sm">
              <span className="font-medium text-slate-900">Day of month (UTC)</span>
              <input
                type="number"
                min={1}
                max={31}
                value={recurringSchedule.dayOfMonth}
                onChange={(event) => {
                  onInteraction();
                  setValue(
                    "schedule",
                    {
                      ...recurringSchedule,
                      dayOfMonth: Number(event.target.value),
                    },
                    {
                      shouldDirty: true,
                      shouldValidate: true,
                    },
                  );
                }}
                className={textInputClass}
              />
            </label>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600">
          Choose a schedule mode to reveal the UTC controls.
        </div>
      )}
      <FieldError message={error} />
    </section>
  );
}

function parseDayOfWeek(value: string): DayOfWeek {
  const numericValue = Number(value);

  if (
    numericValue === 0 ||
    numericValue === 1 ||
    numericValue === 2 ||
    numericValue === 3 ||
    numericValue === 4 ||
    numericValue === 5 ||
    numericValue === 6
  ) {
    return numericValue;
  }

  return 0;
}
