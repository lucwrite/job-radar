import { fetchWorkdayJobs } from "./workday";
import { SEARCH_TERMS } from "./types";
import type { RawJob } from "./types";

export async function fetchLangaraJobs(): Promise<RawJob[]> {
  return fetchWorkdayJobs({
    tenant: "langara",
    wdHost: "wd10",
    site: "External_Employment_Opportunities",
    employerName: "Langara College",
    searchTerms: SEARCH_TERMS,
  });
}
