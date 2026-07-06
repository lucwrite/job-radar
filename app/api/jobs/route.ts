import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";

export async function GET() {
  const db = getDb();
  const all = await db.select().from(jobs).orderBy(desc(jobs.firstSeenAt));
  return NextResponse.json(all);
}
