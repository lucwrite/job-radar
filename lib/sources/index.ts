import type { RawJob } from "./types";
import { fetchUbcJobs } from "./ubc";
import { fetchLangaraJobs } from "./langara";
import { fetchBcitJobs } from "./bcit";
import { fetchAdzunaJobs } from "./adzuna";
import { fetchJobBankJobs } from "./jobbank";

export type { RawJob };

/**
 * Fetches every configured source in parallel. A single source failing
 * (network error, upstream API change) doesn't take down the whole refresh —
 * it just contributes zero jobs for that run.
 */
export async function fetchAllJobs(): Promise<RawJob[]> {
  const results = await Promise.allSettled([
    fetchUbcJobs(),
    fetchLangaraJobs(),
    fetchBcitJobs(),
    fetchAdzunaJobs(),
    fetchJobBankJobs(),
  ]);
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
