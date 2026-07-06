import ExcelJS from "exceljs";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import type { Job } from "@/lib/db/schema";

const APPLICATION_STATUS_LABELS: Record<string, string> = {
  not_applied: "Not Applied",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

export async function getShortlistedJobs(): Promise<Job[]> {
  const db = getDb();
  return db.select().from(jobs).where(eq(jobs.status, "shortlisted"));
}

function formatDate(value: string | Date | null): string {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
}

export async function buildShortlistExcel(shortlisted: Job[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Job Radar";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Shortlist");
  sheet.columns = [
    { header: "Title", key: "title", width: 42 },
    { header: "Employer", key: "employer", width: 28 },
    { header: "Location", key: "location", width: 18 },
    { header: "URL", key: "url", width: 45 },
    { header: "Date Found", key: "firstSeenAt", width: 14 },
    { header: "Closing Date", key: "closingDate", width: 14 },
    { header: "Application Status", key: "applicationStatus", width: 18 },
    { header: "Notes", key: "notes", width: 50 },
    { header: "Source", key: "source", width: 12 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const job of shortlisted) {
    sheet.addRow({
      title: job.title,
      employer: job.employer,
      location: job.location ?? "",
      url: job.url,
      firstSeenAt: formatDate(job.firstSeenAt),
      closingDate: job.closingDate ?? "",
      applicationStatus: job.applicationStatus ? APPLICATION_STATUS_LABELS[job.applicationStatus] ?? job.applicationStatus : "Not Applied",
      notes: job.notes ?? "",
      source: job.source,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
