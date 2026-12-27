"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BANDS } from "@/lib/budget";
import { projectCards } from "@/lib/cards";
import { formatPrice } from "@/lib/format";
import { areaOptions, describeNeeds, homeChoices, purposeOptions, recommend, whenOptions, type Needs, type Pick } from "@/lib/needs";
import { forgetNeeds, needsStore, remember } from "@/lib/needsStore";
import { openOverlay } from "@/lib/overlay";
import { shareShortlist } from "@/lib/share";
import { track } from "@/lib/track";
import { messages } from "@/lib/whatsapp";
import type { OverlayProps } from "@/components/Overlays";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { SaveButton } from "@/components/SaveButton";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { ArrowIcon, CheckIcon, CloseIcon, RestartIcon, ShareIcon } from "@/components/icons";

type Key = "purpose" | "area" | "homes" | "budget" | "when";
interface Option {
  id: string;
  label: string;
  detail?: string;
  change: Partial<Needs>;
}
const any = (key: Key, label: string): Option => ({ id: "any", label, change: { [key]: "any" } });

const steps: { key: Key; title: string; options: Option[] }[] = [
  {
    key: "purpose",
    title: "Is this home to live in, or an investment?",
    options: purposeOptions.map((o) => ({ id: o.value, label: o.label, change: { purpose: o.value } })),
  },
  {
    key: "area",
    title: "Where would you like to be?",
    options: [...areaOptions.map((o) => ({ id: o.value, label: o.label, detail: o.detail, change: { area: o.value } })), any("area", "I am open to any area")],
  },
  {
    key: "homes",
    title: "What size of home?",
    options: [...homeChoices.map((o) => ({ id: o.value, label: o.label, change: { homes: o.value } })), any("homes", "Any size")],
  },
  {
    key: "budget",
    title: "What is your budget?",
    options: [...BANDS.map((b) => ({ id: b.id, label: b.label, change: { budget: { from: b.from, to: b.to, label: b.label } } })), any("budget", "Not sure yet")],
  },
  {
    key: "when",
    title: "When do you want to buy?",
    options: whenOptions.map((o) => ({ id: o.value, label: o.label, change: { when: o.value } })),
  },
];
const RESULT = steps.length;

const isChosen = (needs: Needs, key: Key, option: Option) => {
  const now = needs[key];
  const own = option.change[key];
  return typeof now === "object" && typeof own === "object" ? now.label === own.label : now !== undefined && now === own;
};

