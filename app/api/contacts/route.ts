import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { contacts } from "@/lib/db/schema";

export async function GET() {
  const db = getDb();
  const all = await db.select().from(contacts).orderBy(desc(contacts.createdAt));
  return NextResponse.json(all);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "A name is required" }, { status: 400 });
  }

  const db = getDb();
  const [created] = await db
    .insert(contacts)
    .values({
      name,
      company: typeof body?.company === "string" ? body.company.trim() || null : null,
      role: typeof body?.role === "string" ? body.role.trim() || null : null,
      notes: typeof body?.notes === "string" ? body.notes.trim() || null : null,
      followUpDate: typeof body?.followUpDate === "string" ? body.followUpDate.trim() || null : null,
    })
    .returning();

  return NextResponse.json(created, { status: 201 });
}
