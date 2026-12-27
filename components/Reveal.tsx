"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Marks each [data-rise] block the first time it comes into view. The movement itself is in globals.css. */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const blocks = [...document.querySelectorAll<HTMLElement>("[data-rise]:not([data-seen])")];
    const seen = (el: HTMLElement) => (el.dataset.seen = "");
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          seen(e.target as HTMLElement);
          watcher.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    // What is already on screen, or above it, stays still.
    for (const el of blocks) if (el.getBoundingClientRect().top < window.innerHeight) seen(el); else watcher.observe(el);
    document.documentElement.classList.add("motion");
    return () => watcher.disconnect();
  }, [path]);
  return null;
}
