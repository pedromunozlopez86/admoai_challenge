export const sectionCardClass =
  "rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60";

export const textInputClass =
  "mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-200";

export const selectInputClass =
  "mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition duration-200 hover:border-slate-400 focus:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-200";

export const pillButtonClass =
  "rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition duration-200 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200";

export const primaryButtonClass =
  "rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition duration-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300";

export const cardOptionClass =
  "rounded-2xl border bg-white transition duration-200 hover:border-slate-300 hover:bg-slate-50 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-200";

export const checkboxClass =
  "mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 transition focus-visible:ring-2 focus-visible:ring-sky-200 focus-visible:ring-offset-0";

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export function FieldError({ message }: { message: string | undefined }) {
  if (!message) {
    return null;
  }

  return <p className="mt-3 text-sm font-medium text-rose-700">{message}</p>;
}

export function ScheduleButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${
        active
          ? "border-sky-500 bg-sky-50 text-sky-900 shadow-sm"
          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>
  );
}
