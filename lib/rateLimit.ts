const hits = new Map<string, number[]>();

/** Counts in memory, so each server instance counts separately. See README for a stricter option. */
export function limited(key: string, max: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, times] of hits) if (now - times[times.length - 1] > 24 * 3_600_000 || (now - times[times.length - 1] >= windowMs && !k.startsWith("day:"))) hits.delete(k);
  return false;
}

export const visitorIp = (request: Request) => request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/** True when a browser on another website sent the request. */
export function foreignOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return Boolean(origin && host && URL.canParse(origin) && new URL(origin).host !== host);
}
