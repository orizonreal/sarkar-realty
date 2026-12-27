"use client";

import { useRef } from "react";
import { bandById, BANDS } from "@/lib/budget";
import { areaOptions, homeChoices, type Needs } from "@/lib/needs";
import { remember } from "@/lib/needsStore";
import { openOverlay } from "@/lib/overlay";

const cell = "relative flex min-w-0 flex-col justify-center border-r border-line px-5 lg:px-7";
const select = "field-plain w-full truncate bg-transparent pr-6 text-lg leading-tight font-medium text-ink";

/**
 * Area, homes and budget. The home finder shows the answer at once. Without scripts it is a normal form that
 * opens the filtered project list.
 */
export function SearchBar() {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={form}
      action="/projects"
      method="get"
      aria-label="Find a home"
      className="grid h-[88px] grid-cols-[1.15fr_0.8fr_1.1fr_auto] bg-white text-ink"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const budget = bandById(String(data.get("budget")));
        remember({
          area: (String(data.get("area")) || "any") as Needs["area"],
          homes: (String(data.get("homes")) || "any") as Needs["homes"],
          budget: budget ? { from: budget.from, to: budget.to, label: budget.label } : "any",
        });
        openOverlay({ what: "find", ready: true });
      }}
    >
      {[
        { name: "area", label: "Area", any: "Any area", options: areaOptions.map((a) => ({ value: a.value, label: `${a.label} (${a.detail})` })) },
        { name: "homes", label: "Homes", any: "Any size", options: homeChoices },
        { name: "budget", label: "Budget", any: "Any budget", options: BANDS.map((b) => ({ value: b.id, label: b.label })) },
      ].map((f) => (
        <div key={f.name} className={cell}>
          <label htmlFor={`search-${f.name}`} className="text-base leading-tight text-soft">
            {f.label}
          </label>
          <select id={`search-${f.name}`} name={f.name} defaultValue="" className={select}>
            <option value="">{f.any}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <button type="submit" className="btn btn-solid h-full rounded-none px-8 text-lg whitespace-nowrap lg:px-10">
        Find my home
      </button>
    </form>
  );
}
