import { fetchWorkdayJobs } from "./workday";
import type { RawJob } from "./types";

const SEARCH_TERMS = [
  "instructional designer",
  "learning designer",
  "educational technology",
  "training",
  "learning and development",
];

export async function fetchLangaraJobs(): Promise<RawJob[]> {
  return fetchWorkdayJobs({
    tenant: "langara",
    wdHost: "wd10",
    site: "External_Employment_Opportunities",
    employerName: "Langara College",
    searchTerms: SEARCH_TERMS,
  });
}
