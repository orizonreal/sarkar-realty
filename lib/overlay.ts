/** Opens the home finder or the assistant from anywhere. Both load only at that moment. */
export type Opening =
  | { what: "find"; ready?: boolean }
  | { what: "ask"; topic?: string; project?: string };

export const EVENT = "sr:open";
export const openOverlay = (opening: Opening) => window.dispatchEvent(new CustomEvent<Opening>(EVENT, { detail: opening }));

/** Remembers a click on an "open" button made before the page's scripts have loaded. */
export const earlyClicks = `addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-open]");if(b&&!window.srReady){e.preventDefault();window.srEarly=b}var p=e.target.closest&&e.target.closest("[data-part]");if(p&&!window.srReady)p.srEarly=!p.srEarly},true)`;
