"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useHash } from "@/lib/useHash";

/**
 * A section heading with choices at its right. One panel shows at a time. A link to a tab's #id opens it. The ids stand
 * above the heading, because Next.js also scrolls to them: on the panels, they would hide the heading on a phone.
 */
export function Tabs({ title, titleId, line, label, tabs }: { title: string; titleId: string; line?: string; label: string; tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const root = useRef<HTMLDivElement>(null);
  useHash((hash) => {
    if (!tabs.some((t) => t.id === hash)) return;
    setActive(hash);
    // After the panel has opened
    requestAnimationFrame(() => root.current?.scrollIntoView());
  });
  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.id === active) + by + tabs.length) % tabs.length].id;
    setActive(next);
    root.current?.querySelector<HTMLElement>(`#tab-${next}`)?.focus();
  };
  return (
    <div ref={root}>
      {tabs.map((t) => (
        <span key={t.id} id={t.id} />
      ))}
      <div className="sec-head">
        <div>
          <h2 id={titleId} className="h2">
            {title}
          </h2>
          {line && <p>{line}</p>}
        </div>
        <div className="seg needs-js" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
          {tabs.map((t) => (
            <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={active === t.id} aria-controls={`panel-${t.id}`} tabIndex={active === t.id ? 0 : -1} onClick={() => setActive(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tabs.map((t) => (
        <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
