"use client";

import { useEffect, useState } from "react";
import type { ContactItem } from "@/lib/types";

const emptyForm = { name: "", company: "", role: "", notes: "", followUpDate: "" };

export default function ContactsApp() {
  const [contacts, setContacts] = useState<ContactItem[] | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await fetch("/api/contacts");
      setContacts(await res.json());
    } catch {
      setError("Couldn't load contacts. Try refreshing the page.");
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Save failed");
      const created = await res.json();
      setContacts((prev) => [created, ...(prev ?? [])]);
      setForm(emptyForm);
    } catch {
      setError("Couldn't save that contact — try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const previous = contacts;
    setContacts((prev) => (prev ? prev.filter((c) => c.id !== id) : prev));
    try {
      const res = await fetch(`/api/contacts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    } catch {
      setError("Couldn't delete that contact — restoring it.");
      setContacts(previous ?? null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Informational interview contacts</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          People you&rsquo;ve talked to or want to reach out to — separate from job postings.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            placeholder="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            placeholder="Their role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="date"
            placeholder="Follow-up date"
            value={form.followUpDate}
            onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
        <textarea
          placeholder="Notes — how you met, what you talked about, next steps…"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={2}
          className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={saving}
          className="self-start rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {saving ? "Saving…" : "Add contact"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      )}

      {contacts === null ? (
        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
          ))}
        </div>
      ) : contacts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-200 py-16 text-center text-slate-400 dark:border-slate-800">
          <p className="text-base font-medium">No contacts yet</p>
          <p className="text-sm">Add the people you meet for informational interviews or networking.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-50">{c.name}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  {[c.role, c.company].filter(Boolean).join(" · ")}
                </div>
                {c.followUpDate && (
                  <div className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Follow up: {c.followUpDate}
                  </div>
                )}
                {c.notes && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{c.notes}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                className="shrink-0 text-xs font-medium text-slate-400 hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
