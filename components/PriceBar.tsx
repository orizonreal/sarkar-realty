"use client";

import { useEffect, useRef, useState } from "react";
import { WhatsAppLink } from "@/components/WhatsAppLink";

/** Name, price and the visit button. Slides in once the same details at the top of the page have scrolled away. */
export function PriceBar({ name, price, note }: { name: string; price: string; note: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Everything below the screen counts as "in view", so a jump straight past the mark is noticed too.
    const watch = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: "-80px 0px 100000px 0px" });
    watch.observe(mark.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <span ref={mark} aria-hidden="true" className="block h-px" />
      <div
        data-pricebar
        data-shown={shown || undefined}
        inert={!shown}
        className={`fixed inset-x-0 top-0 z-20 border-b border-line bg-white motion-safe:transition-[translate,visibility] motion-safe:duration-300 lg:top-20 ${shown ? "" : "invisible -translate-y-full"}`}
      >
        <div className="wrap flex min-h-[60px] items-center justify-between gap-4 py-1.5 lg:min-h-[68px]">
          <p className="min-w-0 leading-tight">
            <span className="block truncate font-display text-lg lg:mr-5 lg:inline lg:text-2xl">{name}</span>
            <span className="num font-semibold whitespace-nowrap">{price}</span>
            <span className="ml-4 text-soft max-xl:hidden">{note}</span>
          </p>
          <div className="flex flex-none gap-3">
            <WhatsAppLink project={name} place="price_bar" className="btn btn-line min-h-11 max-md:hidden">
              WhatsApp
            </WhatsAppLink>
            <a href="#visit" className="btn btn-solid min-h-11 px-5 whitespace-nowrap">
              Book a visit
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
