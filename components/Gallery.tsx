"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Photo } from "@/lib/cards";
import { keepUnits } from "@/lib/format";
import type { PlanGroup } from "@/lib/plans";
import { Picture, realSize } from "@/components/Picture";
import { Impression } from "@/components/ProjectPhoto";
import { ZoomImage } from "@/components/ZoomImage";
import { ArrowIcon, CloseIcon } from "@/components/icons";

const ratio = (p: Photo) => ({ "--ratio": p.width / p.height }) as CSSProperties;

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

/** A row that can be swiped, with arrows on larger screens. They are gone when everything fits. `shown` names what is in the row. */
function useStrip(shown: string) {
  const strip = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ fits: false, start: true, end: false });
  useEffect(() => {
    const el = strip.current!;
    const read = () => {
      const room = el.scrollWidth - el.clientWidth;
      setAt({ fits: room < 4, start: el.scrollLeft < 4, end: el.scrollLeft > room - 4 });
    };
    const size = new ResizeObserver(read);
    size.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [shown]);
  const slide = (by: 1 | -1) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: by * el.clientWidth * 0.7, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const arrows = (kind: string) => (
    <div className={`hidden flex-none ${at.fits ? "" : "md:flex"}`}>
      <button type="button" aria-label={`Previous ${kind}`} disabled={at.start} onClick={() => slide(-1)} className="flex size-12 items-center justify-center text-banyan disabled:text-field">
        <ArrowIcon back />
      </button>
      <button type="button" aria-label={`Next ${kind}`} disabled={at.end} onClick={() => slide(1)} className="flex size-12 items-center justify-center text-banyan disabled:text-field">
        <ArrowIcon />
      </button>
    </div>
  );
  return { strip, arrows };
}

/** Large screens: how the pictures after the first share each row. */
const mosaics: Record<number, string[]> = {
  1: ["lg:col-span-12"],
  2: ["lg:col-span-7", "lg:col-span-5"],
  3: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-12"],
  4: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"],
  5: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
};

/**
 * The large opening picture. A file wide enough fills the screen from edge to edge. On a screen wider than the file
 * it gets a clear margin on both sides instead of being enlarged. A smaller file stays inside the page width.
 */
export function OpeningPicture({ name, photos }: { name: string; photos: Photo[] }) {
  const { show, viewer } = useViewer(photos, `Pictures of ${name}`);
  const lead = photos[0];
  const full = lead.width >= 1800;
  return (
    <div className={full ? "" : "wrap max-sm:px-0"}>
      <button type="button" onClick={() => show(0)} className={`relative block w-full overflow-hidden bg-mist aspect-[4/3] ${full ? "mx-auto sm:aspect-auto sm:h-[clamp(420px,76svh,820px)]" : "sm:aspect-[16/9]"}`} style={{ ...realSize(lead), ...(full && { width: `calc(100% - clamp(0px, (100% - ${lead.width}px) * 999, 20rem))` }) }} data-opening>
        <Picture photo={lead} alt={lead.alt} eager sizes={full ? "100vw" : "(min-width: 1344px) 1280px, 100vw"} frame={4 / 3} className="absolute inset-0 size-full object-cover" />
        {lead.impression && <Impression />}
        <span className="absolute right-0 bottom-0 bg-white px-5 py-3 text-base leading-tight font-medium text-banyan">See all {photos.length} pictures</span>
      </button>
      {viewer}
    </div>
  );
}

/** The other pictures: a strip on phones, a wall of different sizes on large screens. */
export function PhotoGallery({ name, photos, skip }: { name: string; photos: Photo[]; skip?: string }) {
  const label = `Pictures of ${name}`;
  const { show, viewer } = useViewer(photos, label);
  const { strip, arrows } = useStrip(name);
  // The opening picture and the one beside the amenities are already on the page. All are in the viewer.
  const rest = photos.slice(1).filter((p) => p.src !== skip);
  const mosaic = mosaics[Math.min(rest.length, 5)] ?? [];
  const tall = (i: number) => mosaic[i] !== undefined && mosaic[i] !== "lg:col-span-4";
  return (
    <>
      <ul ref={strip} aria-label={label} className="swipe -mx-5 gap-3 scroll-px-5 px-5 md:-mx-8 md:scroll-px-8 md:gap-5 md:px-8 lg:mx-0 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:gap-y-10 lg:overflow-visible lg:px-0">
        {rest.map((p, i) => (
          <li key={p.src} className={`w-[86%] md:w-[62%] lg:w-auto ${mosaic[i] ?? "lg:hidden"}`}>
            <button type="button" onClick={() => show(photos.indexOf(p))} className={`relative block aspect-[4/3] w-full overflow-hidden bg-mist ${tall(i) ? "lg:aspect-auto lg:h-[clamp(300px,31vw,440px)]" : ""}`} style={realSize(p)}>
              <Picture photo={p} alt={p.alt} sizes={`(min-width: 1024px) ${i === 0 ? "60vw" : "45vw"}, (min-width: 768px) 62vw, 86vw`} frame={4 / 3} className="absolute inset-0 size-full object-cover" />
              {p.impression && <Impression />}
            </button>
            <p className="mt-2.5 text-base leading-snug">{keepUnits(p.caption)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between gap-4 lg:mt-10">
        <button type="button" onClick={() => show(0)} className="btn btn-line">
          See all {photos.length} pictures
        </button>
        <div className="lg:hidden">{arrows("picture")}</div>
      </div>
      {viewer}
    </>
  );
}

/** Floor plans by home type. */
export function PlanGallery({ name, groups }: { name: string; groups: PlanGroup[] }) {
  const [label, setLabel] = useState(groups[0].label);
  const items = groups.find((g) => g.label === label)!.plans;
  const { show, viewer } = useViewer(items, `Floor plans of ${name}`);
  const { strip, arrows } = useStrip(label);

  return (
    <div>
      {groups.length > 1 && (
        <div role="group" aria-label="Choose a home type" className="mb-7 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button
              key={g.label}
              type="button"
              aria-pressed={g.label === label}
              className="chip num px-4"
              onClick={() => {
                setLabel(g.label);
                strip.current?.scrollTo({ left: 0 });
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}
      <ul ref={strip} aria-label={`Floor plans of ${name}`} className="swipe -mx-5 gap-4 scroll-px-5 px-5 md:mx-0 md:scroll-px-0 md:gap-6 md:px-0">
        {items.map((p, i) => (
          <li key={p.src} className="max-w-[88%] sm:max-w-full" style={ratio(p)}>
            <button type="button" onClick={() => show(i)} className="relative block aspect-(--ratio) h-[230px] max-w-full overflow-hidden border border-line bg-white sm:h-[400px]">
              <Picture photo={p} alt={p.alt} sizes={`(min-width: 640px) ${Math.round((400 * p.width) / p.height)}px, 88vw`} className="absolute inset-0 size-full object-contain p-2" />
            </button>
            <p className="num mt-2.5 text-base leading-snug [contain:inline-size]">{keepUnits(p.caption)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex min-h-12 items-center justify-between gap-4">
        <p role="status" className="num text-base text-soft">
          {items.length} {items.length === 1 ? "plan" : "plans"}
          {label && `, ${label}`}. Tap to enlarge.
        </p>
        {items.length > 1 && arrows("floor plan")}
      </div>
      {viewer}
    </div>
  );
}
