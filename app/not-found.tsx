import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">
        Atlas Scheduled Export
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
        Export configuration not found
      </h1>
      <p className="mt-4 text-base text-slate-600">
        Only the seeded edit record is available in this take-home environment.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/create"
          className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Create a new export
        </Link>
        <Link
          href="/edit/export-existing-001"
          className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          Open the seeded edit flow
        </Link>
      </div>
    </main>
  );
}
