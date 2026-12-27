"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { todayInIndia, validateLead, type LeadErrors, type LeadInput } from "@/lib/lead";
import { budgets, countries, meetOptions, NOT_SURE, visitTimes, type Meet } from "@/lib/lead-options";
import { leadBudget } from "@/lib/needs";
import { needsStore } from "@/lib/needsStore";
import { track } from "@/lib/track";
import { readUtm } from "@/lib/utm";
import { whatsappUrl } from "@/lib/whatsapp";
import { useEarlyInput } from "@/lib/useEarlyInput";
import { CallLink } from "@/components/CallLink";

interface Props {
  /** Sent with the lead, for example "home-visit". */
  form: string;
  groups: { label: string; options: string[] }[];
  /** On project pages the project is already known, so that field is not shown. */
  project?: string;
  submit?: string;
  /** A shorter form for the assistant, which already knows what the visitor wants. */
  quick?: { meet: Meet; brochure?: boolean };
  /** "sending" only once the request has really left. */
  onStatus?: (status: "sending" | "sent" | "failed") => void;
}
type Status = "idle" | "sending" | "failed" | "sent";
const MIN_FILL_MS = 2600;

const read = (data: FormData, project?: string): LeadInput => {
  const get = (key: string) => String(data.get(key) ?? "").trim();
  return {
    name: get("name"),
    country: get("country"),
    mobile: get("mobile"),
    interest: project ?? get("interest"),
    budget: get("budget"),
    meet: get("meet"),
    visitDate: get("visitDate"),
    visitTime: get("visitTime"),
    consent: data.get("consent") === "on",
  };
};

const asMessage = (v: LeadInput & { brochure: boolean }) =>
  [
    "Hello Monotosh, I tried to send this from your website:",
    `Name: ${v.name}`,
    `Mobile: ${v.country === "91" || v.mobile.startsWith("+") ? "" : `+${v.country} `}${v.mobile}`,
    `Interested in: ${v.interest}`,
    `Budget: ${v.budget}`,
    `I would like: ${[meetOptions.find((m) => m.value === v.meet)?.label, v.visitDate, v.visitTime].filter(Boolean).join(", ")}`,
    v.brochure && "Please send me the brochure.",
  ]
    .filter(Boolean)
    .join("\n");

