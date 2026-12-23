"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { keepUnits } from "@/lib/format";
import type { Photo } from "@/lib/projects";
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

function useStrip() {
  const strip = useRef<HTMLUListElement>(null);
  const slide = (by: 1 | -1) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: by * el.clientWidth * 0.7, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const arrows = (kind: string) => (
    <div className="hidden flex-none md:flex">
      <button type="button" aria-label={`Previous ${kind}`} onClick={() => slide(-1)} className="flex size-12 items-center justify-center text-banyan">
        <ArrowIcon back />
      </button>
      <button type="button" aria-label={`Next ${kind}`} onClick={() => slide(1)} className="flex size-12 items-center justify-center text-banyan">
        <ArrowIcon />
      </button>
    </div>
  );
  return { strip, arrows };
}

/** One large leading picture, then the page heading (children), then a wide strip with the rest. */
export function PhotoGallery({ name, photos, children }: { name: string; photos: Photo[]; children: ReactNode }) {
  const label = `Pictures of ${name}`;
  const { show, viewer } = useViewer(photos, label);
  const { strip, arrows } = useStrip();
  const [lead, ...rest] = photos;

  return (
    <>
      <div className="wrap max-md:px-0">
        <button
          type="button"
          onClick={() => show(0)}
          className="relative block aspect-[4/3] w-full overflow-hidden bg-mist sm:aspect-[16/9] lg:aspect-auto lg:h-[clamp(400px,62svh,660px)]"
        >
          <Image src={lead.src} alt={lead.alt} fill preload quality={70} sizes="(min-width: 1344px) 1280px, 100vw" className="object-cover" />
          {lead.impression && <Impression />}
          <span className="absolute right-0 bottom-0 bg-banyan px-4 py-2.5 text-base leading-tight font-semibold text-white">See all {photos.length} pictures</span>
        </button>
      </div>
      {children}
      {rest.length > 0 && (
        <div className="pb-4 md:pb-8">
          <ul ref={strip} aria-label={label} className="swipe edge gap-3 md:gap-4">
            {rest.map((p, i) => (
              <li key={p.src} className="w-[86%] md:w-auto md:max-w-[86%]" style={ratio(p)}>
                <button
                  type="button"
                  onClick={() => show(i + 1)}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-mist md:aspect-(--ratio) md:h-[min(56svh,480px)] md:w-auto md:max-w-full"
                >
                  <Image src={p.src} alt={p.alt} fill quality={70} sizes={`(min-width: 768px) ${Math.round((480 * p.width) / p.height)}px, 86vw`} className="object-cover" />
                  {p.impression && <Impression />}
                </button>
                <p className="mt-2 text-base leading-snug">{keepUnits(p.caption)}</p>
              </li>
            ))}
          </ul>
          <div className="wrap mt-1 flex items-center justify-end">{arrows("picture")}</div>
        </div>
      )}
      {viewer}
    </>
  );
}

/** Floor plans in a strip. When a project has several towers or sizes, buttons choose which ones to show. */
export function PlanGallery({ name, plans }: { name: string; plans: Photo[] }) {
  const groups = [...new Set(plans.map((p) => p.group).filter(Boolean))];
  const [group, setGroup] = useState(groups[0]);
  const items = groups.length > 1 ? plans.filter((p) => p.group === group) : plans;
  const label = `Floor plans of ${name}`;
  const { show, viewer } = useViewer(items, label);
  const { strip, arrows } = useStrip();

  return (
    <div>
      {groups.length > 1 && (
        <div role="group" aria-label="Choose which floor plans to show" className="mb-5 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === group}
              className="chip num"
              onClick={() => {
                setGroup(g);
                strip.current?.scrollTo({ left: 0 });
              }}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <ul ref={strip} aria-label={label} className="swipe gap-3 max-md:-mx-5 max-md:scroll-px-5 max-md:px-5">
        {items.map((p, i) => (
          <li key={p.src} className="max-w-[88%] sm:max-w-full" style={ratio(p)}>
            <button type="button" onClick={() => show(i)} className="relative block aspect-(--ratio) h-[210px] max-w-full overflow-hidden border border-line bg-white sm:h-[330px]">
              <Image src={p.src} alt={p.alt} fill quality={70} sizes={`(min-width: 640px) ${Math.round((330 * p.width) / p.height)}px, 88vw`} className="object-contain p-2" />
            </button>
            <p className="mt-2 text-base leading-snug [contain:inline-size]">{keepUnits(p.caption)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex min-h-12 items-center justify-between gap-4">
        <p role="status" className="num text-base text-soft">
          {items.length} {items.length === 1 ? "plan" : "plans"}
          {groups.length > 1 && `, ${group}`}. Tap to enlarge.
        </p>
        {items.length > 1 && arrows("floor plan")}
      </div>
      {viewer}
    </div>
  );
}
