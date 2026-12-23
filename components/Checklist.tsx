"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { guide, guideItemCount } from "@/content/guide";
import { WhatsAppLink } from "@/components/WhatsAppLink";

const KEY = "sr-checklist";
const EMPTY: readonly string[] = [];
const known = new Set(guide.flatMap((part) => part.items.map((_, i) => `${part.id}-${i}`)));
let cache: readonly string[] | null = null;
const listeners = new Set<() => void>();

function load(): readonly string[] {
  if (cache) return cache;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(saved) ? saved.filter((v): v is string => known.has(v)) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}
function save(next: string[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: ticks still work until the page is closed.
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function checklistMessage(ticked: ReadonlySet<string>) {
  const lines = guide.map((part) => {
    const open = part.items.filter((_, i) => !ticked.has(`${part.id}-${i}`));
    const done = part.items.length - open.length;
    return `${part.title}: ${done} of ${part.items.length} done${open.length && done ? `. Still to check: ${open.join("; ")}` : ""}`;
  });
  return `Hello Monotosh, here is my home buying checklist from your website (${ticked.size} of ${guideItemCount} done).\n\n${lines.join("\n")}\n\nPlease help me with the rest.`;
}

export function Checklist() {
  const saved = useSyncExternalStore(subscribe, load, () => EMPTY);
  const ticked = new Set(saved);
  const toggle = (id: string) => save(ticked.has(id) ? saved.filter((s) => s !== id) : [...saved, id]);

  // Keep boxes that were ticked before the page finished loading.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const early = [...(root.current?.querySelectorAll<HTMLInputElement>("input:checked") ?? [])].map((el) => el.name);
    const before = load();
    const added = early.filter((id) => known.has(id) && !before.includes(id));
    if (added.length) save([...before, ...added]);
  }, []);

  return (
    <div ref={root} className="grid gap-x-16 lg:grid-cols-[1fr_300px]">
      <div>
        {guide.map((part) => (
          <section key={part.id} id={part.id} aria-labelledby={`${part.id}-title`} className="border-t border-line py-9 md:grid md:grid-cols-[2fr_3fr] md:gap-10">
            <div>
              <h2 id={`${part.id}-title`} className="h3">
                {part.title}
              </h2>
              <p className="mt-2 text-soft">{part.intro}</p>
              {part.note && <p className="mt-3 font-medium">{part.note}</p>}
            </div>
            <ul className="mt-4 md:mt-0">
              {part.items.map((item, i) => {
                const id = `${part.id}-${i}`;
                return (
                  <li key={id}>
                    <label className="flex min-h-12 items-start gap-3.5 py-2.5">
                      <input type="checkbox" name={id} className="check" checked={ticked.has(id)} onChange={() => toggle(id)} />
                      <span className="leading-snug">{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <aside aria-label="Your progress" className="border-t border-line pt-9 lg:pt-9">
        <div className="lg:sticky lg:top-28">
          <p className="num text-3xl leading-tight font-semibold [font-stretch:84%]" role="status">
            {ticked.size} of {guideItemCount} checked
          </p>
          <progress className="progress mt-3" max={guideItemCount} value={ticked.size} aria-label="Checklist progress" />
          <p className="mt-4 text-base text-soft">Your ticks are saved in this browser only.</p>
          <WhatsAppLink message={checklistMessage(ticked)} place="checklist" className="btn btn-solid mt-5 w-full">
            Send my checklist on WhatsApp
          </WhatsAppLink>
          {ticked.size > 0 && (
            <button type="button" className="link link-row mt-2" onClick={() => save([])}>
              Clear all ticks
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
