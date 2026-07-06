import { NextRequest, NextResponse } from "next/server";

const PASSWORD = "adhdcode";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (body?.password !== PASSWORD) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("jobradar_auth", "1", {
    path: "/",
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
