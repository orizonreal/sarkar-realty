"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import type { Source } from "@/lib/lead-options";
import { EVENT, type Opening, type Waiting } from "@/lib/overlay";
import { track } from "@/lib/track";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { AskButton } from "@/components/AskButton";
import { noWelcome } from "@/lib/welcome";

export interface OverlayProps {
  /** A new number each time it is opened, so an open window can react to a second button. */
  turn: number;
  opening: Opening;
  onClose: () => void;
  /** The project page the visitor is on, if any. */
  project?: string;
  ai: boolean;
  /** The assistant stays mounted while closed. */
  open: boolean;
}
type What = Opening["what"];
type Windows = Record<What, ComponentType<OverlayProps>>;
const load: Record<What, () => Promise<{ default: ComponentType<OverlayProps> }>> = {
  find: () => import("@/components/finder/HomeFinder"),
  ask: () => import("@/components/assistant/Assistant"),
  enquire: () => import("@/components/enquire/EnquirePanel"),
};
const events: Record<What, string> = { find: "finder_open", ask: "assistant_open", enquire: "enquiry_open" };

function read(el: HTMLElement): Opening {
  const d = el.dataset;
  if (d.open === "find") return { what: "find" };
  if (d.open === "ask") return { what: "ask", topic: d.topic, project: d.project };
  const start = { ...(d.need && { need: d.need }), ...(d.project && { interest: d.project }), ...(d.property && { propertyType: d.property }), ...(d.message && { message: d.message }) };
  return { what: "enquire", source: d.source as Source | undefined, brochure: d.brochure !== undefined, start };
}

const closed: Record<What, Opening | null> = { find: null, ask: null, enquire: null };

/**
 * Any button with data-open="enquire", "find" or "ask" opens the enquiry window, the home finder or the assistant.
 * Their code is fetched only then, so pages stay light. None of them ever opens by itself.
 */
export function Overlays({ names, ai }: { names: Record<string, string>; ai: boolean }) {
  const path = usePathname();
  const slug = path.startsWith("/projects/") ? path.split("/")[2] : undefined;
  const project = slug && names[slug] ? slug : undefined;
  const [loaded, setLoaded] = useState<Partial<Windows>>({});
  const [open, setOpen] = useState(closed);
  const [turn, setTurn] = useState(0);
  const [problem, setProblem] = useState<"slow" | "failed" | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const start = async (o: Opening) => {
      const wait = setTimeout(() => setProblem("slow"), 350);
      try {
        const Component = (await load[o.what]()).default;
        setLoaded((l) => ({ ...l, [o.what]: Component }));
        if (o.what === "ask") noWelcome();
        // One window at a time
        setOpen({ ...closed, [o.what]: o });
        setTurn((t) => t + 1);
        setProblem(null);
        track(events[o.what], { place: window.location.pathname });
      } catch {
        setProblem("failed");
      } finally {
        clearTimeout(wait);
      }
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-open]");
      if (!el) return;
      e.preventDefault();
      // Her message is gone once the chat is open, so the focus goes back to her button
      opener.current = el.closest(".welcome") ? document.querySelector<HTMLElement>(".ask-button") : el;
      start(read(el));
    };
    const onEvent = (e: Event) => {
      opener.current = document.activeElement as HTMLElement | null;
      start((e as CustomEvent<Opening>).detail);
    };
    document.addEventListener("click", onClick);
    window.addEventListener(EVENT, onEvent);
    const w = window as Waiting;
    w.srReady = true;
    if (w.srLater) {
      start(w.srLater);
      w.srLater = undefined;
    }
    if (w.srEarly) {
      opener.current = w.srEarly;
      start(read(w.srEarly));
      w.srEarly = undefined;
    }
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(EVENT, onEvent);
    };
  }, []);

  const close = (what: What) => {
    // Drawn at once, because a button that is still hidden cannot take the focus back
    flushSync(() => setOpen((o) => ({ ...o, [what]: null })));
    if (!opener.current?.isConnected) return;
    // The fixed buttons also stay hidden while a text box has the focus, even one in the window just closed
    (document.activeElement as HTMLElement | null)?.blur();
    opener.current.focus({ preventScroll: true });
  };
  const { find: Find, ask: Ask, enquire: Enquire } = loaded;

  return (
    <>
      <AskButton away={Boolean(open.ask)} project={project && names[project]} />
      {problem && (
        <div role="status" className="fixed inset-x-0 bottom-[calc(var(--bar)+1rem)] z-40 mx-auto flex w-fit max-w-[92vw] items-center gap-4 rounded-lg border border-line bg-white px-5 py-3 shadow-[0_12px_34px_rgb(8_40_26/0.2)]">
          {problem === "slow" ? (
            "Opening"
          ) : (
            <>
              This did not open. Check your connection.
              <WhatsAppLink place="overlay_failed" className="link link-row">
                WhatsApp us
              </WhatsAppLink>
            </>
          )}
        </div>
      )}
      {Find && open.find && <Find turn={turn} opening={open.find} onClose={() => close("find")} project={project} ai={ai} open />}
      {Enquire && open.enquire && <Enquire turn={turn} opening={open.enquire} onClose={() => close("enquire")} project={project} ai={ai} open />}
      {/* The assistant stays in memory once opened, so closing it does not lose the conversation. */}
      {Ask && <Ask turn={turn} opening={open.ask ?? { what: "ask" }} onClose={() => close("ask")} project={project} ai={ai} open={Boolean(open.ask)} />}
    </>
  );
}
