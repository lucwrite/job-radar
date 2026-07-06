import Link from "next/link";

export default function NavBar({ active }: { active: "jobs" | "contacts" }) {
  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Job Radar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            EdTech &amp; learning design roles · Metro Vancouver
          </p>
        </div>
        <nav className="flex gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
          <Link
            href="/"
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              active === "jobs"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Opportunities
          </Link>
          <Link
            href="/contacts"
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              active === "contacts"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Contacts
          </Link>
        </nav>
      </div>
    </header>
  );
}
