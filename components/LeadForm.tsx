"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { InterestGroups } from "@/lib/interests";
import { limits, todayInIndia, validateLead, type LeadErrors, type LeadInput } from "@/lib/lead";
import { areaChoices, budgets, countries, lookingFors, meetNeeds, needFrom, needs, propertyStatuses, propertyTypes, SELL, visitTimes, type Need, type Source } from "@/lib/lead-options";
import { track } from "@/lib/track";
import { readUtm } from "@/lib/utm";
import { noWelcome } from "@/lib/welcome";
import { whatsappUrl } from "@/lib/whatsapp";
import { useEarlyInput } from "@/lib/useEarlyInput";
import { useHash } from "@/lib/useHash";
import { CallLink } from "@/components/CallLink";

export type LeadField = Exclude<keyof LeadInput, "country" | "consent" | "homeSize">;
type Status = "idle" | "sending" | "failed" | "sent";

interface Props {
  source: Source;
  /** The fields to ask for, in this order. Name and mobile number are always among them. */
  fields: LeadField[];
  /** Already known. Sent with the form, not asked again. */
  known?: Partial<LeadInput>;
  /** Filled in at the start. Can be changed. */
  start?: Partial<LeadInput>;
  /** The choices for "Project or area". */
  groups?: InterestGroups;
  submit?: string;
  /** "strip" is one row on green, with the words inside the boxes. "stack" is a single column. "pairs" is always two in a row. */
  look?: "grid" | "stack" | "strip" | "pairs";
  /** Begins the form: the heading of the strip. */
  children?: ReactNode;
  /** Stands under the button. */
  after?: ReactNode;
  /** "sending" only once the request has really left. */
  onStatus?: (status: "sending" | "sent" | "failed") => void;
}

const MIN_FILL_MS = 2600;
const EMPTY: LeadInput = {
  name: "",
  country: "91",
  mobile: "",
  need: "Buy a home",
  interest: "",
  homeSize: "",
  budget: "",
  visitDate: "",
  visitTime: "",
  message: "",
  propertyType: "",
  locality: "",
  propertySize: "",
  expectedPrice: "",
  propertyStatus: "",
  lookingFor: "",
  area: "",
  consent: false,
};
/** Asked instead of the buyer's fields when someone wants to sell. */
const SELL_FIELDS: LeadField[] = ["propertyType", "locality", "propertySize", "expectedPrice", "propertyStatus"];
const BUYER_FIELDS: LeadField[] = ["interest", "budget", "visitDate", "visitTime"];

const newId = () => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
};

const asMessage = (v: LeadInput) =>
  [
    "Hello Sarkar Realty, I tried to send this from your website:",
    `Name: ${v.name}`,
    `Mobile: ${v.country === "91" || v.mobile.startsWith("+") ? "" : `+${v.country} `}${v.mobile}`,
    `I need: ${v.need}`,
    v.lookingFor && `Looking for: ${v.lookingFor}`,
    v.area && `Area: ${v.area}`,
    v.need === SELL ? [v.propertyType, v.locality, v.propertySize, v.expectedPrice && `Expected price: ${v.expectedPrice}`, v.propertyStatus].filter(Boolean).join(", ") : [v.interest, v.homeSize, v.budget].filter(Boolean).join(", "),
    [v.visitDate, v.visitTime].filter(Boolean).join(", "),
    v.message,
  ]
    .filter(Boolean)
    .join("\n");

