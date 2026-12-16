import { NextRequest, NextResponse } from "next/server";
import { isAuthed } from "./lib/gate";

export async function proxy(req: NextRequest) {
  const auth = req.cookies.get("jobradar_auth");
  const { pathname } = req.nextUrl;

  const isPublic = pathname === "/login" || pathname === "/api/auth" || pathname === "/api/hub-status";
  const isCron = pathname === "/api/refresh" && !!process.env.CRON_SECRET && req.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}`;
  if (isPublic || isCron) {
    return NextResponse.next();
  }

  if (!(await isAuthed(auth?.value))) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
