"use client";

import { useEffect, useRef, useState } from "react";
import { SaraAvatar } from "@/components/SaraAvatar";

// Not "label": its words and its field are found by themselves, and the rest of its row is empty
const CONTROLS = "a, button, input, select, textarea, summary, [role=button]";
/** Space kept free around the button. */
const GAP = 6;

/**
 * Is there any text, price or control of the page in this part of the screen? Plain space does not count, and
 * neither do pictures, also when a picture opens something. The words on a picture do.
 */
function covers(button: HTMLElement, left: number, top: number, right: number, bottom: number) {
  const seen = new Set<Element>();
  for (let y = top; ; y = Math.min(y + 9, bottom)) {
    for (let x = left; ; x = Math.min(x + 9, right)) {
      for (const el of document.elementsFromPoint(x, y)) if (!button.contains(el)) seen.add(el);
      if (x >= right) break;
    }
    if (y >= bottom) break;
  }
  const range = document.createRange();
  const touches = (r: DOMRect) => r.right > left && r.left < right && r.bottom > top && r.top < bottom;
  for (const el of seen) {
    // Its own box, not the click area that some links stretch over a whole card
    const control = el.closest(CONTROLS);
    if (control && !control.querySelector("img") && [...control.getClientRects()].some(touches)) return true;
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
      range.selectNodeContents(node);
      if ([...range.getClientRects()].some(touches)) return true;
    }
  }
  return false;
}

/**
 * "Ask Sara". On phones her round picture stands above the bottom bar, always in the same place (see globals.css).
 * On larger screens: only her picture while the page scrolls, the full label when it stops. There it never lies on
 * text, prices or buttons: the label only opens over free space, and where even the picture has no room in the corner,
 * it stops higher up, at the first free place.
 */
export function AskButton({ away }: { away: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState<"label" | "icon">("icon");
  // Out of sight until it has found its place, a moment after the page starts
  const [hidden, setHidden] = useState(true);
  const look = useRef<() => void>(() => {});

  useEffect(() => {
    const el = button.current!;
    let stop = 0;
    let frame = 0;
    let width: { icon: number; label: number } | null = null;
    let lift = 0; // how far above the corner it stands
    const measure = () => {
      const was = el.dataset.size!;
      const of = (size: string) => {
        el.dataset.size = size;
        return el.offsetWidth;
      };
      const found = { icon: of("icon"), label: of("label") };
      el.dataset.size = was;
      return found;
    };
    // On phones it keeps its place. While the assistant is open it is out of sight.
    const phone = window.matchMedia("(max-width: 47.5rem)");
    const idle = () => phone.matches || el.dataset.away !== undefined;
    const free = (size: "icon" | "label", at: number) => {
      width ??= measure();
      const r = el.getBoundingClientRect();
      const left = r.right - width[size] - (size === "label" ? GAP : 0);
      const up = at - lift;
      return !covers(el, left, r.top - up - GAP, Math.min(r.right, document.documentElement.clientWidth) - 1, Math.min(r.bottom - up + GAP, window.innerHeight - 1));
    };
    const show = (size: "icon" | "label", at: number) => {
      lift = at;
      el.style.setProperty("--lift", `${at}px`);
      setSize(size);
      setHidden(false);
    };
    // Someone who has reached it with the keyboard must still see it
    const focused = () => document.activeElement === el;
    const settle = () => {
      if (idle()) return;
      if (free("label", 0)) return show("label", 0);
      for (let at = 0; at < window.innerHeight * 0.7; at += 14) if (free("icon", at)) return show("icon", at);
      setSize("icon");
      setHidden(!focused());
    };
    const later = (ms: number) => {
      clearTimeout(stop);
      stop = window.setTimeout(settle, ms);
    };
    const onScroll = () => {
      el.dataset.size = "icon"; // at once, without waiting for React
      setSize("icon");
      later(220);
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        if (!idle()) setHidden(!focused() && !free("icon", lift));
      });
    };
    const onResize = () => {
      width = null;
      onScroll();
    };
    // Something on the page opened, closed or loaded under the button
    const grown = new ResizeObserver(() => later(120));
    grown.observe(document.body);
    const onClick = () => later(320);
    const onClose = () => later(0);
    look.current = onClose;
    // Captured, so a row that is swiped sideways counts too
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("click", onClick);
    // Any window over the page: the home finder, the pictures
    document.addEventListener("close", onClose, true);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => {
      width = null;
      later(0);
    });
    return () => {
      clearTimeout(stop);
      cancelAnimationFrame(frame);
      grown.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("click", onClick);
      document.removeEventListener("close", onClose, true);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (!away) look.current();
  }, [away]);

  return (
    <button ref={button} type="button" data-open="ask" data-size={size} data-hidden={hidden || undefined} data-away={away || undefined} className="ask-button">
      <SaraAvatar size={54} /> <span>Ask Sara</span>
    </button>
  );
}
