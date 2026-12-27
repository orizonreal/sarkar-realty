import type { LeadInput } from "@/lib/lead";
import type { Source } from "@/lib/lead-options";

/** Opens the enquiry window, the home finder or the assistant from anywhere. Each loads only at that moment. */
export type Opening =
  | { what: "find"; ready?: boolean }
  | { what: "ask"; topic?: string; project?: string }
  /** `start` fills in the form. Everything can still be changed. */
  | { what: "enquire"; source?: Source; start?: Partial<LeadInput>; brochure?: boolean };

export const EVENT = "sr:open";
/** What waits until the page can open a window: a click on a button, or a request made by the address. */
export type Waiting = Window & { srReady?: boolean; srEarly?: HTMLElement; srLater?: Opening };
export function openOverlay(opening: Opening) {
  if (!(window as Waiting).srReady) (window as Waiting).srLater = opening;
  else window.dispatchEvent(new CustomEvent<Opening>(EVENT, { detail: opening }));
}

/** Remembers a click on an "open" button made before the page's scripts have loaded. */
export const earlyClicks = `addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-open]");if(b&&!window.srReady){e.preventDefault();window.srEarly=b}},true)`;
