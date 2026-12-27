"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { EVENT, type Opening } from "@/lib/overlay";
import { track } from "@/lib/track";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { AskIcon } from "@/components/icons";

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
type Loaded = { find?: ComponentType<OverlayProps>; ask?: ComponentType<OverlayProps> };
const load = {
  find: () => import("@/components/finder/HomeFinder"),
  ask: () => import("@/components/assistant/Assistant"),
};

const read = (el: HTMLElement): Opening =>
  el.dataset.open === "find" ? { what: "find" } : { what: "ask", topic: el.dataset.topic, project: el.dataset.project };

/**
 * Any button with data-open="find" or data-open="ask" opens the home finder or the assistant. Their code is
 * fetched only then, so pages stay light.
 */
export function Overlays({ slugs, ai }: { slugs: string[]; ai: boolean }) {
  const path = usePathname();
  const slug = path.startsWith("/projects/") ? path.split("/")[2] : undefined;
  const project = slug && slugs.includes(slug) ? slug : undefined;
  const [loaded, setLoaded] = useState<Loaded>({});
  const [open, setOpen] = useState<{ find: Opening | null; ask: Opening | null }>({ find: null, ask: null });
  const [turn, setTurn] = useState(0);
  const [problem, setProblem] = useState<"slow" | "failed" | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const start = async (o: Opening) => {
      const wait = setTimeout(() => setProblem("slow"), 350);
      try {
        const Component = (await load[o.what]()).default;
        setLoaded((l) => ({ ...l, [o.what]: Component }));
        // One window at a time
        setOpen({ find: null, ask: null, [o.what]: o });
        setTurn((t) => t + 1);
        setProblem(null);
        track(o.what === "ask" ? "assistant_open" : "finder_open", { place: window.location.pathname });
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
      opener.current = el;
      start(read(el));
    };
    const onEvent = (e: Event) => {
      opener.current = document.activeElement as HTMLElement | null;
      start((e as CustomEvent<Opening>).detail);
    };
    document.addEventListener("click", onClick);
    window.addEventListener(EVENT, onEvent);
    const w = window as unknown as { srReady?: boolean; srEarly?: HTMLElement };
    w.srReady = true;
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

  const close = (what: "find" | "ask") => {
    // Drawn at once, because a button that is still hidden cannot take the focus back
    flushSync(() => setOpen((o) => ({ ...o, [what]: null })));
    if (!opener.current?.isConnected) return;
    // The fixed buttons also stay hidden while a text box has the focus, even one in the window just closed
    (document.activeElement as HTMLElement | null)?.blur();
    opener.current.focus({ preventScroll: true });
  };
  const closeFind = () => close("find");
  const closeAsk = () => close("ask");
  const Find = loaded.find;
  const Ask = loaded.ask;

  return (
    <>
      <button type="button" data-open="ask" className={`ask-button btn btn-line fixed right-6 bottom-6 z-20 max-md:hidden ${open.ask ? "invisible" : ""}`}>
        <AskIcon /> Ask us
      </button>
      {problem && (
        <div role="status" className="fixed inset-x-0 bottom-[calc(var(--bar)+1rem)] z-40 mx-auto flex w-fit max-w-[92vw] items-center gap-4 border border-line bg-white px-5 py-3">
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
      {Find && open.find && <Find turn={turn} opening={open.find} onClose={closeFind} project={project} ai={ai} open />}
      {/* The assistant stays in memory once opened, so closing it does not lose the conversation. */}
      {Ask && <Ask turn={turn} opening={open.ask ?? { what: "ask" }} onClose={closeAsk} project={project} ai={ai} open={Boolean(open.ask)} />}
    </>
  );
}