function Result({ pick, needs, large, onClose }: { pick: Pick; needs: Needs; large: boolean; onClose: () => void }) {
  const p = pick.project;
  const size = needs.homes && needs.homes !== "any" ? p.homePrices.find((h) => h.tag === needs.homes) : undefined;
  return (
    <li className={`relative border-t border-line pt-6 ${large ? "md:grid md:grid-cols-2 md:gap-9" : ""}`} data-result={p.slug}>
      <div className="relative self-start">
        <ProjectPhoto name={p.name} photo={p.photo} sizes="(min-width: 768px) 470px, 92vw" className="aspect-[4/3]" />
        <SaveButton slug={p.slug} name={p.name} />
      </div>
      <div className={large ? "max-md:pt-5" : "pt-5"}>
        <h3 className="h3">{p.name}</h3>
        <p className="mt-1.5 leading-snug text-soft">
          {p.locality}. {p.homes}
        </p>
        <p className="price mt-3 text-2xl">{size?.from ? `${size.label} from ${p.priceText.includes("about") ? "about " : ""}${formatPrice(size.from)}` : p.priceText}</p>
        <p className="mt-1 text-base leading-snug text-soft">{p.priceNote}</p>
        <ul className="mt-4 grid gap-2">
          {pick.reasons.map((r) => (
            <li key={r} className="flex gap-2.5 leading-snug">
              <CheckIcon width={20} height={20} className="mt-0.5 flex-none text-leaf" />
              {r}
            </li>
          ))}
          {pick.misses.map((r) => (
            <li key={r} className="flex gap-2.5 leading-snug text-soft">
              <span aria-hidden="true" className="mt-[0.7em] h-px w-5 flex-none bg-field" />
              {r}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/projects/${p.slug}`} onClick={onClose} className="btn btn-solid">
            View home
          </Link>
          <Link href={`/projects/${p.slug}#visit`} onClick={onClose} className="btn btn-line">
            Book a visit
          </Link>
        </div>
      </div>
    </li>
  );
}

export default function HomeFinder({ turn, opening, onClose }: OverlayProps) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const needs = needsStore.use();
  const ready = opening.what === "find" && opening.ready;
  const [step, setStep] = useState(ready ? RESULT : 0);
  const startedAt = useRef(path);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, [turn]);
  // A new page was opened from here
  useEffect(() => {
    if (path !== startedAt.current) dialog.current?.close();
  }, [path]);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  }, [step]);

  const close = () => dialog.current?.close();
  const { exact, picks, total } = recommend(projectCards, needs);
  const current = steps[step];
  const wish = describeNeeds(needs);
  const pick = (option: Option) => {
    remember(option.change);
    setStep(step + 1);
    if (step + 1 === RESULT) track("finder_result", { place: path });
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="finder-title"
      className="sheet m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 md:m-auto md:h-[min(780px,92dvh)] md:w-[min(1040px,94vw)]"
      data-finder
    >
      <div className="flex h-full flex-col pt-[env(safe-area-inset-top)]">
        <div className="flex min-h-16 flex-none items-center justify-between gap-3 border-b border-line pr-2 pl-3 md:pl-6">
          {step > 0 ? (
            <button type="button" className="flex min-h-12 items-center gap-2 px-2 font-medium text-banyan" onClick={() => setStep(step - 1)}>
              <ArrowIcon back /> Back
            </button>
          ) : (
            <p className="px-2 font-medium">Find my home</p>
          )}
          {current && (
            <p className="num text-soft" aria-live="polite">
              {step + 1} of {steps.length}
            </p>
          )}
          <button type="button" aria-label="Close" onClick={close} className="flex size-12 items-center justify-center text-banyan">
            <CloseIcon />
          </button>
        </div>
        <div aria-hidden="true" className="h-0.5 flex-none bg-line">
          <div className="h-full bg-banyan transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(Math.min(step + 1, RESULT) / RESULT) * 100}%` }} />
        </div>

        <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-8 pb-10 md:px-14 md:pt-12">
          {current ? (
            <>
              <h2 id="finder-title" ref={title} tabIndex={-1} className="max-w-xl text-[clamp(1.875rem,1.4rem+2vw,2.75rem)] leading-[1.12]">
                {current.title}
              </h2>
              <ul className={`mt-8 grid gap-3 ${current.options.length > 3 ? "md:grid-cols-2" : "md:max-w-xl"}`}>
                {current.options.map((o) => {
                  const chosen = isChosen(needs, current.key, o);
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => pick(o)}
                        className={`flex min-h-[68px] w-full items-center justify-between gap-4 border px-5 py-3 text-left text-xl leading-tight hover:border-banyan hover:bg-mist ${chosen ? "border-banyan bg-mist" : "border-field"}`}
                      >
                        <span className="num">
                          {o.label}
                          {o.detail && <span className="mt-1 block text-base text-soft">{o.detail}</span>}
                        </span>
                        {chosen ? <CheckIcon className="flex-none text-banyan" /> : <ArrowIcon width={20} height={20} className="flex-none text-banyan" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <h2 id="finder-title" ref={title} tabIndex={-1} className="max-w-2xl text-[clamp(1.875rem,1.4rem+2vw,2.75rem)] leading-[1.12]">
                {exact ? (picks.length === 1 ? "This home fits best" : `These ${picks.length === 2 ? "two" : "three"} homes fit best`) : "No home here matches all of that"}
              </h2>
              <p className="num mt-3 max-w-2xl text-soft">
                {wish ? `You asked for: ${wish}.` : "You are open to anything, so these start with the lowest price."}
                {!exact && " These are the closest, with what is different."}
                {exact && total > picks.length && ` ${total} homes match in all.`}
              </p>
              {needs.purpose === "invest" && <p className="mt-2 font-medium">Returns are not guaranteed.</p>}
              {!exact && (
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 bg-mist px-5 py-4">
                  <p className="font-medium">Not sure?</p>
                  <button type="button" className="btn btn-solid" onClick={() => openOverlay({ what: "ask", topic: "find" })}>
                    Ask Sara
                  </button>
                  <WhatsAppLink place="finder_no_match" message={messages.needs(wish)} className="link link-row">
                    WhatsApp Monotosh
                  </WhatsAppLink>
                </div>
              )}
              <ul className={`mt-8 grid gap-9 ${picks.length > 1 ? "md:grid-cols-2 md:gap-x-9" : ""}`}>
                {picks.map((x) => (
                  <Result key={x.project.slug} pick={x} needs={needs} large={picks.length === 1} onClose={close} />
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-7">
                {picks.length > 1 && (
                  <Link href={`/compare?homes=${picks.map((x) => x.project.slug).join(",")}`} onClick={close} className="btn btn-line">
                    Compare these
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => {
                    track("shortlist_share", { place: "finder" });
                    window.open(shareShortlist(picks.map((x) => x.project)), "_blank", "noopener");
                  }}
                >
                  <ShareIcon /> Share on WhatsApp
                </button>
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => {
                    forgetNeeds();
                    setStep(0);
                  }}
                >
                  <RestartIcon /> Start again
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
