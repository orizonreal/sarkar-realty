"use client";

import { company } from "@/content/company";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { ProjectCard } from "@/lib/cards";
import { Picture } from "@/components/Picture";
import { CheckIcon, NextIcon, PrevIcon } from "@/components/icons";

export type Slide = Pick<ProjectCard, "slug" | "name" | "homes" | "priceText" | "registered"> & { photo: NonNullable<ProjectCard["photo"]> };

/** Six real projects behind the headline. The picture changes only when an arrow is pressed. */
export function Banner({ slides }: { slides: Slide[] }) {
  const [at, setAt] = useState(0);
  // The other pictures are fetched when someone reaches for the arrows, so the page opens fast
  const [ready, setReady] = useState(false);
  const move = (by: number) => {
    setReady(true);
    setAt((n) => (n + by + slides.length) % slides.length);
  };
  return (
    <section className="banner on-green" aria-label="Featured projects" data-banner>
      {slides.map((s, i) => (
        <div key={s.slug} className="slide" data-on={i === at || undefined} aria-hidden={i !== at || undefined}>
          {(ready || i === 0) && (
            <Picture
              photo={s.photo}
              alt={`${s.name}: ${s.photo.alt}`}
              // On phones the picture is cut to the height of the banner, so it is wider than the screen
              sizes={`(max-width: 760px) ${Math.round((398 * s.photo.width) / s.photo.height)}px, min(100vw, ${s.photo.width}px)`}
              eager={i === 0}
              className="slide-picture"
              style={{ "--real": `${s.photo.width}px` } as CSSProperties}
            />
          )}
          <Link href={`/projects/${s.slug}`} className="banner-card" tabIndex={i === at ? undefined : -1}>
            {s.registered && (
              <small>
                <CheckIcon /> RERA registered
              </small>
            )}
            <b>{s.name}</b>
            <span className="num">
              {s.homes.replace(/ flats$/, "").replace("duplex bungalows", "bungalows")} {s.priceText.replace(/^From/, "from")}
            </span>
            <em>View home</em>
          </Link>
        </div>
      ))}
      <div className="wrap banner-words">
        <h1>Find a home that feels right.</h1>
        <p className="banner-motto">{company.motto}</p>
        <p>Personal property advice in Kolkata and Pune.</p>
      </div>
      <span className="impression">Artist&apos;s impression</span>
      <div className="banner-arrows needs-js" onPointerEnter={() => setReady(true)} onFocus={() => setReady(true)}>
        <button type="button" aria-label="Previous project" onClick={() => move(-1)}>
          <PrevIcon />
        </button>
        <span className="num" role="status">
          {at + 1} of {slides.length}
        </span>
        <button type="button" aria-label="Next project" onClick={() => move(1)}>
          <NextIcon />
        </button>
      </div>
    </section>
  );
}
