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
 * Search queries sent to sources that need an explicit search term (Workday,
 * Job Bank, Adzuna) — one request per term, merged and deduped by the
 * caller. Deliberately broader than just "instructional designer" so
 * corporate-training/L&D roles surface too, not just EdTech-industry
 * titles. Shared across sources so a broadening only needs to happen once.
 */
export const SEARCH_TERMS = [
  "instructional designer",
  "learning designer",
  "educational technology",
  "corporate trainer",
  "learning and development",
  "training coordinator",
  "curriculum developer",
  "onboarding specialist",
];

/**
 * Phrases we consider relevant to educational technology / learning design /
 * training roles — including the corporate-training-adjacent roles a K-12
 * educator could realistically move into (not just EdTech-industry titles).
 * A job matches if any phrase appears in its title or description
 * (case-insensitive). Kept in one place so every source filters
 * consistently.
 */
export const KEYWORDS = [
  // instructional/learning design
  "instructional design",
  "instructional designer",
  "learning design",
  "learning designer",
  "learning experience design",
  "curriculum design",
  "curriculum developer",
  "curriculum specialist",
  "curriculum coordinator",
  "instructional technology",
  "learning technologist",
  "educational technologist",

  // edtech
  "educational technology",
  "education technology",
  "edtech",
  "ed tech",
  "e-learning",
  "elearning",
  "learning management system",

  // corporate training / L&D — the K-12-to-corporate transition roles
  "corporate trainer",
  "corporate training",
  "training coordinator",
  "training specialist",
  "training manager",
  "training and development",
  "training facilitator",
  "learning and development",
  "learning facilitator",
  "learning consultant",
  "learning operations",
  "talent development",
  "employee development",
  "employee training",
  "professional development coordinator",
  "professional development specialist",
  "faculty development",
  "onboarding specialist",
  "onboarding coordinator",
  "people development",
  "technical trainer",
  "sales trainer",
  "customer education",
  "customer training",
];

export function matchesKeywords(...texts: (string | null | undefined)[]): boolean {
  // Job titles very commonly write "&" instead of "and" (e.g. "Learning &
  // Development Manager") — normalize so our "learning and development"
  // style phrases still match.
  const haystack = texts
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\s+/g, " ");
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
