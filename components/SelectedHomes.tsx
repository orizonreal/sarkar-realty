"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectCard } from "@/lib/cards";
import { HomeCard } from "@/components/HomeCard";

const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

/** The home cards, for one city or both. */
export function SelectedHomes({ homes }: { homes: ProjectCard[] }) {
  const [city, setCity] = useState("");
  const cities = [...new Set(homes.map((h) => h.city))];
  return (
    <>
      <div className="sec-head">
        <div>
          <h2 id="homes-title" className="h2">
            Selected homes
          </h2>
          <p>
            {words[homes.length] ?? homes.length} projects, chosen for different budgets.{" "}
            <Link href="/projects" className="more">
              See all with filters
            </Link>
          </p>
        </div>
        <div className="seg needs-js" role="group" aria-label="City">
          {["", ...cities].map((c) => (
            <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}>
              {c || "All"}
            </button>
          ))}
        </div>
      </div>
      <ul className="cards">
        {homes.map((h) => (
          <li key={h.slug} hidden={city !== "" && h.city !== city}>
            <HomeCard home={h} />
          </li>
        ))}
      </ul>
    </>
  );
}
