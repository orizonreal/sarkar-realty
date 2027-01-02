"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Award } from "@/content/highlights";
import { NextIcon, PrevIcon } from "./icons";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const step = (rail: HTMLUListElement) =>
  rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left;

export function Awards({ items, carousel = false }: { items: Award[]; carousel?: boolean }) {
  const row = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<Award>();

  useLayoutEffect(() => {
    const rail = row.current;
    if (!carousel || !rail || items.length < 2) return;
    rail.dataset.loopReady = "";
    const resetPosition = () => {
      rail.scrollTo({ left: items.length * step(rail), behavior: "instant" });
    };
    resetPosition();
    const resize = new ResizeObserver(resetPosition);
    resize.observe(rail);
    return () => {
      resize.disconnect();
      delete rail.dataset.loopReady;
    };
  }, [carousel, items.length]);

  function move(direction: number) {
    const rail = row.current;
    if (!rail || items.length < 2) return;
    const width = step(rail);
    let index = Math.round(rail.scrollLeft / width);
    if (index < items.length || index >= items.length * 2) {
      index = ((index % items.length) + items.length) % items.length + items.length;
      rail.scrollTo({ left: index * width, behavior: "instant" });
    }
    rail.scrollTo({ left: index * width + direction * width, behavior: reduced() ? "instant" : "smooth" });
  }

  useEffect(() => {
    if (!carousel) return;
    const rail = row.current;
    const section = rail?.closest(".home-awards");
    if (!rail || !section || items.length < 2) return;
    let visible = false;
    let touching = false;
    let resumeAt = 0;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(rail);
    const start = () => { touching = true; };
    const end = () => { touching = false; resumeAt = performance.now() + 850; };
    section.addEventListener("pointerdown", start);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    let settle: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (touching || rail.matches(":focus-within")) return;
        const cycle = items.length * step(rail);
        if (!cycle) return;
        const x = rail.scrollLeft;
        if (x < cycle - 2 || x >= cycle * 2 - 2) {
          const index = Math.round(x / step(rail));
          rail.scrollTo({ left: ((index % items.length) + items.length) * step(rail), behavior: "instant" });
        }
      }, 160);
    };
    rail.addEventListener("scroll", onScroll, { passive: true });
    const timer = setInterval(() => {
      if (!dialog.current?.open && visible && !document.hidden && !touching && performance.now() >= resumeAt && !reduced() && !section.matches(":focus-within") && !(matchMedia("(hover: hover)").matches && section.matches(":hover"))) {
        const next = rail.nextElementSibling?.querySelector<HTMLButtonElement>("[data-next-award]");
        next?.click();
      }
    }, 5000);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      clearTimeout(settle);
      rail.removeEventListener("scroll", onScroll);
      section.removeEventListener("pointerdown", start);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [carousel, items.length]);

  const video = playing?.video;
  const query = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1" });
  if (video?.start !== undefined) query.set("start", String(video.start));
  if (video?.end !== undefined) query.set("end", String(video.end));

  return (
    <>
      <ul ref={row} className={carousel ? "award-rail" : "award-grid"}>
        {(carousel && items.length > 1 ? [-1, 0, 1] : [0]).flatMap(copy => items.map(award => (
          <li className="tile award-card" key={`${copy}-${award.name}`} aria-hidden={copy !== 0 || undefined}>
            <div className="award-cover">
              <Image src={award.cover} alt={award.video ? "" : "Merlin Group Recognition Conclave award presentation"} fill sizes="(max-width: 760px) 90vw, 400px" className={award.video ? "object-cover object-top" : "object-cover object-[center_65%]"} />
              {award.video && (
                <button type="button" className="award-play" tabIndex={copy ? -1 : undefined} onClick={() => { setPlaying(award); dialog.current?.showModal(); }} aria-label={`Play ${award.name} video`}>
                  <span aria-hidden="true">▶</span> {award.video.label}
                </button>
              )}
            </div>
            <div className="award-copy">
              {carousel ? <h3 className="h3">{award.name}</h3> : <h2 className="h3">{award.name}</h2>}
              {award.category && <p>{award.category}</p>}
              <p>Given by {award.givenBy}</p>
              <p>{award.event}</p>
            </div>
          </li>
        )))}
      </ul>
      {carousel && (
        <div className="award-controls">
          <button type="button" className="review-arrow" aria-label="Previous award" onClick={() => move(-1)}><PrevIcon /></button>
          <button type="button" data-next-award className="review-arrow" aria-label="Next award" onClick={() => move(1)}><NextIcon /></button>
          <Link href="/awards" className="btn">See all awards</Link>
        </div>
      )}
      <dialog ref={dialog} className="award-dialog" aria-label="Award video" onClose={() => setPlaying(undefined)}>
        <div className="award-dialog-bar">
          <b>{playing?.name}</b>
          <button type="button" className="btn btn-line" onClick={() => dialog.current?.close()}>Close video</button>
        </div>
        {video && <iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?${query}`} title={playing?.name} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}
      </dialog>
    </>
  );
}
