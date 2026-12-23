declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_EVENTS: Record<string, string> = { call_click: "Contact", whatsapp_click: "Contact", form_sent: "Lead" };

/** Sends an event name and where it happened. Never pass names, numbers or other personal data. */
export function track(event: string, data: { place?: string; project?: string } = {}) {
  window.gtag?.("event", event, data);
  if (!window.fbq) return;
  const standard = META_EVENTS[event];
  if (standard) window.fbq("track", standard, { content_name: data.project, place: data.place });
  else window.fbq("trackCustom", event, data);
}
