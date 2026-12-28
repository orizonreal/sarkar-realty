"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useRef, useState, type FormEvent, type ReactNode } from "react";
import { act, answer, greeting, say, type Button, type Card, type Chat, type Reply, type Turn, type Widget } from "@/lib/assistant/reply";
import { createSara, saraFile, type Sara } from "@/lib/assistant/sara";
import { understand, type Reading } from "@/lib/assistant/understand";
import { projectCards } from "@/lib/cards";
import { keepPrices } from "@/lib/format";
import { SELL } from "@/lib/lead-options";
import { forgetNeeds, needsStore } from "@/lib/needsStore";
import { track } from "@/lib/track";
import type { OverlayProps } from "@/components/Overlays";
import { LeadForm } from "@/components/LeadForm";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { SaraAvatar } from "@/components/SaraAvatar";
import { ArrowIcon, CalculatorIcon, CalendarIcon, ChatIcon, CloseIcon, HouseIcon, RestartIcon, RupeeIcon, SendIcon } from "@/components/icons";

interface Entry {
  id: number;
  /** What the visitor typed or pressed. Kept in this page's memory only. */
  you?: string;
  reply: Reply;
  /** The conversation after this answer, so Back can return to it. */
  chat: Chat;
}
const MAX_TEXT = 200;
const phone = "(max-width: 760px)";

const icons = { home: HouseIcon, price: RupeeIcon, loan: CalculatorIcon, visit: CalendarIcon };
const panel = "rounded-[16px] border border-line bg-white";

