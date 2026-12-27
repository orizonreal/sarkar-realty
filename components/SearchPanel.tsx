"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { BANDS } from "@/lib/budget";
import type { Size } from "@/lib/cards";
import { filterQuery, noFilters, sizes } from "@/lib/filters";
import { propertyTypes, SELL } from "@/lib/lead-options";
import { openOverlay } from "@/lib/overlay";
import { useEarlyInput } from "@/lib/useEarlyInput";

type Tab = "buy" | "sell" | "loan";
const tabs: { id: Tab; label: string }[] = [
  { id: "buy", label: "Buy" },
  { id: "sell", label: "Sell property" },
  { id: "loan", label: "Home loan help" },
];
interface Suggestion {
  text: string;
  kind: string;
}

const Box = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="finder-field">
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

/** The white panel over the banner. Buy goes to the Projects page. The other two open the enquiry window, filled in. */
export function SearchPanel({ suggest }: { suggest: Suggestion[] }) {
  const uid = useId();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("buy");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  useEarlyInput(input, setText);

  const typed = text.trim().toLowerCase();
  const found = suggest.filter((s) => !typed || s.text.toLowerCase().split(/\s+/).some((w) => w.startsWith(typed)) || s.text.toLowerCase().includes(typed));
  const showing = open && found.length > 0;
  const choose = (s: Suggestion) => {
    setText(s.text);
    setOpen(false);
    setAt(-1);
    input.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setAt((n) => (found.length ? (n + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length : -1));
    } else if (e.key === "Enter" && showing && at >= 0) {
      e.preventDefault();
      choose(found[at]);
    } else if (e.key === "Escape" && showing) {
      e.preventDefault();
      setOpen(false);
    }
  };
  const onTabs = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.id === tab) + by + tabs.length) % tabs.length].id;
    setTab(next);
    document.getElementById(`${uid}-${next}`)?.focus();
  };

  const search = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    router.push(`/projects${filterQuery({ ...noFilters, q: get("q"), homes: get("homes") ? [get("homes") as Size] : [], budget: get("budget") ? [get("budget")] : [] })}`);
  };
  const sell = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    openOverlay({ what: "enquire", source: "Home sell section", start: { need: SELL, propertyType: String(data.get("type")), locality: String(data.get("locality")).trim() } });
  };
  const loan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const price = String(data.get("price")).trim();
    openOverlay({ what: "enquire", source: "Home form", start: { need: "Home loan help", mobile: String(data.get("mobile")).trim(), ...(price && { message: `Home price: ${price}` }) } });
  };
  const panel = (id: Tab) => ({ id: `${uid}-${id}-panel`, role: "tabpanel", "aria-labelledby": `${uid}-${id}`, hidden: tab !== id });

  return (
    <div className="finder" data-finder-panel>
      <div className="finder-tabs">
        <div role="tablist" aria-label="What would you like to do?" onKeyDown={onTabs}>
          {tabs.map((t) => (
            <button key={t.id} id={`${uid}-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`${uid}-${t.id}-panel`} tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <Link href="/projects?type=bungalow">Bungalows</Link>
        <Link href="/projects?budget=150">Premium homes</Link>
        <Link href="/projects">All projects</Link>
      </div>

      <div {...panel("buy")}>
        <form action="/projects" onSubmit={search} aria-label="Search homes">
          <Box id={`${uid}-q`} label="Area, project or builder">
            <input
              ref={input}
              id={`${uid}-q`}
              name="q"
              type="text"
              role="combobox"
              aria-expanded={showing}
              aria-controls={`${uid}-list`}
              aria-autocomplete="list"
              aria-activedescendant={showing && at >= 0 ? `${uid}-option-${at}` : undefined}
              autoComplete="off"
              maxLength={80}
              placeholder="Try Madhyamgram or Srijan"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setOpen(true);
                setAt(-1);
              }}
              onClick={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={onKeyDown}
            />
            {showing && (
              <div id={`${uid}-list`} role="listbox" aria-label="Suggestions" className="suggest">
                {found.map((s, i) => (
                  <div
                    key={s.text}
                    id={`${uid}-option-${i}`}
                    role="option"
                    aria-selected={i === at}
                    // Keeps the text box in use, so the list does not close before the click counts
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => choose(s)}
                  >
                    {s.text}
                    <small>{s.kind}</small>
                  </div>
                ))}
              </div>
            )}
          </Box>
          <Box id={`${uid}-homes`} label="Homes">
            <select id={`${uid}-homes`} name="homes" defaultValue="">
              <option value="">Any size</option>
              {sizes.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Box>
          <Box id={`${uid}-budget`} label="Budget">
            <select id={`${uid}-budget`} name="budget" defaultValue="" className="num">
              <option value="">Any budget</option>
              {BANDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </Box>
          <button type="submit" className="btn">
            Search homes
          </button>
        </form>
      </div>
      <div {...panel("sell")}>
        <form onSubmit={sell} data-two aria-label="Sell property">
          <Box id={`${uid}-type`} label="Property type">
            <select id={`${uid}-type`} name="type">
              {propertyTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Box>
          <Box id={`${uid}-locality`} label="City or locality">
            <input id={`${uid}-locality`} name="locality" type="text" autoComplete="off" maxLength={100} placeholder="For example, Rajarhat" />
          </Box>
          <button type="submit" className="btn">
            Continue
          </button>
        </form>
      </div>
      <div {...panel("loan")}>
        <form onSubmit={loan} data-two aria-label="Home loan help">
          <Box id={`${uid}-price`} label="Home price">
            <input id={`${uid}-price`} name="price" type="text" autoComplete="off" maxLength={40} placeholder="For example, 60 lakh" />
          </Box>
          <Box id={`${uid}-mobile`} label="Mobile number">
            <input id={`${uid}-mobile`} name="mobile" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="+91" />
          </Box>
          <button type="submit" className="btn">
            Get help
          </button>
        </form>
      </div>
    </div>
  );
}
