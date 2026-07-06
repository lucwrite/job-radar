import * as cheerio from "cheerio";
import type { RawJob } from "./types";
import { matchesKeywords } from "./types";

/**
 * BCIT's careers site (PeopleAdmin/HRSuite) exposes a full Atom feed with no
 * auth or JS rendering needed. Its keyword query param doesn't actually
 * filter server-side, so we fetch the whole feed (~40 postings) and filter
 * by keyword ourselves.
 */
export async function fetchBcitJobs(): Promise<RawJob[]> {
  let res: Response;
  try {
    res = await fetch("https://careers.bcit.ca/postings/search.atom", {
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return [];
  }
  if (!res.ok) return [];

  const xml = await res.text();
  const $ = cheerio.load(xml, { xmlMode: true });

  const jobs: RawJob[] = [];
  $("entry").each((_, el) => {
    const entry = $(el);
    const title = entry.find("title").first().text().trim();
    const link = entry.find("link").attr("href") || entry.find("id").first().text().trim();
    const content = entry.find("content").first().text().trim() || null;
    const updated = entry.find("updated").first().text().trim() || entry.find("published").first().text().trim() || null;
    if (!title || !link) return;
    if (!matchesKeywords(title, content)) return;

    jobs.push({
      source: "bcit",
      externalId: link,
      title,
      employer: "British Columbia Institute of Technology",
      location: "Burnaby, BC",
      url: link,
      description: content ? content.slice(0, 500) : null,
      postedDate: updated,
      closingDate: null,
    });
  });

  return jobs;
}