function HomeCardMini({ card, onAsk }: { card: Card; onAsk: (slug: string, label: string) => void }) {
  const p = projectCards.find((x) => x.slug === card.slug);
  if (!p) return null;
  return (
    <li className={`${panel} flex w-[min(248px,84%)] flex-col overflow-hidden`} data-card={p.slug}>
      <ProjectPhoto name={p.name} photo={p.photo} sizes="248px" frame={16 / 9} className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="text-[1.3125rem] leading-tight">{p.name}</h3>
        <p className="mt-0.5 text-base leading-snug text-soft">{p.locality}</p>
        <p className="num mt-2 text-lg font-bold">{p.priceText}</p>
        <p className="text-base leading-snug text-soft">{p.priceNote}</p>
        {card.why && <p className="num mt-2 text-base leading-snug">{keepPrices(card.why)}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <Link href={`/projects/${p.slug}`} className="btn btn-s flex-1 px-3 whitespace-nowrap">
            View home
          </Link>
          <button type="button" className="btn btn-line btn-s flex-1 px-3 whitespace-nowrap" onClick={() => onAsk(p.slug, `Ask about ${p.name}`)}>
            Ask about it
          </button>
        </div>
      </div>
    </li>
  );
}

/** Up to three homes side by side. Swiped on phones, with arrows for a mouse. */
function HomeRow({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const move = (by: number) => row.current?.scrollBy({ left: by * 260, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <div>
      <ul ref={row} aria-label={label} className="swipe -mx-4 scroll-px-4 gap-3 px-4">
        {children}
      </ul>
      {count > 1 && (
        <div className="mt-2 flex justify-end gap-1 max-md:hidden">
          {[-1, 1].map((by) => (
            <button key={by} type="button" aria-label={by < 0 ? "Previous home" : "Next home"} className="flex size-11 items-center justify-center rounded-full text-banyan hover:bg-mist" onClick={() => move(by)}>
              <ArrowIcon back={by < 0} width={20} height={20} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function EmiForm({ widget, onCount }: { widget: Extract<Widget, { kind: "emi" }>; onCount: (action: string, label: string) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").replace(/[^\d.]/g, "");
    const lakh = Number(value("loan"));
    if (!lakh || value("rate") === "" || !Number(value("years"))) {
      e.currentTarget.querySelector<HTMLInputElement>("input:placeholder-shown")?.focus();
      return;
    }
    onCount(`emi:${Math.round(lakh * 100_000)}:${value("rate")}:${value("years")}`, `₹${value("loan")} lakh at ${value("rate")}% for ${value("years")} years`);
  };
  return (
    <form onSubmit={submit} className={`${panel} grid gap-3 p-4`} aria-label="EMI estimate">
      <div className="grid grid-cols-3 gap-2">
        {[
          { name: "loan", label: "Loan, ₹ lakh", start: widget.amount ? String(widget.amount / 100_000) : "" },
          { name: "rate", label: "Interest %", start: widget.rate === undefined ? "" : String(widget.rate) },
          { name: "years", label: "Years", start: widget.years ? String(widget.years) : "" },
        ].map((f) => (
          <label key={f.name} className="min-w-0 text-base leading-tight">
            <span className="mb-1 block">{f.label}</span>
            <input name={f.name} inputMode="decimal" autoComplete="off" defaultValue={f.start} placeholder=" " maxLength={6} className="field num px-3" />
          </label>
        ))}
      </div>
      <button type="submit" className="btn">
        Estimate the EMI
      </button>
    </form>
  );
}

export default function Assistant({ turn, open, opening, onClose, project, ai }: OverlayProps) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const counter = useRef(1);
  /** Where the conversation is scrolling to, and until when. */
  const moving = useRef({ top: 0, until: 0 });
  const stage = useRef<HTMLSpanElement>(null);
  const sara = useRef<Sara | null>(null);
  /** Expressions that belong to one moment only: her first question, and the first matching homes. */
  const once = useRef(new Set<string>());
  const [modal, setModal] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [entries, setEntries] = useState<Entry[]>(() => {
    const first = greeting(project, needsStore.read());
    // Opened from her welcome message: her first words are about the same thing
    if (opening.what === "ask" && opening.topic?.startsWith("welcome:")) {
      const next = act(first.chat, opening.topic.slice(8));
      return [{ id: 0, reply: { ...next.reply, text: ["Hello, I am Sara, Sarkar Realty's automated assistant.", ...next.reply.text] }, chat: next.chat }];
    }
    return [{ id: 0, reply: first.reply, chat: first.chat }];
  });
  const current = entries[entries.length - 1];

  // Before the effect that opens the window, so she is there when it does
  useEffect(() => {
    sara.current = createSara(stage.current!);
    return () => sara.current?.destroy();
  }, []);

  /** Her offer to have the team call: "shown" once it was made, "sent" when it is no longer needed. */
  const offer = useRef<"no" | "shown" | "sent">("no");
  const questions = entries.filter((e) => e.you).length;
  /** After her third answer. Later only when a price is asked for: a visit, a brochure or a call opens the form itself. */
  const withOffer = (next: Turn, price: boolean): Turn => {
    const { widget } = next.reply;
    if (widget?.kind === "lead" && offer.current === "no") offer.current = "shown";
    if (widget || next.chat.asking || offer.current === "sent" || !(offer.current === "no" ? questions >= 2 : price)) return next;
    offer.current = "shown";
    return { ...next, reply: { ...next.reply, invite: true } };
  };

  const push = useCallback((you: string | undefined, next: Turn) => {
    needsStore.write(next.chat.needs);
    const { mood } = next;
    if (mood && !once.current.has(mood)) {
      if (mood === "curious" || mood === "happy") once.current.add(mood);
      sara.current?.feel(mood);
    }
    setEntries((list) => [...list, { id: counter.current++, you, reply: next.reply, chat: next.chat }]);
  }, []);
  const press = (label: string, action: string) => push(label, withOffer(act({ ...current.chat, needs: { ...needsStore.read(), ...current.chat.needs } }, action), /^price/.test(action)));

  // Each time it is opened: pick up what the button asked for
  const onOpen = useEffectEvent(() => {
    const el = dialog.current;
    if (!el || !open) return;
    const small = window.matchMedia(phone).matches;
    if (!el.open) {
      if (small) el.showModal();
      else el.show();
    }
    setModal(small);
    sara.current?.open(true);
    // Answers may have changed in the home finder since last time
    const chat: Chat = { ...current.chat, needs: { ...current.chat.needs, ...needsStore.read() } };
    if (opening.what === "ask" && opening.project) push(undefined, act(chat, `about:${opening.project}`));
    else if (opening.what === "ask" && opening.topic === "find") push(undefined, act(chat, "help"));
    else if (opening.what === "ask" && opening.topic?.startsWith("area:")) push(undefined, act(chat, opening.topic));
    else if (project && project !== current.chat.project) push(undefined, act(chat, `about:${project}`));
    // Phones: her name, so that no keyboard opens and no button is outlined
    (small ? title : input).current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (open) return onOpen();
    sara.current?.open(false);
    if (dialog.current?.open) dialog.current.close();
  }, [turn, open]);

  // A link inside the chat opened another page. On a phone, show it. On a large screen the panel can stay.
  const onNavigate = useEffectEvent(() => {
    if (modal && open) dialog.current?.close();
  });
  const lastPath = useRef(path);
  useEffect(() => {
    if (lastPath.current !== path) {
      lastPath.current = path;
      onNavigate();
    }
  }, [path]);

  // Keep the newest answer in view
  useEffect(() => {
    if (entries.length < 2) return;
    const el = log.current;
    const last = el?.querySelector<HTMLElement>("[data-entry]:last-of-type");
    // The button that was pressed is gone. Keep the keyboard and screen readers inside the conversation.
    if (el && !dialog.current?.contains(document.activeElement)) el.focus({ preventScroll: true });
    if (el && last) {
      const top = last.offsetTop - 12;
      moving.current = { top, until: performance.now() + 900 };
      el.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [entries.length]);

  // When the keyboard opens, the newest words must not disappear behind it
  useEffect(() => {
    const el = log.current!;
    let height = el.clientHeight;
    const watch = new ResizeObserver(() => {
      // On the way to a new reply (the header may have grown): go on to it. Otherwise keep the last words in view.
      if (performance.now() < moving.current.until) el.scrollTo({ top: moving.current.top, behavior: "auto" });
      else if (height && el.clientHeight < height) el.scrollTop += height - el.clientHeight;
      height = el.clientHeight;
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // iPhones do not shrink the page for the keyboard, so the window is fitted to the part that is still visible.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = dialog.current;
    if (!open || !modal || !vv || !el) return;
    const fit = () => {
      el.style.height = `${vv.height}px`;
      el.style.top = `${vv.offsetTop}px`;
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      el.style.height = "";
      el.style.top = "";
    };
  }, [open, modal]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const field = input.current;
    const text = field?.value.trim().slice(0, MAX_TEXT);
    if (!field || !text || thinking) return;
    field.value = "";
    const price = understand(text).intent === "price";
    const next = say(current.chat, text);
    // Phone numbers belong in the form, so they are not repeated here
    const shown = text.replace(/\+?\d[\d\s-]{7,}\d/g, "(number)");
    if (!next.unsure || !ai) {
      if (next.unsure) track("assistant_unsure");
      return push(shown, withOffer(next, price));
    }
    setThinking(true);
    const slow = setTimeout(() => sara.current?.feel("thinking"), 1000);
    let better: Turn | null = null;
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = (await res.json()) as { ok?: boolean; reading?: Reading };
      if (res.ok && body.ok && body.reading) better = answer(current.chat, body.reading, text);
    } catch {
      sara.current?.feel("caring", true);
    }
    clearTimeout(slow);
    setThinking(false);
    push(shown, withOffer(better ?? next, price));
  }

  const sending = useRef(0);
  const onLead = (status: "sending" | "sent" | "failed") => {
    clearTimeout(sending.current);
    if (status === "sent") offer.current = "sent";
    if (status === "sending") sending.current = window.setTimeout(() => sara.current?.feel("thinking"), 1000);
    else sara.current?.feel(status === "sent" ? "happy" : "caring", true);
  };

  const restart = () => {
    forgetNeeds();
    const first = greeting(project);
    setEntries([{ id: counter.current++, reply: first.reply, chat: first.chat }]);
    log.current?.scrollTo({ top: 0 });
  };
  const back = () => {
    needsStore.write(entries[entries.length - 2].chat.needs);
    setEntries((list) => list.slice(0, -1));
  };

  const active = () => sara.current?.active();
  const isWhatsApp = (x: Button): x is { label: string; href: string } => "href" in x && x.href.includes("wa.me");
  const choice = (x: Button) => {
    if ("act" in x) {
      const Icon = x.icon && icons[x.icon];
      return (
        <button
          key={x.label}
          type="button"
          className={Icon ? "chip flex min-h-[76px] flex-col items-start justify-between gap-2 rounded-[16px]! px-3.5 py-3 text-left" : "chip inline-flex min-h-11 items-center px-4 text-left"}
          onClick={() => press(x.label, x.act)}
        >
          {Icon && <Icon width={24} height={24} />}
          {x.label}
        </button>
      );
    }
    const cls = "chip inline-flex min-h-11 items-center px-4 text-left";
    if (x.href.startsWith("/"))
      return (
        <Link key={x.label} href={x.href} className={cls} onClick={() => modal && dialog.current?.close()}>
          {x.label}
        </Link>
      );
    return (
      <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {x.label}
      </a>
    );
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => {
        active();
        if (e.key === "Escape" && !modal) dialog.current?.close();
      }}
      onPointerDown={active}
      onInput={active}
      aria-labelledby="assistant-title"
      aria-describedby="assistant-note"
      className="chat"
      data-assistant
    >
      <div className="chat-head on-green" data-started={entries.length > 1 || undefined}>
        <span aria-hidden="true" className="chat-face" data-sara>
          {/* Her still picture is there from the first moment. The clips are laid over it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={saraFile("idle", "still")} alt="" width={96} height={96} />
          <span ref={stage} />
        </span>
        <h2 id="assistant-title" ref={title} tabIndex={-1} className="chat-name outline-none">
          Sara
        </h2>
        <p id="assistant-note" className="chat-note">
          Sarkar Realty automated assistant
        </p>
        {entries.length > 1 && (
          <div className="chat-tools">
            <button type="button" onClick={back}>
              <ArrowIcon back width={18} height={18} /> <span>Back</span>
            </button>
            <button type="button" onClick={restart}>
              <RestartIcon width={18} height={18} /> <span>Start again</span>
            </button>
          </div>
        )}
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="chat-close">
          <CloseIcon />
        </button>
      </div>

      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} onScroll={active} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-offset-[-3px]">
        {entries.map((entry, i) => {
          const latest = i === entries.length - 1;
          const { text, rows, cards, widget, invite, buttons } = entry.reply;
          const main = buttons.filter((x) => "act" in x && x.icon);
          const enquiry = buttons.find((x): x is { label: string; act: string } => "act" in x && x.act.startsWith("enquire"));
          const more = buttons.filter((x) => !isWhatsApp(x) && !main.includes(x) && x !== enquiry);
          const whatsapp = buttons.find(isWhatsApp);
          return (
            <div key={entry.id} data-entry className="mb-6 last:mb-0">
              {entry.you && (
                <p className="mb-5 ml-auto w-fit max-w-[82%] rounded-[20px] rounded-br-[6px] bg-banyan px-4 py-2.5 leading-snug text-white">
                  <span className="sr-only">You: </span>
                  {entry.you}
                </p>
              )}
              <div className="grid gap-3" data-reply>
                <div className="flex items-end gap-2">
                  <SaraAvatar size={28} />
                  <div className="grid max-w-[86%] gap-1.5 rounded-[20px] rounded-bl-[6px] bg-mist px-4 py-2.5">
                    <span className="sr-only">Sara: </span>
                    {text.map((line) => (
                      <p key={line} className="num leading-snug">
                        {keepPrices(line)}
                      </p>
                    ))}
                  </div>
                </div>
                {rows && (
                  <dl className={`${panel} overflow-hidden`}>
                    {rows.map((r) => (
                      <div key={r.label} className={`relative border-t border-line px-4 py-2.5 leading-snug first:border-0 ${r.act && latest ? "pr-10 hover:bg-mist" : ""}`}>
                        <dt className="text-base text-soft">
                          {r.act && latest ? (
                            <button type="button" className="text-left after:absolute after:inset-0" onClick={() => press(r.label, r.act!)}>
                              {r.label}
                            </button>
                          ) : (
                            r.label
                          )}
                        </dt>
                        <dd className="num font-medium break-words">{r.value}</dd>
                        {r.detail && <dd className="num text-base text-soft">{keepPrices(r.detail)}</dd>}
                        {r.act && latest && (
                          <dd aria-hidden="true" className="absolute top-1/2 right-3 -translate-y-1/2 text-banyan">
                            <ArrowIcon width={18} height={18} />
                          </dd>
                        )}
                      </div>
                    ))}
                  </dl>
                )}
                {cards && (
                  <HomeRow label="Homes" count={cards.length}>
                    {cards.map((c) => (
                      <HomeCardMini key={c.slug} card={c} onAsk={(slug, label) => press(label, `know:${slug}`)} />
                    ))}
                  </HomeRow>
                )}
                {widget?.kind === "emi" && latest && <EmiForm widget={widget} onCount={(action, label) => press(label, action)} />}
                {widget?.kind === "lead" && latest && (
                  <div className={`${panel} p-4`} data-chat-form>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <p className="num text-base leading-snug font-semibold">{[widget.known.interest || widget.known.need, widget.known.homeSize, widget.known.budget].filter(Boolean).join(", ")}</p>
                      <button type="button" className="more -my-2.5 flex-none" onClick={() => press("Not now", "later")}>
                        Not now
                      </button>
                    </div>
                    <LeadForm
                      key={entry.id}
                      source="Sara chat"
                      look={widget.known.need === SELL ? "stack" : "pairs"}
                      fields={widget.known.need === SELL ? ["name", "mobile", "propertyType", "locality"] : ["name", "mobile", "lookingFor", "area"]}
                      known={widget.known}
                      start={widget.start}
                      onStatus={onLead}
                    />
                  </div>
                )}
                {invite && latest && (
                  <div className={`${panel} p-4`} data-invite>
                    <p className="font-semibold">Shall our team call you?</p>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      <button type="button" className="btn btn-s" onClick={() => press("Send my enquiry", entry.chat.project ? `enquire:${entry.chat.project}` : "enquire")}>
                        Send my enquiry
                      </button>
                      <button type="button" className="btn btn-line btn-s" onClick={() => press("Not now, keep chatting", "later")}>
                        Not now, keep chatting
                      </button>
                    </div>
                  </div>
                )}
                {latest && (
                  <div className="grid gap-2 pt-1" data-buttons>
                    {main.length > 0 && <div className="grid grid-cols-2 gap-2.5">{main.map(choice)}</div>}
                    {more.length > 0 && <div className="flex flex-wrap gap-2">{more.map(choice)}</div>}
                    {enquiry && !invite && (
                      <button type="button" className="btn btn-s justify-self-start" onClick={() => press(enquiry.label, enquiry.act)}>
                        {enquiry.label}
                      </button>
                    )}
                    {whatsapp && (
                      <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2 justify-self-start" data-track="whatsapp_click" data-place="assistant">
                        <ChatIcon width={20} height={20} className="flex-none" /> {whatsapp.label}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {thinking && (
          <p role="status" className="mt-5 text-soft">
            One moment
          </p>
        )}
      </div>

      <form onSubmit={send} className="flex flex-none gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" aria-label="Ask a question">
        <label htmlFor="assistant-text" className="sr-only">
          Type your question
        </label>
        <input id="assistant-text" ref={input} className="field chat-text" type="text" maxLength={MAX_TEXT} autoComplete="off" enterKeyHint="send" placeholder="Type your question" />
        <button type="submit" aria-label="Send" className="flex size-[50px] flex-none items-center justify-center rounded-full bg-banyan text-white hover:bg-banyan-deep">
          <SendIcon />
        </button>
      </form>
    </dialog>
  );
}
