import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";

const STATUSES = ["pending", "passed", "shortlisted"] as const;
const APPLICATION_STATUSES = ["not_applied", "applied", "interview", "offer", "rejected"] as const;

function parseId(idParam: string): number | null {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params;
  const id = parseId(idParam);
  if (id === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const update: { status?: string; notes?: string; applicationStatus?: string | null } = {};

  if (body?.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json({ error: `status must be one of: ${STATUSES.join(", ")}` }, { status: 400 });
    }
    update.status = body.status;
  }
  if (body?.notes !== undefined) {
    if (typeof body.notes !== "string") {
      return NextResponse.json({ error: "notes must be a string" }, { status: 400 });
    }
    update.notes = body.notes;
  }
  if (body?.applicationStatus !== undefined) {
    if (body.applicationStatus !== null && !APPLICATION_STATUSES.includes(body.applicationStatus)) {
      return NextResponse.json(
        { error: `applicationStatus must be one of: ${APPLICATION_STATUSES.join(", ")} or null` },
        { status: 400 }
      );
    }
    update.applicationStatus = body.applicationStatus;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Provide status, notes, and/or applicationStatus" }, { status: 400 });
  }

  const db = getDb();
  const [updated] = await db.update(jobs).set(update).where(eq(jobs.id, id)).returning();
  if (!updated) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
