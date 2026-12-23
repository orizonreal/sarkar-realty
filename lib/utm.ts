const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const STORE = "sr-utm";

/** Keep the campaign tags from the landing page for this browsing session. */
export function captureUtm() {
  try {
    const params = new URLSearchParams(window.location.search);
    const found = Object.fromEntries(KEYS.flatMap((k) => (params.get(k) ? [[k, params.get(k)!.slice(0, 120)]] : [])));
    if (Object.keys(found).length) sessionStorage.setItem(STORE, JSON.stringify(found));
  } catch {}
}

export function readUtm(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? "{}");
  } catch {
    return {};
  }
}
