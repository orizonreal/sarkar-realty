"use client";

import { useEffect, useState } from "react";
import type { offers } from "@/content/highlights";
import { Art } from "./Art";
import { EnquireButton } from "./EnquireButton";

const expires = ({ lastDate }: (typeof offers)[number]) =>
  Date.parse(lastDate + "T23:59:59.999+05:30") + 1;

export function Offers({ items }: { items: typeof offers }) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      const time = Date.now();
      setNow(time);
      window.clearTimeout(timer);
      const next = Math.min(...items.map(expires).filter(end => end > time));
      if (Number.isFinite(next)) timer = window.setTimeout(refresh, Math.min(next - time, 86400000));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [items]);
  const active = items.filter(item =>
    item.project.trim() && item.details.trim() && now && expires(item) > now
  );
  if (!active.length) return null;
  return (
    <section className="wrap section pb-0">
      <div className="promotion offers">
        <div>
          <h2 className="h2">Exclusive deals on selected homes</h2>
          {active.map(item => (
            <p key={item.project + item.details} className="mt-3">
              <strong>{item.project}</strong> — {item.details} · Valid through <time dateTime={item.lastDate}>{item.lastDate}</time>
            </p>
          ))}
          <EnquireButton className="btn mt-5" source="Offers">See current offers</EnquireButton>
        </div>
        <div aria-hidden="true" className="percentages">
          <span>%</span><span>%</span><span>%</span>
          <Art name="sell-villa" sizes="240px" />
          <b>Offers</b>
        </div>
      </div>
    </section>
  );
}