function Field({ label, id, error, wide, hideLabel, className = "", children }: { label: ReactNode; id: string; error?: string; wide?: boolean; hideLabel?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${wide ? "col-span-full" : className}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "label"}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

const Choices = ({ first, options }: { first: string; options: readonly string[] }) => (
  <>
    <option value="">{first}</option>
    {options.map((o) => (
      <option key={o}>{o}</option>
    ))}
  </>
);

/**
 * Every enquiry form on the site. They differ only in which fields they ask for. All of them are checked by
 * lib/lead.ts, sent to /api/lead, and say "sent" only when the enquiry sheet has confirmed the row.
 */
export function LeadForm({ source, fields, known, start, groups = [], submit = "Send enquiry", look = "grid", children, after, onStatus }: Props) {
  const strip = look === "strip";
  const pairs = look === "pairs";
  const uid = useId();
  const path = usePathname();
  const ref = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const failed = useRef<HTMLDivElement>(null);
  const started = useRef(0);
  const attempt = useRef({ id: "", key: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<LeadErrors>({});
  // The visit form picks one of three ways to meet, with buttons instead of a list
  const meeting = fields.includes("visitTime") && !fields.includes("need") && !known?.need;
  const [need, setNeed] = useState(known?.need ?? start?.need ?? (meeting ? meetNeeds[0] : EMPTY.need));
  const [country, setCountry] = useState("91");
  const countryRef = useRef<HTMLSelectElement>(null);
  useEarlyInput(countryRef, setCountry);
  const [last, setLast] = useState<LeadInput>(EMPTY);

  const selling = need === SELL;
  const wanted = (f: LeadField) => {
    if (selling && BUYER_FIELDS.includes(f)) return false;
    return !(f === "visitDate" && need === "Call back");
  };
  // The seller's questions take the place of the buyer's
  const shown = fields.filter(wanted).flatMap((f) => (f === "need" && selling && !fields.includes("propertyType") ? [f, ...SELL_FIELDS] : [f]));

  useEffect(() => {
    started.current = Date.now();
  }, []);
  // "Book a video call" links to #video-call
  useHash((hash) => meeting && hash === "video-call" && setNeed("Video call"));
  useEffect(() => {
    if (status === "sent") done.current?.focus();
    if (status === "failed") failed.current?.focus();
  }, [status]);

  const read = (data: FormData): LeadInput => {
    const get = (key: LeadField) => (shown.includes(key) ? String(data.get(key) ?? "").trim() : (known?.[key] ?? ""));
    const lookingFor = get("lookingFor");
    const area = get("area");
    return {
      ...EMPTY,
      ...known,
      ...Object.fromEntries(shown.map((key) => [key, get(key)])),
      // What was known from the chat gives way to what is chosen here
      ...(shown.includes("lookingFor") && lookingFor !== (start?.lookingFor ?? "") && { homeSize: "" }),
      ...(shown.includes("area") && area !== (start?.area ?? "") && known?.interest?.includes("(") && { interest: "" }),
      country,
      need: needFrom(lookingFor) ?? need,
      consent: data.get("consent") === "on",
    };
  };

  const id = (name: string) => `${uid}-${name}`;
  const props = (name: LeadField | "consent") => ({
    id: id(name),
    name,
    defaultValue: name === "consent" ? undefined : start?.[name],
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
    onChange: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });
  const showErrors = (found: LeadErrors) => {
    setErrors(found);
    const first = [...shown, "consent" as const].find((key) => found[key]);
    if (first) (ref.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const values = read(data);
    // Project names come from a list, and the server checks them again
    const found = validateLead(values, source, [values.interest]);
    if (pairs && found.mobile && values.mobile) found.mobile = "Enter 10 digits, or start with + and the country code";
    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setLast(values);
    setStatus("sending");
    // The same details sent again keep their ID, so the sheet never gets them twice
    const key = JSON.stringify(values);
    if (attempt.current.key !== key) attempt.current = { id: newId(), key };
    try {
      // Autofill can be faster than the server's minimum fill time, so wait out the rest.
      const wait = MIN_FILL_MS - (Date.now() - started.current);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      onStatus?.("sending");
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, id: attempt.current.id, source, website: data.get("website"), elapsed: Date.now() - started.current, page: path, utm: readUtm() }),
        signal: AbortSignal.timeout(28_000),
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.ok === true) {
        setStatus("sent");
        onStatus?.("sent");
        noWelcome();
        track("form_sent", { place: source, project: values.need === SELL ? undefined : values.interest });
        return;
      }
      if (res.status === 422 && body?.errors) {
        setStatus("idle");
        showErrors(body.errors);
        return;
      }
    } catch {}
    setStatus("failed");
    onStatus?.("failed");
  }

  if (status === "sent") {
    return (
      <div ref={done} tabIndex={-1} role="status" className={strip ? "call-strip" : "rounded-lg bg-mist p-5"} data-sent>
        <div data-wide>
          <p className="font-display text-2xl leading-tight">Thank you. Our team will call you back.</p>
          {(last.need === "Site visit" || last.need === "Video call") && <p className="mt-1.5">This is a request, not a confirmed booking.</p>}
        </div>
      </div>
    );
  }

  const select = (name: LeadField, first: string, options: readonly string[]) => (
    <select {...props(name)} className="field">
      <Choices first={first} options={options} />
    </select>
  );
  const input = (name: LeadField, more: Record<string, string | number | boolean>) => <input {...props(name)} className="field" type="text" autoComplete="off" {...more} />;

  const field = (name: LeadField) => {
    const shared = { id: id(name), error: errors[name], hideLabel: strip };
    switch (name) {
      case "name":
        return (
          <Field key={name} label={strip || pairs ? "Your name" : "Name"} {...shared} className={pairs ? "" : "max-md:col-span-full"}>
            {input(name, { autoComplete: "name", maxLength: 80, required: true, ...(strip && { placeholder: "Your name" }) })}
          </Field>
        );
      case "mobile":
        // Half a row has no room for the list of country codes. A number that starts with + is understood too.
        if (pairs)
          return (
            <Field key={name} label="Mobile number" {...shared}>
              {input(name, { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20, required: true })}
            </Field>
          );
        return (
          <Field key={name} label="Mobile number" {...shared} className="max-md:col-span-full">
            <div className="flex gap-2">
              <div className="relative w-[4.6rem] flex-none">
                {/* The closed list shows only the code. The open list shows code and country. */}
                <span aria-hidden="true" className={`num pointer-events-none absolute inset-y-0 left-3 flex items-center pt-0.5 ${strip ? "text-ink" : ""}`}>
                  +{country}
                </span>
                <select
                  ref={countryRef}
                  name="country"
                  aria-label="Country code"
                  autoComplete="off"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="field num pr-5 pl-3 text-transparent [&>option]:text-ink"
                  style={{ backgroundPosition: "right 8px center", backgroundSize: "11px" }}
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      +{c.code} {c.name}
                    </option>
                  ))}
                </select>
              </div>
              {input(name, { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20, required: true, ...(strip && { placeholder: "Mobile number" }) })}
            </div>
          </Field>
        );
      case "need":
        return (
          <Field key={name} label="What do you need?" {...shared}>
            <select {...props(name)} defaultValue={undefined} value={need} onChange={(e) => setNeed(e.target.value)} className="field">
              {needs.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
        );
      case "interest":
        return (
          <Field key={name} label="Project or area" {...shared}>
            <select {...props(name)} className="field">
              <option value="">Not sure yet</option>
              {groups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
        );
      case "lookingFor":
        return (
          <Field key={name} label="Looking for" {...shared}>
            {select(name, "Choose one", lookingFors)}
          </Field>
        );
      case "area":
        return (
          <Field key={name} label="Area" {...shared}>
            {select(name, "Choose one", areaChoices)}
          </Field>
        );
      case "budget":
        return (
          <Field key={name} label="Budget" {...shared}>
            {select(name, "Choose one", budgets)}
          </Field>
        );
      case "visitDate":
        return (
          <Field key={name} label="Date" {...shared}>
            <input
              {...props(name)}
              className="field"
              type="date"
              onFocus={(e) => {
                e.currentTarget.min = todayInIndia();
              }}
            />
          </Field>
        );
      case "visitTime":
        return (
          <Field key={name} label={need === "Call back" ? "Best time to call" : "Time of day"} {...shared} wide={need === "Call back"}>
            {select(name, "Any time", visitTimes)}
          </Field>
        );
      case "message":
        return (
          <Field key={name} label="Message (optional)" {...shared} wide>
            <textarea {...props(name)} className="field" rows={2} maxLength={limits.message} />
          </Field>
        );
      case "propertyType":
        return (
          <Field key={name} label="Property type" {...shared} className="max-md:col-span-full">
            {select(name, "Choose one", propertyTypes)}
          </Field>
        );
      case "locality":
        return (
          <Field key={name} label="City and locality" {...shared} className="max-md:col-span-full">
            {input(name, { maxLength: limits.locality, placeholder: "For example, Rajarhat" })}
          </Field>
        );
      case "propertySize":
        return (
          <Field key={name} label="Size" {...shared} className="max-md:col-span-full">
            {input(name, { maxLength: limits.propertySize, placeholder: "For example, 1,200 sq ft" })}
          </Field>
        );
      case "expectedPrice":
        return (
          <Field key={name} label="Expected price (optional)" {...shared} className="max-md:col-span-full">
            {input(name, { maxLength: limits.expectedPrice, placeholder: "For example, 60 lakh" })}
          </Field>
        );
      case "propertyStatus":
        return (
          <Field key={name} label="Status" {...shared} className="max-md:col-span-full">
            {select(name, "Choose one", propertyStatuses)}
          </Field>
        );
    }
  };

  const honeypot = (
    <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
  const consent = (
    <div className={strip ? "consent" : "col-span-full"}>
      <div className={strip ? "contents" : "consent"}>
        <input {...props("consent")} type="checkbox" required />
        <div>
          <label htmlFor={id("consent")}>
            Sarkar Realty may call or message me. See the{" "}
            <Link href="/privacy" className="tap">
              privacy policy
            </Link>
            .
          </label>
          {errors.consent && (
            <p id={`${id("consent")}-error`} className="field-error">
              {errors.consent}
            </p>
          )}
        </div>
      </div>
    </div>
  );
  const failure = status === "failed" && (
    <div ref={failed} tabIndex={-1} role="alert" data-wide className="col-span-full rounded-md border border-error bg-white p-4 text-ink">
      <p className="font-semibold">We could not send your enquiry.</p>
      <p className="mt-1">Your details are still here. Try again, or send them another way.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {/* A button, not a link, so analytics tools never see an address with personal details in it. */}
        <button
          type="button"
          className="btn btn-line btn-s"
          onClick={() => {
            track("whatsapp_click", { place: "form_failed" });
            window.open(whatsappUrl(asMessage(last)), "_blank", "noopener");
          }}
        >
          Send on WhatsApp
        </button>
        <CallLink place="form_failed" className="btn btn-line btn-s num">
          Call us
        </CallLink>
      </div>
    </div>
  );
  const button = (
    <button type="submit" className={`btn ${strip ? "btn-white" : "col-span-full w-full"}`} aria-disabled={status === "sending"}>
      {status === "sending" ? "Sending" : status === "failed" ? "Try again" : submit}
    </button>
  );
  const noscript = (
    <noscript>
      <p data-wide className="col-span-full">
        This form needs JavaScript. Please call or WhatsApp +91 84449 11007 instead.
      </p>
    </noscript>
  );

  if (strip) {
    return (
      <form ref={ref} onSubmit={onSubmit} noValidate className="call-strip on-green" aria-label={submit} data-source={source}>
        {children}
        {shown.map(field)}
        {button}
        {consent}
        {failure}
        {honeypot}
        {noscript}
      </form>
    );
  }
  return (
    <form ref={ref} onSubmit={onSubmit} noValidate aria-label={submit} data-source={source}>
      {children}
      {meeting && (
        <div role="group" aria-label="How would you like to talk?" className="seg seg-full mb-5">
          {meetNeeds.map((m: Need) => (
            <button key={m} type="button" aria-pressed={need === m} onClick={() => setNeed(m)}>
              {m}
            </button>
          ))}
        </div>
      )}
      <div className={look === "grid" ? "form-grid" : pairs ? "form-pairs" : "grid gap-3.5"}>
        {shown.map(field)}
        {consent}
        {failure}
        {button}
        {noscript}
      </div>
      {after}
      {honeypot}
    </form>
  );
}
