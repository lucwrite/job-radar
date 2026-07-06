"use client";

import { useState } from "react";
import type { JobItem } from "@/lib/types";

const APPLICATION_STATUSES = [
  { value: "not_applied", label: "Not Applied" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
] as const;

export default function ShortlistCard({
  job,
  onNotesChange,
  onApplicationStatusChange,
  onRemove,
}: {
  job: JobItem;
  onNotesChange: (id: number, notes: string) => void;
  onApplicationStatusChange: (id: number, status: string) => void;
  onRemove: (id: number) => void;
}) {
  const [notesDraft, setNotesDraft] = useState(job.notes ?? "");

  function commitNotes() {
    if (notesDraft !== (job.notes ?? "")) onNotesChange(job.id, notesDraft);
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-2">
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
        <button
          type="button"
          onClick={() => onRemove(job.id)}
          className="text-xs font-medium text-slate-400 hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400"
        >
          Remove
        </button>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400" htmlFor={`status-${job.id}`}>
          Status
        </label>
        <select
          id={`status-${job.id}`}
          value={job.applicationStatus ?? "not_applied"}
          onChange={(e) => onApplicationStatusChange(job.id, e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <textarea
        value={notesDraft}
        onChange={(e) => setNotesDraft(e.target.value)}
        onBlur={commitNotes}
        placeholder="Notes — contacts to reach out to, application details, follow-up reminders…"
        rows={2}
        className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />
    </div>
  );
}
