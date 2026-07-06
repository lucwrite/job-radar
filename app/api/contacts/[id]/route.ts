import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { contacts } from "@/lib/db/schema";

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
  const update: Partial<{ name: string; company: string | null; role: string | null; notes: string | null; followUpDate: string | null }> = {};

  if (body?.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return NextResponse.json({ error: "name cannot be empty" }, { status: 400 });
    update.name = name;
  }
  if (body?.company !== undefined) update.company = typeof body.company === "string" ? body.company.trim() || null : null;
  if (body?.role !== undefined) update.role = typeof body.role === "string" ? body.role.trim() || null : null;
  if (body?.notes !== undefined) update.notes = typeof body.notes === "string" ? body.notes.trim() || null : null;
  if (body?.followUpDate !== undefined) update.followUpDate = typeof body.followUpDate === "string" ? body.followUpDate.trim() || null : null;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Provide at least one field to update" }, { status: 400 });
  }

  const db = getDb();
  const [updated] = await db.update(contacts).set(update).where(eq(contacts.id, id)).returning();
  if (!updated) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idParam } = await params;
  const id = parseId(idParam);
  if (id === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const db = getDb();
  const [deleted] = await db.delete(contacts).where(eq(contacts.id, id)).returning();
  if (!deleted) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
