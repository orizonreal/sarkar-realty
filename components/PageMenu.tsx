"use client";

import { useEffect, useRef, useState } from "react";

/** The parts of a long page. It stays below the header and marks the part being read. */
export function PageMenu({ items }: { items: { id: string; label: string }[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(items[0].id);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      // Leaving the page scrolls it to the top, a moment after this menu is gone
      if (!list.current) return;
      const line = list.current.getBoundingClientRect().bottom + 60;
      const parts = items.map((i) => ({ id: i.id, top: document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity }));
      setAt(parts.findLast((p) => p.top <= line)?.id ?? items[0].id);
    };
    const later = () => {
      frame ||= requestAnimationFrame(read);
    };
    later();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
    };
  }, [items]);
  // On phones the menu is wider than the screen, so the marked part slides into view
  useEffect(() => {
    const ul = list.current!;
    const link = ul.querySelector<HTMLElement>(`[href="#${at}"]`);
    if (link && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: link.offsetLeft - ul.offsetLeft - 24 });
  }, [at]);
  return (
    <nav aria-label="On this page" className="page-menu">
      <ul ref={list} className="wrap">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={i.id === at ? "true" : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
