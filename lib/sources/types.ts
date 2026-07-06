export interface RawJob {
  source: string;
  externalId: string;
  title: string;
  employer: string;
  location: string | null;
  url: string;
  description: string | null;
  postedDate: string | null;
  closingDate: string | null;
}

/**
 * Phrases we consider relevant to educational technology / learning design /
 * training roles. A job matches if any phrase appears in its title or
 * description (case-insensitive). Kept in one place so every source filters
 * consistently.
 */
export const KEYWORDS = [
  "instructional design",
  "instructional designer",
  "learning design",
  "learning designer",
  "learning experience design",
  "educational technology",
  "education technology",
  "edtech",
  "ed tech",
  "e-learning",
  "elearning",
  "learning technologist",
  "educational technologist",
  "training coordinator",
  "training specialist",
  "training and development",
  "learning and development",
  "curriculum design",
  "curriculum developer",
  "faculty development",
  "instructional technology",
  "learning management system",
];

export function matchesKeywords(...texts: (string | null | undefined)[]): boolean {
  const haystack = texts.filter(Boolean).join(" ").toLowerCase();
  return KEYWORDS.some((k) => haystack.includes(k));
}

/**
 * Places outside the Lower Mainland that a Lower-Mainland-based institution
 * might still post to (e.g. UBC's Okanagan campus in Kelowna). Used as an
 * exclude-only check for sources that are Lower Mainland by default — we
 * don't require an explicit positive location match there, just reject a
 * known non-Lower-Mainland signal when one is present.
 */
const KNOWN_OUTSIDE_LOWER_MAINLAND = ["okanagan", "kelowna", "victoria", "nanaimo", "prince george", "kamloops"];

export function isOutsideLowerMainland(location: string | null | undefined): boolean {
  if (!location) return false;
  const text = location.toLowerCase();
  return KNOWN_OUTSIDE_LOWER_MAINLAND.some((place) => text.includes(place));
}

/**
 * Positive-match Lower Mainland place names, for sources (like Adzuna) that
 * cast a nationwide net and need an explicit match rather than just an
 * exclude check.
 */
export const LOWER_MAINLAND_PLACES = [
  "vancouver",
  "burnaby",
  "richmond",
  "surrey",
  "coquitlam",
  "new westminster",
  "north vancouver",
  "west vancouver",
  "delta",
  "langley",
  "maple ridge",
  "port coquitlam",
  "port moody",
  "white rock",
  "pitt meadows",
  "mission",
];

export function isInLowerMainland(location: string | null | undefined, area?: string[]): boolean {
  const text = `${location ?? ""} ${(area ?? []).join(" ")}`.toLowerCase();
  return LOWER_MAINLAND_PLACES.some((place) => text.includes(place));
}