const niceDate = (value: string) => new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Field({ label, id, error, children }: { label: ReactNode; id: string; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-base leading-snug font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function LeadForm({ form, groups, project, submit = "Send my request", quick, onStatus }: Props) {
  const uid = useId();
  const path = usePathname();
  const ref = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const failed = useRef<HTMLDivElement>(null);
  const started = useRef(0);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<LeadErrors>({});
  const [country, setCountry] = useState("91");
  const countryRef = useRef<HTMLSelectElement>(null);
  useEarlyInput(countryRef, setCountry);
  const [failure, setFailure] = useState<(LeadInput & { brochure: boolean }) | null>(null);
  const [sent, setSent] = useState("");
  const [meet, setMeet] = useState<Meet>(quick?.meet ?? "visit");
  const [budget] = useState(() => (quick ? leadBudget(needsStore.read()) : undefined));
  const brochureRef = useRef<HTMLInputElement>(null);
  const budgetRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    started.current = Date.now();
    // The budget given to the home finder or the assistant during this visit, unless one is already chosen here.
    const known = leadBudget(needsStore.read());
    if (budgetRef.current && !budgetRef.current.value && known !== NOT_SURE) budgetRef.current.value = known;
    // Picked before the scripts had loaded
    const early = ref.current?.querySelector<HTMLInputElement>('input[name="meet"]:checked')?.value as Meet | undefined;
    if (early) setMeet(early);
  }, []);
  // "Ask for the brochure" links to #brochure, which ticks the box. "Book a video call" links to #video-call.
  useEffect(() => {
    const tick = () => {
      if (window.location.hash === "#brochure" && brochureRef.current) brochureRef.current.checked = true;
      if (window.location.hash === "#video-call") setMeet("video");
    };
    tick();
    window.addEventListener("hashchange", tick);
    // A second click on the same link does not change the address, so it is caught here.
    const again = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href$="#video-call"], a[href$="#brochure"]');
      if (link) setTimeout(tick);
    };
    document.addEventListener("click", again);
    return () => {
      window.removeEventListener("hashchange", tick);
      document.removeEventListener("click", again);
    };
  }, []);
  useEffect(() => {
    if (status === "sent") done.current?.focus();
    if (status === "failed") failed.current?.focus();
  }, [status]);

  const id = (name: string) => `${uid}-${name}`;
  const props = (name: keyof LeadInput) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
    onChange: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });
  const showErrors = (found: LeadErrors) => {
    setErrors(found);
    const order: (keyof LeadInput)[] = ["meet", "interest", "visitDate", "visitTime", "name", "mobile", "budget", "consent"];
    const first = order.find((key) => found[key]);
    if (first) (ref.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const values = read(data, project);
    const brochure = quick ? Boolean(quick.brochure) : data.get("brochure") === "on";
    // The form name is how the enquiry sheet shows that a brochure was asked for.
    const sentAs = brochure && !quick ? "project-brochure" : form;
    const found = validateLead(values, project ? [project] : [...groups.flatMap((g) => g.options), NOT_SURE]);
    if (Object.keys(found).length) {
      showErrors(found);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      // Autofill can be faster than the server's minimum fill time, so wait out the rest.
      const wait = MIN_FILL_MS - (Date.now() - started.current);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      onStatus?.("sending");
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: data.get("website"),
          elapsed: Date.now() - started.current,
          form: sentAs,
          page: path,
          utm: readUtm(),
        }),
        signal: AbortSignal.timeout(28_000),
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.ok === true) {
        setSent([brochure && quick ? "Brochure" : meetOptions.find((m) => m.value === values.meet)?.label, values.interest, values.visitDate && niceDate(values.visitDate), values.visitTime].filter(Boolean).join(", "));
        setStatus("sent");
        onStatus?.("sent");
        track("form_sent", { place: sentAs, project: values.interest });
        return;
      }
      if (res.status === 422 && body?.errors) {
        setStatus("idle");
        showErrors(body.errors);
        return;
      }
    } catch {}
    setFailure({ ...values, brochure });
    setStatus("failed");
    onStatus?.("failed");
  }

  if (status === "sent") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="border-y border-leaf py-6">
        <p className="font-display text-3xl leading-tight">Request sent</p>
        <p className="num mt-3">{sent}.</p>
        <p className="mt-2">This is a request, not a confirmed booking. If it is urgent, call now.</p>
        <CallLink place={form} className="link link-row num" />
      </div>
    );
  }

  return (
    <form ref={ref} onSubmit={onSubmit} noValidate className="grid gap-5" aria-label={submit}>
      {quick && (
        <>
          <input type="hidden" name="meet" value={quick.meet} />
          <input type="hidden" name="budget" value={budget} />
        </>
      )}
      <div role="radiogroup" aria-labelledby={id("meet-label")} className={quick ? "hidden" : ""}>
        <p id={id("meet-label")} className="mb-2 font-medium">
          What would you like?
        </p>
        <div className="grid grid-cols-3">
          {meetOptions.map((m) => (
            <label key={m.value} className="chip relative -ml-px flex min-h-[52px] items-center justify-center px-2 text-center first:ml-0">
              <input
                type="radio"
                name="meet"
                disabled={Boolean(quick)}
                value={m.value}
                checked={meet === m.value}
                onChange={() => setMeet(m.value)}
                className="absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none"
              />
              {m.label}
            </label>
          ))}
        </div>
      </div>
      {!project && (
        <Field label="Project or area" id={id("interest")} error={errors.interest}>
          <select {...props("interest")} className="field" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </optgroup>
            ))}
            <option>{NOT_SURE}</option>
          </select>
        </Field>
      )}
      <div className={`grid gap-5 ${quick?.brochure ? "hidden" : ""} ${meet === "call" ? "" : "min-[400px]:grid-cols-2 min-[400px]:gap-4"}`}>
        {meet !== "call" && (
          <Field label="Date" id={id("visitDate")} error={errors.visitDate}>
            <input
              {...props("visitDate")}
              className="field"
              type="date"
              onFocus={(e) => {
                e.currentTarget.min = todayInIndia();
              }}
            />
          </Field>
        )}
        <Field label={meet === "call" ? "Best time to call" : "Time of day"} id={id("visitTime")} error={errors.visitTime}>
          <select {...props("visitTime")} className="field" defaultValue="">
            <option value="">Any time</option>
            {visitTimes.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Name" id={id("name")} error={errors.name}>
        <input {...props("name")} className="field" type="text" autoComplete="name" maxLength={80} required />
      </Field>
      <Field label="Mobile number" id={id("mobile")} error={errors.mobile}>
        <div className="flex gap-2">
          <div className="relative w-[5.4rem] flex-none">
            {/* The closed list shows only the code. The open list shows code and country. */}
            <span aria-hidden="true" className="num pointer-events-none absolute inset-y-0 left-3 flex items-center">
              +{country}
            </span>
            <select
              ref={countryRef}
              name="country"
              aria-label="Country code"
              autoComplete="off"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="field num pr-7 pl-3 text-transparent [&>option]:text-ink"
            >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                +{c.code} {c.name}
              </option>
            ))}
            </select>
          </div>
          <input {...props("mobile")} className="field num" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} required />
        </div>
      </Field>
      {!quick && (
      <Field label="Budget" id={id("budget")} error={errors.budget}>
        <select {...props("budget")} ref={budgetRef} className="field" defaultValue="" required>
          <option value="" disabled>
            Choose one
          </option>
          {budgets.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </Field>
      )}

      {project && !quick && (
        <label className="flex min-h-11 items-center gap-3 leading-snug">
          <input ref={brochureRef} type="checkbox" name="brochure" className="check" />
          Please send me the brochure
        </label>
      )}

      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input {...props("consent")} type="checkbox" className="check mt-0.5" required />
          <label htmlFor={id("consent")} className="text-base leading-snug">
            Sarkar Realty may call or message me about this enquiry. See the{" "}
            <Link href="/privacy" className="link">
              privacy policy
            </Link>
            .
          </label>
        </div>
        {errors.consent && (
          <p id={`${id("consent")}-error`} className="mt-1.5 text-base font-medium text-error">
            {errors.consent}
          </p>
        )}
      </div>

      {status === "failed" && failure && (
        <div ref={failed} tabIndex={-1} role="alert" className="border border-error p-4">
          <p className="font-semibold">We could not send your request.</p>
          <p className="mt-1">Your details are still here. Try again, or send them on WhatsApp.</p>
          {/* A button, not a link, so analytics tools never see a URL with personal details in it. */}
          <button
            type="button"
            className="btn btn-line mt-3"
            onClick={() => {
              track("whatsapp_click", { place: `${form}_failed`, project: failure.interest });
              window.open(whatsappUrl(asMessage(failure)), "_blank", "noopener");
            }}
          >
            Send on WhatsApp
          </button>
        </div>
      )}

      <button type="submit" className="btn btn-solid min-h-[54px] w-full text-lg" aria-disabled={status === "sending"}>
        {status === "sending" ? "Sending" : status === "failed" ? "Try again" : submit}
      </button>
      <noscript>
        <p>This form needs JavaScript. Please call or WhatsApp +91 84449 11007 instead.</p>
      </noscript>
    </form>
  );
}
