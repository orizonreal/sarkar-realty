"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Sara } from "@/lib/assistant/sara";
import { noWelcome, welcomed, welcomeFor, type Welcome } from "@/lib/welcome";
import { CloseIcon } from "@/components/icons";
import { SaraAvatar } from "@/components/SaraAvatar";

// Not "label": its words and its field are found by themselves, and the rest of its row is empty
const CONTROLS = "a, button, input, select, textarea, summary, [role=button]";
/** Space kept free around the button. */
const GAP = 6;

/**
 * Is there any text, price or control of the page in this part of the screen? Plain space does not count, and
 * neither do pictures, also when a picture opens something. The words on a picture do.
 */
function covers(button: HTMLElement, left: number, top: number, right: number, bottom: number) {
  const seen = new Set<Element>();
  for (let y = top; ; y = Math.min(y + 9, bottom)) {
    for (let x = left; ; x = Math.min(x + 9, right)) {
      for (const el of document.elementsFromPoint(x, y)) if (!button.contains(el) && !el.closest(".welcome")) seen.add(el);
      if (x >= right) break;
    }
    if (y >= bottom) break;
  }
  const range = document.createRange();
  const touches = (r: DOMRect) => r.right > left && r.left < right && r.bottom > top && r.top < bottom;
  for (const el of seen) {
    // Its own box, not the click area that some links stretch over a whole card
    const control = el.closest(CONTROLS);
    if (control && !control.querySelector("img") && [...control.getClientRects()].some(touches)) return true;
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
      range.selectNodeContents(node);
      if ([...range.getClientRects()].some(touches)) return true;
    }
  }
  return false;
}

/** Fetched only when Sara's box becomes a form. */
const LeadForm = dynamic(() => import("@/components/LeadForm").then((m) => m.LeadForm), { ssr: false });
const WAIT = 3_000;
const FORM = 8_000;
/** On phones the message waits this long for the visitor to scroll past the search box. Then it closes until they do. */
const STAY = 15_000;
/** The thank-you words stay this long. */
const THANKS = 8_000;
/** These pages have their own form in view. */
const QUIET = ["/sell", "/contact"];
/** Is a window, the menu or the keyboard open? Then her box steps aside, and keeps what was typed in it. Scrolling does not matter. */
const busy = () =>
  document.querySelector("dialog[open], #site-menu:popover-open, #site-menu details[open]") !== null ||
  Boolean(document.activeElement?.matches("input, select, textarea") && !document.activeElement.closest(".welcome"));

/**
 * "Ask Sara". On phones her round picture stands above the bottom bar, always in the same place (see globals.css).
 * On larger screens: only her picture while the page scrolls, the full label when it stops. There it never lies on
 * text, prices or buttons: the label only opens over free space, and where even the picture has no room in the corner,
 * it stops higher up, at the first free place.
 */
