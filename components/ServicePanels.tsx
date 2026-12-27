"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/lib/whatsapp";
import { Arch } from "@/components/Arch";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { ArrowIcon } from "@/components/icons";

const panels = [
  { id: "everyday", title: "Homes for everyday living", text: "2, 3 and 4 BHK flats and bungalows, matched to your budget, your area and how your family lives.", art: "service-residential" },
  { id: "premium", title: "Premium homes", text: "At this level, two homes at the same price can differ a great deal. We compare layout, facilities and running costs.", art: "area-north-kolkata" },
  { id: "launch", title: "New launches", text: "An early booking also means waiting. Look at the RERA number, the payment plan and the completion date first.", art: "service-new-launch" },
  { id: "abroad", title: "Buying from abroad", text: "Talk to us on a video call, get project details on WhatsApp, and plan a visit for when you are in India.", art: "service-nri" },
  { id: "invest", title: "Property investment", text: "Weigh location, price, holding time and your own goals. Returns are not guaranteed.", art: "service-investment" },
] as const;

function Action({ id }: { id: (typeof panels)[number]["id"] }) {
  const cls = "btn btn-solid w-full sm:w-auto";
  if (id === "everyday")
    return (
      // A plain link, so it still leads somewhere before scripts load
      // eslint-disable-next-line @next/next/no-html-link-for-pages
      <a href="/projects" data-open="find" className={cls}>
        Find my home
      </a>
    );
  if (id === "premium")
    return (
      <Link href="/projects?budget=150" className={cls}>
        View premium homes
      </Link>
    );
  if (id === "launch")
    return (
      <Link href="/projects" className={cls}>
        See new projects
      </Link>
    );
  if (id === "abroad")
    return (
      <a href="#video-call" className={cls}>
        Book a video call
      </a>
    );
  return (
    <WhatsAppLink place="service_investment" message={messages.invest} className={cls}>
      Discuss my plan
    </WhatsAppLink>
  );
}

/** Five large panels, one idea each. Arrows on every screen, and a swipe on touch screens. */
export function ServicePanels() {
  const strip = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ index: 0, start: true, end: false });

  useEffect(() => {
    const el = strip.current!;
    const read = () => {
      const items = [...el.children] as HTMLElement[];
      const edge = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const index = items.reduce((best, item, i) => (Math.abs(item.offsetLeft - edge - el.scrollLeft) < Math.abs(items[best].offsetLeft - edge - el.scrollLeft) ? i : best), 0);
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setAt({ index, start: el.scrollLeft < 4, end });
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      el.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const go = (by: 1 | -1) => {
    const el = strip.current!;
    const width = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    el.scrollBy({ left: by * width, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const arrow = "flex size-14 items-center justify-center border border-banyan bg-white text-banyan enabled:hover:bg-mist disabled:border-line disabled:text-field";

  return (
    <section className="pb-[clamp(4.75rem,9.5vw,9rem)]" aria-labelledby="help-title" data-services>
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6" data-rise>
        <h2 id="help-title" className="h2 max-w-2xl">
          How we help you find a home
        </h2>
        <div className="needs-js flex">
          <button type="button" aria-label="Previous" disabled={at.start} onClick={() => go(-1)} className={arrow}>
            <ArrowIcon back />
          </button>
          <button type="button" aria-label="Next" disabled={at.end} onClick={() => go(1)} className={`${arrow} -ml-px`}>
            <ArrowIcon />
          </button>
        </div>
      </div>
      <ul ref={strip} aria-label="Ways we help" tabIndex={0} className="swipe edge relative mt-9 gap-4 lg:mt-12 lg:gap-6">
        {panels.map((p, i) => (
          <li key={p.id} className={`flex w-[86vw] max-w-[560px] flex-col px-6 pt-8 pb-7 sm:px-10 sm:pt-11 sm:pb-10 ${i % 2 ? "border border-line bg-white" : "border border-mist bg-mist"}`} data-panel={p.id}>
            <h3 className="text-[clamp(1.75rem,1.45rem+1.2vw,2.375rem)] leading-[1.12]">{p.title}</h3>
            <p className="mt-3 max-w-[40ch] leading-normal text-soft lg:mb-6 lg:min-h-[4.6em]">{p.text}</p>
            <Arch
              art={p.art}
              sizes="(min-width: 640px) 380px, 250px"
              className="mx-auto mt-auto aspect-[250/306] w-[min(250px,100%)] border-b border-leaf max-sm:mt-8 sm:aspect-auto sm:h-[460px] sm:w-[380px]"
              door={i % 2 ? "bg-mist" : "bg-white"}
              artClass="w-full"
            />
            <div className="mt-9 flex sm:mt-10">
              <Action id={p.id} />
            </div>
          </li>
        ))}
      </ul>
      <p className="num wrap mt-5 text-base text-soft md:hidden" role="status">
        {at.index + 1} of {panels.length}
      </p>
    </section>
  );
}
