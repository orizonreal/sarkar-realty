import { browserStore } from "@/lib/browserStore";

const slugs = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{3,60}$/.test(s)))].slice(0, 20) : []);

/** Homes this visitor has saved, oldest first. Kept in their browser only. */
export const shortlist = browserStore<string[]>("sr-saved", "local", [], slugs);

export function toggleSaved(slug: string) {
  const now = shortlist.read();
  const next = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
  shortlist.write(next);
  return next.includes(slug);
}
