import { NextResponse } from "next/server";
import { getShortlistedJobs, buildShortlistExcel } from "@/lib/exportJobs";

export async function GET() {
  const shortlisted = await getShortlistedJobs();
  const buffer = await buildShortlistExcel(shortlisted);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="job-radar-shortlist.xlsx"`,
    },
  });
}
