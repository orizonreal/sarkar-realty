"use client";

import { useEffect } from "react";

export function HomeMotion() {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const stops: (() => void)[] = [];
    const entry = new IntersectionObserver(entries => {
      if (preference.matches) return;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        entry.unobserve(target);
        if (target.id === "zero-brokerage") {
          const digit = target.querySelector("[data-brokerage-count]");
          if (!digit) continue;
          let frame = 0;
          const start = performance.now();
          function tick(now: number) {
            const elapsed = now - start;
            digit!.textContent = preference.matches || elapsed >= 1200 ? "0%" : elapsed < 600 ? "2%" : "1%";
            if (!preference.matches && elapsed < 1200) frame = requestAnimationFrame(tick);
          }
          frame = requestAnimationFrame(tick);
          stops.push(() => { cancelAnimationFrame(frame); digit.textContent = "0%"; });
        } else {
          target.classList.add("motion-entered");
        }
      }
    }, { rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll("#main section, #main .journey, #steps .steps, #zero-brokerage").forEach(section => {
      if (!section.matches("[data-banner], [aria-labelledby='offers-banner-title'], [aria-labelledby='zero-title'], .home-awards section")) entry.observe(section);
    });

    const rail = document.querySelector<HTMLElement>(".partner-rail");
    const group = rail?.querySelector<HTMLElement>(".partner-group");
    if (rail && group) {
      rail.classList.add("partner-loop-ready");
      let visible = false;
      let touching = false;
      let resumeAt = 0;
      let frame = 0;
      let time = 0;
      let offset = rail.scrollLeft;
      let written = rail.scrollLeft;
      const watch = new IntersectionObserver(([item]) => { visible = item.isIntersecting; });
      watch.observe(rail);
      const start = () => { touching = true; };
      const end = () => { touching = false; resumeAt = performance.now() + 850; };
      rail.addEventListener("pointerdown", start);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
      const move = (now: number) => {
        if (visible && !preference.matches && !document.hidden && !touching && now >= resumeAt && !rail.matches(":hover, :focus-within")) {
          if (rail.scrollLeft !== written) offset = rail.scrollLeft;
          const span = group.getBoundingClientRect().width;
          if (span > rail.clientWidth) {
            offset = (offset + Math.min(now - time, 32) * 0.022) % span;
            rail.scrollLeft = offset;
            written = rail.scrollLeft;
          }
        }
        time = now;
        frame = requestAnimationFrame(move);
      };
      frame = requestAnimationFrame(move);
      stops.push(() => {
        rail.classList.remove("partner-loop-ready");
        watch.disconnect();
        cancelAnimationFrame(frame);
        rail.removeEventListener("pointerdown", start);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
      });
    }
    return () => { entry.disconnect(); stops.forEach(stop => stop()); };
  }, []);
  return null;
}
