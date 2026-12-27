"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useState, type ReactNode } from "react";
import type { ProjectCard } from "@/lib/cards";
import { formatPrice } from "@/lib/format";
import { shareShortlist } from "@/lib/share";
import { shortlist } from "@/lib/shortlist";
import { track } from "@/lib/track";
import { messages } from "@/lib/whatsapp";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { Rera } from "@/components/Rera";
import { SaveButton } from "@/components/SaveButton";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CheckIcon, PlusIcon, ShareIcon } from "@/components/icons";

export interface CompareHome {
  card: ProjectCard;
  developer: string;
  areaName: string;
  carpet: string;
  possession: { label: string; value: string }[];
  rera: { phase?: string; number: string }[];
  amenities: string[];
}
const MAX = 3;

/** Draws nothing. Tells the page which homes the address asks for. */
function AddressReader({ onChange }: { onChange: (value: string | null) => void }) {
  const value = useSearchParams().get("homes");
  useLayoutEffect(() => onChange(value), [value, onChange]);
  return null;
}

export function CompareHomes({ homes }: { homes: CompareHome[] }) {
  const saved = shortlist.use();
  const [asked, setAsked] = useState<string | null>(null);
  const known = (list: string[]) => [...new Set(list)].filter((s) => homes.some((h) => h.card.slug === s)).slice(0, MAX);
  // A link decides first. Without one, the homes this visitor has saved.
  const chosen = asked === null ? known(saved) : known(asked.split(","));
  const shown = chosen.map((s) => homes.find((h) => h.card.slug === s)!);

  const choose = (slug: string) => {
    const next = chosen.includes(slug) ? chosen.filter((s) => s !== slug) : [...chosen, slug].slice(0, MAX);
    const value = next.join(",");
    window.history.replaceState(null, "", `/compare?homes=${value}`);
    setAsked(value);
  };

  const rows: { label: string; cell: (h: CompareHome) => ReactNode }[] = [
    {
      label: "Starting price",
      cell: (h) => (
        <>
          <span className="price block text-xl md:text-2xl">{h.card.priceText}</span>
          <span className="mt-1 block text-base leading-snug text-soft">{h.card.priceNote}</span>
        </>
      ),
    },
    {
      label: "Price by size",
      cell: (h) =>
        h.card.homePrices.map((x) => (
          <span key={x.tag} className="num block leading-snug not-first:mt-1.5">
            {x.label}: {x.from === null ? "on request" : `from ${h.card.priceText.includes("about") ? "about " : ""}${formatPrice(x.from)}`}
          </span>
        )),
    },
    { label: "Homes", cell: (h) => h.card.homes },
    { label: "Carpet area", cell: (h) => <span className="num">{h.carpet}</span> },
    { label: "Area", cell: (h) => `${h.areaName}. ${h.card.locality}` },
    { label: "Developer", cell: (h) => h.developer },
    { label: "Amenities include", cell: (h) => h.amenities.slice(0, 5).join(", ") },
    {
      label: "Possession",
      cell: (h) =>
        h.possession.length ? (
          h.possession.map((d) => (
            <span key={d.label} className="block leading-snug not-first:mt-1.5">
              {d.label}: {d.value}
            </span>
          ))
        ) : (
          <WhatsAppLink place="compare" project={h.card.name} message={`${messages.project(h.card.name)} What is the latest possession date?`} className="link -my-2.5 inline-block py-2.5">
            Ask for the latest date
          </WhatsAppLink>
        ),
    },
    {
      label: "Project RERA",
      cell: (h) =>
        h.rera.map((r) => (
          <span key={r.number} className="block text-base leading-snug not-first:mt-1.5">
            {r.phase && `${r.phase}: `}
            <Rera value={r.number} />
          </span>
        )),
    },
  ];

  return (
    <>
      <Suspense>
        <AddressReader onChange={setAsked} />
      </Suspense>
      <div role="group" aria-label="Choose up to three homes" className="needs-js">
        <p role="status" className="lead text-soft">
          {chosen.length === 0
            ? "Choose two or three homes to see them side by side. Homes you save with the heart appear here too."
            : chosen.length === MAX
              ? "Three homes chosen. Take one out to add another."
              : `${chosen.length === 1 ? "One home chosen. Add one or two more" : "Two homes chosen. You can add one more"}.`}
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-2 max-[359px]:grid-cols-1 sm:gap-3 lg:grid-cols-3">
          {homes.map(({ card: p }) => {
            const on = chosen.includes(p.slug);
            return (
              <li key={p.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!on && chosen.length === MAX}
                  onClick={() => choose(p.slug)}
                  className={`flex h-full min-h-[60px] w-full items-center gap-2 border p-3 sm:min-h-[76px] text-left leading-tight sm:gap-4 sm:p-2 sm:pr-4 enabled:hover:border-banyan disabled:opacity-55 ${on ? "border-banyan bg-mist" : "border-field"}`}
                >
                  <ProjectPhoto name={p.name} photo={p.photo && { ...p.photo, impression: false, alt: "" }} sizes="80px" className="size-[60px] flex-none max-sm:hidden" />
                  <span className="flex-1">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="num mt-0.5 block text-base text-soft">{p.priceText.replace(/ (lakh|crore)/g, "\u00a0$1")}</span>
                  </span>
                  <span className="flex-none text-banyan">{on ? <CheckIcon /> : <PlusIcon />}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {shown.length > 0 && (
        <div className="mt-14 lg:mt-20">
          {/* Three homes do not fit side by side on a phone, so the table scrolls sideways there. */}
          <div role="region" aria-label="Homes side by side" tabIndex={0} className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0" data-compare>
            <table role="table" className={`w-full table-fixed text-left align-top max-md:block ${shown.length === 3 ? "max-md:w-[600px]" : ""}`}>
              <caption className="sr-only">{shown.map((h) => h.card.name).join(", ")} side by side</caption>
              <thead role="rowgroup" className="max-md:block">
                <tr role="row" className="border-b border-banyan max-md:grid max-md:gap-x-4" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
                  <td role="cell" className="w-[17%] max-md:hidden" />
                  {shown.map(({ card: p }) => (
                    <th key={p.slug} role="columnheader" scope="col" className="pb-4 align-bottom font-normal md:pl-6">
                      <div className="relative mb-4">
                        <ProjectPhoto name={p.name} photo={p.photo} sizes="(min-width: 768px) 39vw, 50vw" className="aspect-[4/3]" />
                        <SaveButton slug={p.slug} name={p.name} />
                      </div>
                      <Link href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-end font-display text-2xl leading-[1.1] text-banyan underline-offset-4 hover:underline lg:text-3xl">
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup" className="max-md:block">
                {rows.map((r) => (
                  <tr key={r.label} role="row" className="border-b border-line max-md:grid max-md:gap-x-4 max-md:py-4" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
                    <th role="rowheader" scope="row" className="py-5 pr-4 align-top font-normal text-soft max-md:sticky max-md:left-0 max-md:col-span-full max-md:w-fit max-md:py-0 max-md:pb-0.5 max-md:text-base">
                      {r.label}
                    </th>
                    {shown.map((h) => (
                      <td key={h.card.slug} role="cell" className="min-w-0 py-5 align-top max-md:py-0 md:pl-6">
                        {r.cell(h)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 max-w-3xl text-soft">Prices are not like for like. Read the note under each one, and ask for the complete cost sheets before you decide.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => {
                track("shortlist_share", { place: "compare" });
                window.open(shareShortlist(shown.map((h) => h.card)), "_blank", "noopener");
              }}
            >
              <ShareIcon /> Share on WhatsApp
            </button>
            <WhatsAppLink place="compare" message={messages.compare(shown.map((h) => h.card.name))}>
              Ask Monotosh about these
            </WhatsAppLink>
          </div>
        </div>
      )}
    </>
  );
}