export function AskButton({ away, project }: { away: boolean; project?: string }) {
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState<"label" | "icon">("icon");
  // Out of sight until it has found its place, a moment after the page starts
  const [hidden, setHidden] = useState(true);
  const look = useRef<() => void>(() => {});
  /** While her message shows, she stays in the corner and does not change. */
  const held = useRef(false);
  const hold = useRef<() => void>(() => {});
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<"hello" | "form">("hello");
  const [aside, setAside] = useState(false);
  /** When this box itself has sent an enquiry. */
  const sent = useRef(0);
  const stage = useRef<HTMLSpanElement>(null);
  const [message, setMessage] = useState<(Welcome & { path: string }) | null>(null);
  const [hover, setHover] = useState(false);
  const shown = message?.path === path && !away ? message : null;
  const moving = Boolean(shown && step === "hello" && !aside) || (hover && !away);

  // Her box: a message after 3 seconds, and a small form after 8, until it is closed or sent
  useEffect(() => {
    if (welcomed() || QUIET.includes(path)) return;
    const from = performance.now();
    const small = matchMedia("(max-width: 47.5rem)");
    let at: "none" | "hello" | "form" | "waiting" = "none";
    let since = 0;
    sent.current = 0;
    const close = () => {
      setMessage(null);
      if (!held.current) return;
      held.current = false;
      look.current();
    };
    const end = () => {
      clearInterval(timer);
      close();
    };
    const open = (next: "hello" | "form") => {
      if (at !== "hello") hold.current();
      if (at === "none") since = performance.now();
      at = next;
      setStep(next);
      setMessage({ ...welcomeFor(path, project), path });
    };
    const timer = setInterval(() => {
      const now = performance.now();
      if (sent.current ? now - sent.current > THANKS : welcomed()) return end();
      const covered = busy();
      setAside(covered);
      if (covered || document.hidden) return;
      if (at === "none") {
        if (now - from >= WAIT) open("hello");
        return;
      }
      if (at === "form") return;
      const search = document.querySelector(".finder");
      const past = !small.matches || !search || search.getBoundingClientRect().bottom < 0;
      if (now - since >= FORM - WAIT && past) open("form");
      else if (at === "hello" && now - since >= STAY) {
        at = "waiting";
        close();
      }
    }, 250);
    return end;
  }, [path, project]);

  // The keyboard of a phone covers the bottom of the screen, so the form stands above it
  const formOpen = Boolean(shown) && step === "form";
  useEffect(() => {
    const vv = window.visualViewport;
    if (!formOpen || !vv) return;
    const fit = () => {
      box.current?.style.setProperty("--kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [formOpen]);

  // Her videos are fetched only now, and never for visitors who asked for less motion
  useEffect(() => {
    if (!moving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let sara: Sara | undefined;
    let gone = false;
    let smile = 0;
    import("@/lib/assistant/sara").then((m) => {
      if (gone) return;
      sara = m.createSara(stage.current!);
      sara.open(true);
      smile = window.setTimeout(() => sara?.feel("happy", true), 3_500);
    }, () => {});
    return () => {
      gone = true;
      clearTimeout(smile);
      sara?.destroy();
    };
  }, [moving]);

  useEffect(() => {
    const el = button.current!;
    let stop = 0;
    let frame = 0;
    let width: { icon: number; label: number } | null = null;
    let lift = 0; // how far above the corner it stands
    const measure = () => {
      const was = el.dataset.size!;
      const of = (size: string) => {
        el.dataset.size = size;
        return el.offsetWidth;
      };
      const found = { icon: of("icon"), label: of("label") };
      el.dataset.size = was;
      return found;
    };
    // On phones it keeps its place. While the assistant is open it is out of sight.
    const phone = window.matchMedia("(max-width: 47.5rem)");
    const idle = () => phone.matches || held.current || el.dataset.away !== undefined;
    const free = (size: "icon" | "label", at: number) => {
      width ??= measure();
      const r = el.getBoundingClientRect();
      const left = r.right - width[size] - (size === "label" ? GAP : 0);
      const up = at - lift;
      return !covers(el, left, r.top - up - GAP, Math.min(r.right, document.documentElement.clientWidth) - 1, Math.min(r.bottom - up + GAP, window.innerHeight - 1));
    };
    const show = (size: "icon" | "label", at: number) => {
      lift = at;
      // On the page, because her message stands above her
      document.documentElement.style.setProperty("--lift", `${at}px`);
      setSize(size);
      setHidden(false);
    };
    hold.current = () => {
      show(el.dataset.size as "icon" | "label", 0);
      held.current = true;
    };
    // Someone who has reached it with the keyboard must still see it
    const focused = () => document.activeElement === el;
    const settle = () => {
      if (idle()) return;
      if (free("label", 0)) return show("label", 0);
      for (let at = 0; at < window.innerHeight * 0.7; at += 14) if (free("icon", at)) return show("icon", at);
      setSize("icon");
      setHidden(!focused());
    };
    const later = (ms: number) => {
      clearTimeout(stop);
      stop = window.setTimeout(settle, ms);
    };
    const onScroll = () => {
      if (held.current) return;
      el.dataset.size = "icon"; // at once, without waiting for React
      setSize("icon");
      later(220);
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        if (!idle()) setHidden(!focused() && !free("icon", lift));
      });
    };
    const onResize = () => {
      width = null;
      onScroll();
    };
    // Something on the page opened, closed or loaded under the button
    const grown = new ResizeObserver(() => later(120));
    grown.observe(document.body);
    const onClick = () => later(320);
    const onClose = () => later(0);
    look.current = onClose;
    // Captured, so a row that is swiped sideways counts too
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("click", onClick);
    // Any window over the page: the home finder, the pictures
    document.addEventListener("close", onClose, true);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => {
      width = null;
      later(0);
    });
    return () => {
      clearTimeout(stop);
      cancelAnimationFrame(frame);
      grown.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("click", onClick);
      document.removeEventListener("close", onClose, true);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (!away) look.current();
  }, [away]);

  return (
    <>
      {shown && (
        <div ref={box} className="welcome" data-step={step} data-aside={aside || undefined}>
          {step === "hello" ? (
            <button type="button" data-open="ask" data-topic={shown.act && `welcome:${shown.act}`} className="welcome-text">
              <b>{shown.title}</b>
              <span>{shown.text}</span>
              <small>Sara, automated assistant</small>
            </button>
          ) : (
            <div className="welcome-form">
              <LeadForm
                source="Sara popup"
                look="pairs"
                fields={["name", "mobile", "lookingFor", "area"]}
                known={{ need: "Call back", interest: project ?? "" }}
                submit="Call me back"
                onStatus={(s) => {
                  if (s === "sent") sent.current = performance.now();
                }}
              >
                <p className="welcome-title">
                  <b>Looking for a home?</b> Our team will call you back.
                  <small>Sara, automated assistant</small>
                </p>
              </LeadForm>
            </div>
          )}
          <button type="button" aria-label="Close this message" className="welcome-close" onClick={() => {
              noWelcome();
              setMessage(null);
            }}>
            <CloseIcon width={16} height={16} />
          </button>
        </div>
      )}
      <button
        ref={button}
        type="button"
        data-open="ask"
        data-size={size}
        data-hidden={hidden || undefined}
        data-away={away || undefined}
        data-ring={shown && step === "hello" && !aside ? "" : undefined}
        className="ask-button"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        <SaraAvatar size={54} />
        <span ref={stage} aria-hidden="true" className="ask-face" /> <span>Ask Sara</span>
      </button>
    </>
  );
}
