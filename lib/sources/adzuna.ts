import type { RawJob } from "./types";
import { isInLowerMainland } from "./types";

const SEARCH_TERMS = [
  "instructional designer",
  "learning designer",
  "educational technology",
  "training coordinator",
  "learning and development",
];

interface AdzunaJob {
  id?: string | number;
  title?: string;
  company?: { display_name?: string };
  location?: { display_name?: string; area?: string[] };
  redirect_url: string;
  description?: string;
  created?: string;
}

/**
 * Adzuna's job-search API needs a free app_id/app_key from
 * developer.adzuna.com. Until those are set, this source is skipped
 * gracefully rather than failing the whole refresh.
 */
export async function fetchAdzunaJobs(): Promise<RawJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return [];

  const byId = new Map<string, RawJob>();

  for (const what of SEARCH_TERMS) {
    const url = new URL("https://api.adzuna.com/v1/api/jobs/ca/search/1");
    url.searchParams.set("app_id", appId);
    url.searchParams.set("app_key", appKey);
    url.searchParams.set("what", what);
    url.searchParams.set("where", "Vancouver, BC");
    url.searchParams.set("results_per_page", "20");
    url.searchParams.set("content-type", "application/json");

    let res: Response;
    try {
      res = await fetch(url.toString(), { signal: AbortSignal.timeout(15_000) });
    } catch {
      continue;
    }
    if (!res.ok) continue;
    const data = await res.json().catch(() => null);
    const results: AdzunaJob[] | undefined = data?.results;
    if (!Array.isArray(results)) continue;

    for (const job of results) {
      const id = String(job.id ?? job.redirect_url);
      if (byId.has(id)) continue;

      const location = job.location?.display_name ?? "";
      if (!isInLowerMainland(location, job.location?.area)) continue;

      byId.set(id, {
        source: "adzuna",
        externalId: id,
        title: job.title ?? "Untitled",
        employer: job.company?.display_name ?? "Unknown employer",
        location: location || null,
        url: job.redirect_url,
        description: job.description ?? null,
        postedDate: job.created ?? null,
        closingDate: null,
      });
    }
  }

  return [...byId.values()];
}
