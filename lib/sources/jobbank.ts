import * as cheerio from "cheerio";
import type { RawJob } from "./types";
import { matchesKeywords, isInLowerMainland } from "./types";

const SEARCH_TERMS = [
  "instructional designer",
  "learning designer",
  "educational technology",
  "training coordinator",
  "learning and development",
];

/**
 * Job Bank (jobbank.gc.ca) is the Government of Canada's national job
 * board — it aggregates postings from employers plus several other boards
 * (Talent.com, etc). Server-rendered HTML, no JS needed. Its own
 * `locationstring` query param doesn't reliably filter results (confirmed:
 * a "Vancouver, BC" search returned Kingston and Toronto postings), so we
 * fetch broadly per keyword and apply our own Lower Mainland filter.
 */
export async function fetchJobBankJobs(): Promise<RawJob[]> {
  const byId = new Map<string, RawJob>();

  for (const searchstring of SEARCH_TERMS) {
    const url = new URL("https://www.jobbank.gc.ca/jobsearch/jobsearch");
    url.searchParams.set("searchstring", searchstring);
    url.searchParams.set("locationstring", "Vancouver, BC");

    let res: Response;
    try {
      res = await fetch(url.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; JobRadarBot/1.0; personal job search tool)",
        },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      continue;
    }
    if (!res.ok) continue;

    const html = await res.text();
    const $ = cheerio.load(html);

    $("article").each((_, el) => {
      const article = $(el);
      const href = article.find("a.resultJobItem").attr("href") ?? "";
      const idMatch = href.match(/jobposting\/(\d+)/);
      if (!idMatch) return;
      const id = idMatch[1];
      if (byId.has(id)) return;

      const title = article.find(".noctitle").first().text().trim();
      const employer = article.find(".business").first().text().trim();
      const location = article
        .find(".location")
        .first()
        .text()
        .replace(/Location/i, "")
        .replace(/\s+/g, " ")
        .trim();
      const date = article.find(".date").first().text().trim() || null;

      if (!title) return;
      if (!matchesKeywords(title)) return;
      if (!isInLowerMainland(location)) return;

      byId.set(id, {
        source: "jobbank",
        externalId: id,
        title,
        employer: employer || "Unknown employer",
        location: location || null,
        url: `https://www.jobbank.gc.ca/jobsearch/jobposting/${id}`,
        description: null,
        postedDate: date,
        closingDate: null,
      });
    });
  }

  return [...byId.values()];
}
