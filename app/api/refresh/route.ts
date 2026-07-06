import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { fetchAllJobs } from "@/lib/sources";

export const maxDuration = 60;

export async function POST() {
  const rawJobs = await fetchAllJobs();
  if (rawJobs.length === 0) {
    return NextResponse.json({ fetched: 0, inserted: 0 });
  }

  const db = getDb();
  // onConflictDoNothing means an already-seen posting (same source +
  // externalId) keeps its existing status/notes/firstSeenAt untouched —
  // only genuinely new postings get inserted, which is what makes
  // firstSeenAt a reliable "when did we first see this" signal.
  const inserted = await db
    .insert(jobs)
    .values(rawJobs)
    .onConflictDoNothing({ target: [jobs.source, jobs.externalId] })
    .returning({ id: jobs.id });

  return NextResponse.json({ fetched: rawJobs.length, inserted: inserted.length });
}

export async function GET() {
  // Convenience for Vercel Cron, which issues GET requests.
  return POST();
}
