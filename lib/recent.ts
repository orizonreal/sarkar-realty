import { browserStore } from "@/lib/browserStore";

const slugs = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{3,60}$/.test(s)))].slice(0, 4) : []);

/** Project pages this visitor opened, newest first. Kept in their browser only. */
export const recent = browserStore<string[]>("sr-recent", "local", [], slugs);
export const rememberVisit = (slug: string) => recent.write([slug, ...recent.read().filter((s) => s !== slug)].slice(0, 4));
