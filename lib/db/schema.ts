import { pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const jobs = pgTable(
  "jobs",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(), // "ubc" | "langara" | "bcit" | "adzuna" | ...
    externalId: text("external_id").notNull(), // the source's own job id/slug, for dedup
    title: text("title").notNull(),
    employer: text("employer").notNull(),
    location: text("location"),
    url: text("url").notNull(),
    description: text("description"),
    postedDate: text("posted_date"), // as reported by the source, free-form/ISO where known
    closingDate: text("closing_date"),
    firstSeenAt: timestamp("first_seen_at").notNull().defaultNow(),
    status: text("status").notNull().default("pending"), // "pending" | "passed" | "shortlisted"
    notes: text("notes"),
    applicationStatus: text("application_status"), // "not_applied" | "applied" | "interview" | "offer" | "rejected"
  },
  (table) => [uniqueIndex("jobs_source_external_id_idx").on(table.source, table.externalId)]
);

export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;

export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  company: text("company"),
  role: text("role"),
  notes: text("notes"),
  followUpDate: text("follow_up_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;
