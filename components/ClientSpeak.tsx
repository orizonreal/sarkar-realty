"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { reviews } from "@/content/highlights";
import { NextIcon, PrevIcon } from "./icons";

export function ClientSpeak({ items }: { items: typeof reviews }) {
  const list = useRef<HTMLUListElement>(null);
  const [back, setBack] = useState(false);
  const [forward, setForward] = useState(false);

  useEffect(() => {
    const row = list.current!;
    const update = () => {
      setBack(row.scrollLeft > 1);
      setForward(row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [items]);

  function move(direction: number) {
    const row = list.current!;
    const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
    row.scrollBy({ left: direction * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <section aria-labelledby="client-title" className="section mb-10 bg-mist">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="h2" id="client-title">Client speak</h2>
          {items.length > 1 && (back || forward) && (
            <div className="flex gap-2">
              <button type="button" className="review-arrow" disabled={!back} onClick={() => move(-1)} aria-label="Previous review"><PrevIcon /></button>
              <button type="button" className="review-arrow" disabled={!forward} onClick={() => move(1)} aria-label="Next review"><NextIcon /></button>
            </div>
          )}
        </div>
        <ul className="client-reviews" ref={list}>
          {items.map(item => (
            <li className="tile flex flex-col gap-4 p-5" key={item.customer + item.project}>
              <blockquote>{item.review}</blockquote>
              <div className="mt-auto flex items-center gap-3">
                <Image src={item.photo} alt="" width={96} height={96} className="size-12 shrink-0 rounded-full object-cover" />
                <div><b>{item.customer}</b><p className="text-soft">{item.project}</p></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
