import type { ExportSchedule } from "./types";

const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const FILTER_OPERATOR_LABELS = {
  equals: "Equals",
  contains: "Contains",
  greater_than: "Greater than",
  less_than: "Less than",
} as const;

export const isValidUtcTime = (value: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export const isIsoUtcInstant = (value: string) =>
  /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?Z$/.test(value) &&
  !Number.isNaN(Date.parse(value));

export const isIsoUtcDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export const buildUtcInstant = (date: string, time: string) => {
  if (!date || !time || !isIsoUtcDate(date) || !isValidUtcTime(time)) {
    return null;
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  return new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0)).toISOString();
};

export const splitUtcInstant = (value: string) => {
  if (!isIsoUtcInstant(value)) {
    return { date: "", time: "" };
  }

  const instant = new Date(value);

  return {
    date: instant.toISOString().slice(0, 10),
    time: instant.toISOString().slice(11, 16),
  };
};

export const getDefaultOnceRunAt = () => {
  const instant = new Date();
  instant.setUTCMinutes(instant.getUTCMinutes() + 60, 0, 0);

  return instant.toISOString();
};

export const getUtcMinutesFromSchedule = (schedule: ExportSchedule | null) => {
  if (!schedule) {
    return null;
  }

  if (schedule.type === "once") {
    if (!isIsoUtcInstant(schedule.runAt)) {
      return null;
    }

    const instant = new Date(schedule.runAt);

    return instant.getUTCHours() * 60 + instant.getUTCMinutes();
  }

  if (!isValidUtcTime(schedule.timeUtc)) {
    return null;
  }

  const [hour, minute] = schedule.timeUtc.split(":").map(Number);

  return hour * 60 + minute;
};

export const formatRefreshHourUtc = (refreshHourUtc?: number) => {
  if (refreshHourUtc === undefined) {
    return "No daily refresh window";
  }

  return `${String(refreshHourUtc).padStart(2, "0")}:00 UTC`;
};

export const formatRowCount = (rowCount: number) =>
  new Intl.NumberFormat("en-US").format(rowCount);

export const getDayOfWeekLabel = (dayOfWeek: number) => DAY_LABELS[dayOfWeek] ?? "Unknown";

export const describeSchedule = (schedule: ExportSchedule | null) => {
  if (!schedule) {
    return "No schedule configured";
  }

  if (schedule.type === "once") {
    const { date, time } = splitUtcInstant(schedule.runAt);

    return date && time ? `Once on ${date} at ${time} UTC` : "One-time schedule is incomplete";
  }

  const endDateLabel = schedule.endDate ? ` until ${schedule.endDate}` : "";

  if (schedule.frequency === "daily") {
    return `Daily at ${schedule.timeUtc} UTC${endDateLabel}`;
  }

  if (schedule.frequency === "weekly") {
    return `${getDayOfWeekLabel(schedule.dayOfWeek)} at ${schedule.timeUtc} UTC${endDateLabel}`;
  }

  return `Day ${schedule.dayOfMonth} of each month at ${schedule.timeUtc} UTC${endDateLabel}`;
};
