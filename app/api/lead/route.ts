import { randomUUID } from "node:crypto";
import { normaliseMobile, validateLead, type LeadInput } from "@/lib/lead";
import { interests } from "@/lib/interests";
import { SELL, sources, type Source } from "@/lib/lead-options";
import { foreignOrigin, limited, visitorIp } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

const MIN_FILL_MS = 2500;
const WINDOW_MS = 10 * 60 * 1000;
const PER_VISITOR = 8; // mobile networks in India share addresses, so not too strict
const PER_SERVER = 120;
const MAX_BODY = 8_000;

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const text = (value: unknown, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** Made by the form. The same enquiry sent twice carries the same ID, and the sheet keeps only one row for it. */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/**
 * Google answers 200 even when a script fails, so the status proves nothing. The sheet script sends back this
 * lead's own ID only after it has read the saved row. Anything else counts as a failure.
 */
async function saved(res: Response, id: string) {
  if (!res.ok) return false;
  try {
    const answer: unknown = JSON.parse(await res.text());
    return Boolean(answer && typeof answer === "object" && "ok" in answer && answer.ok === true && "id" in answer && answer.id === id);
  } catch {
    return false;
  }
}

/** The page the form was on, with the campaign tags the visitor arrived with, if any. */
function pageOf(data: Record<string, unknown>) {
  const utm = data.utm && typeof data.utm === "object" ? (data.utm as Record<string, unknown>) : {};
  const tags = new URLSearchParams();
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) if (text(utm[key], 120)) tags.set(key, text(utm[key], 120));
  return `${text(data.page)}${tags.size ? `?${tags}` : ""}`;
}

export async function POST(request: Request) {
  if (foreignOrigin(request)) return reply(403, { ok: false, reason: "origin" });

  const now = Date.now();
  if (limited(`lead:${visitorIp(request)}`, PER_VISITOR, WINDOW_MS, now) || limited("lead:all", PER_SERVER, WINDOW_MS, now)) return reply(429, { ok: false, reason: "busy" });

  let data: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, { ok: false, reason: "size" });
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("shape");
  } catch {
    return reply(400, { ok: false, reason: "format" });
  }

  // Honeypot and minimum fill time. Never answer "sent" for something we dropped.
  if (text(data.website) || !(Number(data.elapsed) >= MIN_FILL_MS)) return reply(400, { ok: false, reason: "check" });

  const source = text(data.source, 40) as Source;
  if (!sources.includes(source)) return reply(400, { ok: false, reason: "source" });
  const input: LeadInput = {
    name: text(data.name, 100).replace(/\s+/g, " "),
    country: text(data.country, 4),
    mobile: text(data.mobile, 30),
    need: text(data.need, 40),
    interest: text(data.interest),
    homeSize: text(data.homeSize, 20),
    budget: text(data.budget, 60),
    visitDate: text(data.visitDate, 10),
    visitTime: text(data.visitTime, 20),
    message: text(data.message, 700),
    propertyType: text(data.propertyType, 40),
    locality: text(data.locality).replace(/\s+/g, " "),
    propertySize: text(data.propertySize),
    expectedPrice: text(data.expectedPrice),
    propertyStatus: text(data.propertyStatus, 40),
    lookingFor: text(data.lookingFor, 40),
    area: text(data.area, 40),
    consent: data.consent === true,
  };
  const errors = validateLead(input, source, interests);
  if (Object.keys(errors).length) return reply(422, { ok: false, reason: "invalid", errors });

  const webhook = process.env.LEAD_WEBHOOK_URL;
  const secret = process.env.LEAD_WEBHOOK_SECRET;
  const id = ID.test(text(data.id, 36)) ? text(data.id, 36) : randomUUID();
  if (!webhook || !secret) {
    console.error(`lead ${id}: ${webhook ? "LEAD_WEBHOOK_SECRET" : "LEAD_WEBHOOK_URL"} is not set, lead not sent`);
    return reply(503, { ok: false, reason: "unavailable" });
  }

  const selling = input.need === SELL;
  const lead = {
    secret,
    id,
    receivedAt: new Date(now).toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }),
    name: input.name,
    mobile: normaliseMobile(input.country, input.mobile),
    need: input.need,
    // For someone who is selling, this is where their property is
    project: selling ? input.locality : input.interest,
    homeSize: selling ? "" : input.homeSize,
    budget: selling ? "" : input.budget,
    visitDate: input.visitDate,
    visitTime: input.visitTime,
    message: input.message,
    source,
    page: pageOf(data),
    consent: "Yes",
    status: "New",
    propertyType: selling ? input.propertyType : "",
    propertySize: selling ? input.propertySize : "",
    expectedPrice: selling ? input.expectedPrice : "",
    propertyStatus: selling ? input.propertyStatus : "",
    lookingFor: input.lookingFor,
    area: input.area,
  };

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    if (await saved(res, id)) return reply(200, { ok: true });
    console.error(`lead ${id}: the sheet did not confirm it, status ${res.status}`);
  } catch (error) {
    console.error(`lead ${id}: webhook failed, ${error instanceof Error ? error.name : "unknown error"}`);
  }
  return reply(502, { ok: false, reason: "unavailable" });
}
