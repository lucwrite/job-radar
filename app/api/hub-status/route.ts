import { NextResponse } from "next/server";
import { eq, count } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { jobs, contacts } from "@/lib/db/schema";

/**
 * Shared, unauthenticated status contract read by the personal Hub app
 * (~/hub). Every app in the hub exposes the same {app, url, stats,
 * updatedAt} shape at /api/hub-status so adding a new app to the hub only
 * needs one endpoint here + one config entry there.
 */
export async function GET() {
  const db = getDb();

  const [pending, shortlisted, contactCount] = await Promise.all([
    db.select({ n: count() }).from(jobs).where(eq(jobs.status, "pending")),
    db.select({ n: count() }).from(jobs).where(eq(jobs.status, "shortlisted")),
    db.select({ n: count() }).from(contacts),
  ]);

  return NextResponse.json({
    app: "Job Radar",
    url: "https://job-radar-chi-nine.vercel.app",
    stats: [
      { label: "New opportunities", value: pending[0]?.n ?? 0 },
      { label: "Shortlisted", value: shortlisted[0]?.n ?? 0 },
      { label: "Contacts", value: contactCount[0]?.n ?? 0 },
    ],
    updatedAt: new Date().toISOString(),
  });
}
