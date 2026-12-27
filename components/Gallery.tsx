"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Photo } from "@/lib/cards";
import { Picture } from "@/components/Picture";
import { Impression } from "@/components/ProjectPhoto";
import { ZoomImage } from "@/components/ZoomImage";
import { ArrowIcon, CloseIcon } from "@/components/icons";

/** Full-screen view with next, previous and zoom. */
function useViewer(items: Photo[], label: string) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const go = (by: 1 | -1) => setOpen((i) => (i === null ? i : (i + by + items.length) % items.length));
  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const current = open === null ? undefined : items[open];

  const viewer = (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={() => setOpen(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0"
    >
      {current && open !== null && (
        <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <div className="flex items-center justify-between gap-3 px-4 py-1.5">
            <p className="num text-base leading-snug" aria-live="polite">
              {open + 1} of {items.length}. {current.caption}
              {current.impression && ". Artist's impression"}
            </p>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="flex size-12 flex-none items-center justify-center text-banyan">
              <CloseIcon />
            </button>
          </div>
          <ZoomImage key={current.src} photo={current} alt={current.alt} onSwipe={go} />
          {items.length > 1 && (
            <div className="flex justify-between px-2 pb-2">
              <button type="button" onClick={() => go(-1)} className="btn btn-line border-transparent">
                <ArrowIcon back /> Previous
              </button>
              <button type="button" onClick={() => go(1)} className="btn btn-line border-transparent">
                Next <ArrowIcon />
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
  return { show, viewer };
}

/**
 * The first picture large, two beside it, and the way into all of them. On phones every picture is in one row to swipe.
 * `top` are the three on large screens. `children` stand on the first picture: Share and Save.
 */
export function TopGallery({ name, photos, top, children }: { name: string; photos: Photo[]; top: Photo[]; children: ReactNode }) {
  const label = `Pictures of ${name}`;
  const { show, viewer } = useViewer(photos, label);
  const order = [...top, ...photos.filter((p) => !top.includes(p))];
  const more = photos.length - top.length;
  return (
    <div className="gallery">
      <ul className="gallery-row" aria-label={label}>
        {order.map((p, i) => (
          <li key={p.src}>
            <Picture photo={p} alt={p.alt} eager={i === 0} sizes={i === 0 ? "(min-width: 1248px) 840px, (min-width: 761px) 70vw, 100vw" : "(min-width: 1248px) 352px, (min-width: 761px) 30vw, 82vw"} frame={i === 0 ? 2.1 : 1.8} />
            {p.impression && <Impression />}
            {i === 2 && more > 0 && (
              <span className="gallery-more" aria-hidden="true">
                +{more} {more === 1 ? "picture" : "pictures"}
              </span>
            )}
            <button type="button" onClick={() => show(photos.indexOf(p))} aria-label={i === 2 && more > 0 ? `See all ${photos.length} pictures` : `Enlarge: ${p.caption}`} data-opening={i === 0 || undefined} />
          </li>
        ))}
      </ul>
      <div className="gallery-tools">{children}</div>
      {viewer}
    </div>
  );
}

/** Four pictures in one row. They open the full gallery. */
export function PictureStrip({ name, photos, first }: { name: string; photos: Photo[]; first: Photo[] }) {
  const { show, viewer } = useViewer(photos, `Pictures of ${name}`);
  return (
    <>
      <ul className="picture-strip">
        {first.map((p) => (
          <li key={p.src}>
            <button type="button" onClick={() => show(photos.indexOf(p))}>
              <Picture photo={p} alt={p.alt} sizes="(min-width: 1248px) 188px, (min-width: 1081px) 15vw, (min-width: 761px) 22vw, 44vw" frame={4 / 3} />
              {p.impression && <Impression />}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="more mt-3.5" onClick={() => show(0)}>
        See all {photos.length} pictures
      </button>
      {viewer}
    </>
  );
}

export interface HomeChoice {
  name: string;
  /** Beside the name on the tab. */
  short: string;
  price: string;
  detail?: string;
  carpet: string;
  plans: Photo[];
}

/** One tab for each home type: its price, carpet area and its own floor plans together. */
export function HomeTabs({ project, homes, children }: { project: string; homes: HomeChoice[]; children: ReactNode }) {
  const [at, setAt] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const home = homes[at];
  const { show, viewer } = useViewer(home.plans, `Floor plans of ${project}, ${home.name}`);
  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (at + by + homes.length) % homes.length;
    setAt(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };
  return (
    <>
      <div ref={tabs} className="home-tabs needs-js" role="tablist" aria-label="Home sizes" onKeyDown={onKeyDown}>
        {homes.map((h, i) => (
          <button key={h.name} id={`home-${i}`} type="button" role="tab" aria-selected={i === at} aria-controls="home-panel" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>
            {h.name}
            <small className="num">{h.short}</small>
          </button>
        ))}
      </div>
      <div id="home-panel" role="tabpanel" aria-labelledby={`home-${at}`} className="plan-row">
        <dl>
          <dt>Starting price</dt>
          <dd className="num">
            {home.price}
            {home.detail && <small>{home.detail}</small>}
          </dd>
        </dl>
        <dl>
          <dt>Carpet area</dt>
          <dd className="num">{home.carpet}</dd>
        </dl>
        {home.plans.length > 0 ? (
          <>
            <dl>
              <dt>Floor plans</dt>
              <dd className="num">
                {home.plans.length} {home.plans.length === 1 ? "plan" : "plans"}
              </dd>
            </dl>
            <button type="button" className="btn btn-s" onClick={() => show(0)}>
              View floor plans
            </button>
          </>
        ) : (
          children
        )}
      </div>
      {viewer}
    </>
  );
}
