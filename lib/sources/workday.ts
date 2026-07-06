import type { RawJob } from "./types";
import { matchesKeywords, isOutsideLowerMainland } from "./types";

interface WorkdayConfig {
  tenant: string;
  wdHost: string; // e.g. "wd10"
  site: string;
  employerName: string;
  searchTerms: string[];
}

interface WorkdayJobPosting {
  title: string;
  externalPath: string;
  locationsText?: string;
  postedOn?: string;
  bulletFields?: string[];
}

interface WorkdayResponse {
  jobPostings?: WorkdayJobPosting[];
}

/**
 * Workday's public job-search endpoint (used by UBC, Langara, and many other
 * institutions): POST /wday/cxs/{tenant}/{site}/jobs with a JSON body. No
 * auth, no JS rendering needed. Runs one request per search term (Workday's
 * own relevance search does the heavy lifting) and merges/dedupes results
 * by externalPath, so a transient failure on one term doesn't lose the rest.
 */
export async function fetchWorkdayJobs(config: WorkdayConfig): Promise<RawJob[]> {
  const base = `https://${config.tenant}.${config.wdHost}.myworkdayjobs.com`;
  const apiUrl = `${base}/wday/cxs/${config.tenant}/${config.site}/jobs`;
  const byExternalPath = new Map<string, RawJob>();

  for (const searchText of config.searchTerms) {
    let res: Response;
    try {
      res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appliedFacets: {}, limit: 20, offset: 0, searchText }),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      continue;
    }
    if (!res.ok) continue;
    const data = (await res.json().catch(() => null)) as WorkdayResponse | null;
    if (!data?.jobPostings) continue;

    for (const posting of data.jobPostings) {
      if (!posting.externalPath || byExternalPath.has(posting.externalPath)) continue;
      const description = posting.bulletFields?.join(" · ") ?? null;
      if (!matchesKeywords(posting.title, description)) continue;
      if (isOutsideLowerMainland(posting.locationsText)) continue;
      byExternalPath.set(posting.externalPath, {
        source: config.tenant,
        externalId: posting.externalPath,
        title: posting.title,
        employer: config.employerName,
        location: posting.locationsText ?? null,
        url: `${base}/en-US/${config.site}${posting.externalPath}`,
        description,
        postedDate: posting.postedOn ?? null,
        closingDate: null,
      });
    }
  }

  return [...byExternalPath.values()];
}
