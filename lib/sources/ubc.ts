import { fetchWorkdayJobs } from "./workday";
import type { RawJob } from "./types";

const SEARCH_TERMS = [
  "instructional designer",
  "learning designer",
  "educational technology",
  "training",
  "learning and development",
];

export async function fetchUbcJobs(): Promise<RawJob[]> {
  return fetchWorkdayJobs({
    tenant: "ubc",
    wdHost: "wd10",
    site: "ubcstaffjobs",
    employerName: "University of British Columbia",
    searchTerms: SEARCH_TERMS,
  });
}
