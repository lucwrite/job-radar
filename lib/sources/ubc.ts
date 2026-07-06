import { fetchWorkdayJobs } from "./workday";
import { SEARCH_TERMS } from "./types";
import type { RawJob } from "./types";

export async function fetchUbcJobs(): Promise<RawJob[]> {
  return fetchWorkdayJobs({
    tenant: "ubc",
    wdHost: "wd10",
    site: "ubcstaffjobs",
    employerName: "University of British Columbia",
    searchTerms: SEARCH_TERMS,
  });
}
