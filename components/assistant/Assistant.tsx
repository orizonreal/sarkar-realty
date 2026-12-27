"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { act, answer, greeting, say, type Button, type Card, type Chat, type Reply, type Turn, type Widget } from "@/lib/assistant/reply";
import type { Reading } from "@/lib/assistant/understand";
import { projectCards } from "@/lib/cards";
import { interestGroups } from "@/lib/interests";
import { forgetNeeds, needsStore } from "@/lib/needsStore";
import { track } from "@/lib/track";
import type { OverlayProps } from "@/components/Overlays";
import { LeadForm } from "@/components/LeadForm";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { SaveButton } from "@/components/SaveButton";
import { ArrowIcon, CloseIcon, RestartIcon, SendIcon } from "@/components/icons";

interface Entry {
  id: number;
  /** What the visitor typed or pressed. Kept in this page's memory only. */
  you?: string;
  reply: Reply;
  /** The conversation after this answer, so Back can return to it. */
  chat: Chat;
}
const MAX_TEXT = 200;
const phone = "(max-width: 767px)";

function ProjectCardMini({ card, onAsk }: { card: Card; onAsk: (slug: string, label: string) => void }) {
  const p = projectCards.find((x) => x.slug === card.slug);
  if (!p) return null;
  return (
    <li className="border border-line bg-white" data-card={p.slug}>
      <div className="relative">
        <ProjectPhoto name={p.name} photo={p.photo} sizes="380px" frame={16 / 9} className="aspect-[16/9]" />
        <SaveButton slug={p.slug} name={p.name} />
      </div>
      <div className="p-4">
        <h3 className="text-[1.375rem] leading-tight">{p.name}</h3>
        <p className="mt-1 text-base leading-snug text-soft">
          {p.locality}. {p.homes}
        </p>
        <p className="price mt-2 text-lg">{p.priceText}</p>
        <p className="text-base leading-snug text-soft">{p.priceNote}</p>
        {card.why && <p className="num mt-2 text-base leading-snug">{card.why}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/projects/${p.slug}`} className="btn btn-solid min-h-11 px-4 text-base">
            View home
          </Link>
          <button type="button" className="btn btn-line min-h-11 px-4 text-base" onClick={() => onAsk(p.slug, `Ask about ${p.name}`)}>
            Ask about it
          </button>
        </div>
      </div>
    </li>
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
    <form onSubmit={submit} className="grid gap-3 border border-line bg-white p-4" aria-label="EMI estimate">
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
      <button type="submit" className="btn btn-solid min-h-11">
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
  const counter = useRef(1);
  const [modal, setModal] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [entries, setEntries] = useState<Entry[]>(() => {
    const first = greeting(project, needsStore.read());
    return [{ id: 0, reply: first.reply, chat: first.chat }];
  });
  const current = entries[entries.length - 1];

  const push = useCallback((you: string | undefined, next: Turn) => {
    needsStore.write(next.chat.needs);
    setEntries((list) => [...list, { id: counter.current++, you, reply: next.reply, chat: next.chat }]);
  }, []);
  const press = (label: string, action: string) => push(label, act({ ...current.chat, needs: { ...needsStore.read(), ...current.chat.needs } }, action));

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
    // Answers may have changed in the home finder since last time
    const chat: Chat = { ...current.chat, needs: { ...current.chat.needs, ...needsStore.read() } };
    if (opening.what === "ask" && opening.project) push(undefined, act(chat, `about:${opening.project}`));
    else if (opening.what === "ask" && opening.topic === "find") push(undefined, act(chat, "help"));
    else if (project && project !== current.chat.project) push(undefined, act(chat, `about:${project}`));
    if (!small) input.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (open) onOpen();
    else if (dialog.current?.open) dialog.current.close();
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
    if (el && last) el.scrollTo({ top: last.offsetTop - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [entries.length]);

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
    const next = say(current.chat, text);
    // Phone numbers belong in the form, so they are not repeated here
    const shown = text.replace(/\+?\d[\d\s-]{7,}\d/g, "(number)");
    if (!next.unsure || !ai) {
      if (next.unsure) track("assistant_unsure");
      return push(shown, next);
    }
    setThinking(true);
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
    } catch {}
    setThinking(false);
    push(shown, better ?? next);
  }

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

  const button = (x: Button) => {
    const cls = "chip inline-flex min-h-11 items-center px-3.5 text-left";
    if ("act" in x)
      return (
        <button key={x.label} type="button" className={cls} onClick={() => press(x.label, x.act)}>
          {x.label}
        </button>
      );
    if (x.href.startsWith("/"))
      return (
        <Link key={x.label} href={x.href} className={cls} onClick={() => modal && dialog.current?.close()}>
          {x.label}
        </Link>
      );
    const whatsapp = x.href.includes("wa.me");
    return (
      <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className={`${cls} ${whatsapp ? "border-banyan text-banyan" : ""}`} {...(whatsapp && { "data-track": "whatsapp_click", "data-place": "assistant" })}>
        {x.label}
      </a>
    );
  };
  const tool = "flex min-h-11 items-center gap-1.5 px-2 text-base font-medium text-banyan disabled:text-field";

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => e.key === "Escape" && !modal && dialog.current?.close()}
      aria-labelledby="assistant-title"
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-white p-0 open:flex md:fixed md:inset-y-0 md:right-0 md:left-auto md:z-40 md:h-full md:w-[400px] md:border-l md:border-line"
      data-assistant
    >
      <div className="flex-none border-b border-line pt-[env(safe-area-inset-top)]">
        <div className="flex items-start justify-between pt-3 pr-2 pl-5">
          <div>
            <h2 id="assistant-title" className="text-[1.375rem] leading-tight">
              Sarkar Realty Assistant
            </h2>
            <p className="mt-0.5 text-base leading-snug text-soft">Automated. Not a person.</p>
          </div>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="-mt-1 flex size-12 flex-none items-center justify-center text-banyan">
            <CloseIcon />
          </button>
        </div>
        <div className="flex gap-3 px-3 pb-1">
          <button type="button" className={tool} onClick={back} disabled={entries.length < 2}>
            <ArrowIcon back width={18} height={18} /> Back
          </button>
          <button type="button" className={tool} onClick={restart} disabled={entries.length < 2}>
            <RestartIcon width={18} height={18} /> Start again
          </button>
        </div>
      </div>

      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-mist px-4 py-5 focus-visible:outline-offset-[-3px]">
        {entries.map((entry, i) => {
          const latest = i === entries.length - 1;
          const { text, rows, cards, widget, buttons } = entry.reply;
          return (
            <div key={entry.id} data-entry className="mb-6 last:mb-0">
              {entry.you && <p className="mb-4 ml-auto w-fit max-w-[85%] bg-banyan px-4 py-2.5 leading-snug text-white">{entry.you}</p>}
              <div className="grid gap-3" data-reply>
                {text.map((line) => (
                  <p key={line} className="num leading-snug">
                    {line}
                  </p>
                ))}
                {rows && (
                  <dl className="border border-line bg-white px-4">
                    {rows.map((r) => (
                      <div key={r.label} className="border-t border-line py-2.5 leading-snug first:border-0">
                        <dt className="text-base text-soft">{r.label}</dt>
                        <dd className="num font-medium break-words">{r.value}</dd>
                        {r.detail && <dd className="num text-base text-soft">{r.detail}</dd>}
                      </div>
                    ))}
                  </dl>
                )}
                {cards && (
                  <ul className="grid gap-3">
                    {cards.map((c) => (
                      <ProjectCardMini key={c.slug} card={c} onAsk={(slug, label) => press(label, `about:${slug}`)} />
                    ))}
                  </ul>
                )}
                {widget?.kind === "emi" && latest && <EmiForm widget={widget} onCount={(action, label) => press(label, action)} />}
                {widget?.kind === "lead" && latest && (
                  <div className="border border-line bg-white p-4">
                    <LeadForm
                      key={entry.id}
                      form={`Chatbot: ${widget.brochure ? "brochure" : { visit: "visit", video: "video call", call: "callback" }[widget.meet]}`}
                      groups={interestGroups}
                      project={projectCards.find((p) => p.slug === widget.project)?.name}
                      quick={{ meet: widget.meet, brochure: widget.brochure }}
                    />
                  </div>
                )}
                {latest && buttons.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1" data-buttons>
                    {buttons.map(button)}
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
        <input id="assistant-text" ref={input} className="field" type="text" maxLength={MAX_TEXT} autoComplete="off" enterKeyHint="send" placeholder="Type your question" />
        <button type="submit" aria-label="Send" className="btn btn-solid w-14 flex-none px-0">
          <SendIcon />
        </button>
      </form>
    </dialog>
  );
}
