"use client";

import { useEffect, useState } from "react";
import type { JobItem } from "@/lib/types";
import JobCard from "@/components/JobCard";
import ShortlistCard from "@/components/ShortlistCard";

export default function JobRadarApp() {
  const [jobs, setJobs] = useState<JobItem[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<{ fetched: number; inserted: number } | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data);
    } catch {
      setError("Couldn't load jobs. Try refreshing the page.");
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      if (!res.ok) throw new Error("Refresh failed");
      const data = await res.json();
      setLastRefresh(data);
      await load();
    } catch {
      setError("Couldn't check for new postings — try again in a moment.");
    } finally {
      setRefreshing(false);
    }
  }

  async function patchJob(id: number, body: Record<string, unknown>) {
    const res = await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Update failed");
    return res.json();
  }

  async function handlePass(id: number) {
    setJobs((prev) => (prev ? prev.map((j) => (j.id === id ? { ...j, status: "passed" } : j)) : prev));
    try {
      await patchJob(id, { status: "passed" });
    } catch {
      setError("Couldn't save that — refresh and try again.");
      await load();
    }
  }

  async function handleShortlist(id: number) {
    setJobs((prev) =>
      prev
        ? prev.map((j) => (j.id === id ? { ...j, status: "shortlisted", applicationStatus: "not_applied" } : j))
        : prev
    );
    try {
      await patchJob(id, { status: "shortlisted", applicationStatus: "not_applied" });
    } catch {
      setError("Couldn't save that — refresh and try again.");
      await load();
    }
  }

  async function handleRemoveFromShortlist(id: number) {
    setJobs((prev) => (prev ? prev.map((j) => (j.id === id ? { ...j, status: "passed" } : j)) : prev));
    try {
      await patchJob(id, { status: "passed" });
    } catch {
      setError("Couldn't save that — refresh and try again.");
      await load();
    }
  }

  async function handleNotesChange(id: number, notes: string) {
    setJobs((prev) => (prev ? prev.map((j) => (j.id === id ? { ...j, notes } : j)) : prev));
    try {
      await patchJob(id, { notes });
    } catch {
      setError("Couldn't save your notes — refresh and try again.");
    }
  }

  async function handleApplicationStatusChange(id: number, applicationStatus: string) {
    setJobs((prev) => (prev ? prev.map((j) => (j.id === id ? { ...j, applicationStatus } : j)) : prev));
    try {
      await patchJob(id, { applicationStatus });
    } catch {
      setError("Couldn't save that — refresh and try again.");
    }
  }

  const pending = jobs?.filter((j) => j.status === "pending") ?? [];
  const shortlisted = jobs?.filter((j) => j.status === "shortlisted") ?? [];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {refreshing ? "Checking…" : "↻ Check for new postings"}
          </button>
          {lastRefresh && !refreshing && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {lastRefresh.inserted > 0
                ? `Found ${lastRefresh.inserted} new posting${lastRefresh.inserted === 1 ? "" : "s"}`
                : "No new postings this time"}
            </span>
          )}
        </div>
        {shortlisted.length > 0 && (
          <a
            href="/api/export"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            ⬇ Export shortlist (.xlsx)
          </a>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          New Opportunities {jobs && <span className="font-normal text-slate-400">({pending.length})</span>}
        </h2>
        {jobs === null ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            ))}
          </div>
        ) : pending.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 py-16 text-center text-slate-400 dark:border-slate-800">
            <p className="text-base font-medium">No open opportunities right now</p>
            <p className="text-sm">Hit &ldquo;Check for new postings&rdquo; to pull the latest listings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map((job) => (
              <JobCard key={job.id} job={job} onPass={handlePass} onShortlist={handleShortlist} />
            ))}
          </div>
        )}
      </section>

      {shortlisted.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Shortlisted <span className="font-normal text-slate-400">({shortlisted.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {shortlisted.map((job) => (
              <ShortlistCard
                key={job.id}
                job={job}
                onNotesChange={handleNotesChange}
                onApplicationStatusChange={handleApplicationStatusChange}
                onRemove={handleRemoveFromShortlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
