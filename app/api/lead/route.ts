import { randomUUID } from "node:crypto";
import { normaliseMobile, validateLead, type LeadInput } from "@/lib/lead";
import { interests } from "@/lib/interests";

export const runtime = "nodejs";
export const maxDuration = 30;

const MIN_FILL_MS = 2500;
const WINDOW_MS = 10 * 60 * 1000;
const PER_VISITOR = 8; // mobile networks in India share addresses, so not too strict
const PER_SERVER = 120;
const MAX_BODY = 8_000;

// Held in memory, so each server instance counts separately. See README for a stricter option.
const hits = new Map<string, number[]>();
function limited(key: string, max: number, now: number) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - times[times.length - 1] >= WINDOW_MS) hits.delete(k);
  }
  return false;
}

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const text = (value: unknown, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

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

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && URL.canParse(origin) && new URL(origin).host !== host) return reply(403, { ok: false, reason: "origin" });

  const now = Date.now();
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(`ip:${ip}`, PER_VISITOR, now) || limited("all", PER_SERVER, now)) return reply(429, { ok: false, reason: "busy" });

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

  const input: LeadInput = {
    name: text(data.name, 100).replace(/\s+/g, " "),
    country: text(data.country, 4),
    mobile: text(data.mobile, 30),
    interest: text(data.interest),
    budget: text(data.budget),
    visitDate: text(data.visitDate, 10),
    visitTime: text(data.visitTime, 20),
    consent: data.consent === true,
  };
  const errors = validateLead(input, interests);
  if (Object.keys(errors).length) return reply(422, { ok: false, reason: "invalid", errors });

  const webhook = process.env.LEAD_WEBHOOK_URL;
  const secret = process.env.LEAD_WEBHOOK_SECRET;
  const id = randomUUID();
  if (!webhook || !secret) {
    console.error(`lead ${id}: ${webhook ? "LEAD_WEBHOOK_SECRET" : "LEAD_WEBHOOK_URL"} is not set, lead not sent`);
    return reply(503, { ok: false, reason: "unavailable" });
  }

  const utm = data.utm && typeof data.utm === "object" ? (data.utm as Record<string, unknown>) : {};
  const lead = {
    secret,
    id,
    receivedAt: new Date(now).toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }),
    form: text(data.form, 40),
    page: text(data.page, 200),
    name: input.name,
    mobile: normaliseMobile(input.country, input.mobile),
    project: input.interest,
    budget: input.budget,
    visitDate: input.visitDate,
    visitTime: input.visitTime,
    utm_source: text(utm.utm_source, 120),
    utm_medium: text(utm.utm_medium, 120),
    utm_campaign: text(utm.utm_campaign, 120),
    utm_term: text(utm.utm_term, 120),
    utm_content: text(utm.utm_content, 120),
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
