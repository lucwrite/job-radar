"use client";

import type { JobItem } from "@/lib/types";

const SOURCE_LABELS: Record<string, string> = {
  ubc: "UBC",
  langara: "Langara College",
  bcit: "BCIT",
  adzuna: "Job board",
  jobbank: "Job Bank",
};

function isNew(firstSeenAt: string): boolean {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(firstSeenAt).getTime() <= sevenDaysMs;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  // Some sources (Workday) give relative/free-form text like "Posted 3 Days Ago" — pass through as-is.
  return value;
}

export default function JobCard({
  job,
  onPass,
  onShortlist,
}: {
  job: JobItem;
  onPass: (id: number) => void;
  onShortlist: (id: number) => void;
}) {
  const posted = formatDate(job.postedDate);
  const closing = formatDate(job.closingDate);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {SOURCE_LABELS[job.source] ?? job.source}
          </span>
          {isNew(job.firstSeenAt) && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              New
            </span>
          )}
        </div>
      </div>

      <div>
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold leading-snug text-slate-900 hover:underline dark:text-slate-50"
        >
          {job.title}
        </a>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {job.employer}
          {job.location ? ` · ${job.location}` : ""}
        </div>
      </div>

      {job.description && (
        <p className="line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{job.description}</p>
      )}

      {(posted || closing) && (
        <div className="text-xs text-slate-500 dark:text-slate-500">
          {posted && <span>{posted}</span>}
          {posted && closing && <span aria-hidden> · </span>}
          {closing && <span>Closes {closing}</span>}
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => onPass(job.id)}
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
        >
          ✕ Pass
        </button>
        <button
          type="button"
          onClick={() => onShortlist(job.id)}
          className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
        >
          ✓ Shortlist
        </button>
      </div>
    </div>
  );
}
