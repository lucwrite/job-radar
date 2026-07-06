export interface JobItem {
  id: number;
  source: string;
  externalId: string;
  title: string;
  employer: string;
  location: string | null;
  url: string;
  description: string | null;
  postedDate: string | null;
  closingDate: string | null;
  firstSeenAt: string;
  status: "pending" | "passed" | "shortlisted";
  notes: string | null;
  applicationStatus: string | null;
}

export interface ContactItem {
  id: number;
  name: string;
  company: string | null;
  role: string | null;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string;
}
