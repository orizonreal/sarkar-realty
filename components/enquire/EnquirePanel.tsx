"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { projectCards } from "@/lib/cards";
import { interestGroups } from "@/lib/interests";
import { SELL, type Source } from "@/lib/lead-options";
import type { LeadInput } from "@/lib/lead";
import { leadBudget } from "@/lib/needs";
import { needsStore } from "@/lib/needsStore";
import type { OverlayProps } from "@/components/Overlays";
import { LeadForm } from "@/components/LeadForm";
import { CloseIcon } from "@/components/icons";

/** The words at the top, for what was pressed. */
function heading(start: Partial<LeadInput>, brochure: boolean): [string, string] {
  if (brochure) return ["Ask for the brochure", "Tell us where to send it."];
  if (start.need === SELL) return ["Sell your property", "Share the details and Monotosh will call you to discuss the next steps."];
  if (start.need === "Home loan help") return ["Home loan help", "Monotosh will call you about this. Only the bank decides the loan."];
  if (start.need === "Site visit") return ["Book a visit", "Monotosh will call you about this."];
  return ["Enquire now", "Monotosh will call you about this."];
}

/** The enquiry window. It opens only when a button is pressed. */
export default function EnquirePanel({ turn, opening, onClose, project }: OverlayProps) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const startedAt = useRef(path);
  const [sent, setSent] = useState(false);
  /** Something was typed or chosen, so a press outside must not throw it away. */
  const touched = useRef(false);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, [turn]);
  // The privacy link inside opened another page
  useEffect(() => {
    if (path !== startedAt.current) dialog.current?.close();
  }, [path]);

  const enquiry = opening.what === "enquire" ? opening : { what: "enquire" as const };
  const here = projectCards.find((p) => p.slug === project)?.name;
  const known = leadBudget(needsStore.read());
  const interest = enquiry.start?.interest ?? here ?? "";
  const start: Partial<LeadInput> = {
    ...enquiry.start,
    interest,
    budget: enquiry.start?.budget ?? (known === "Not sure yet" ? "" : known),
    ...(enquiry.brochure && { message: `Please send me the brochure${interest ? ` of ${interest}` : ""}.` }),
  };
  const source: Source = enquiry.source ?? (here ? "Project page" : path === "/" ? "Home form" : path === "/contact" ? "Contact form" : "Top enquiry button");
  const [title, line] = heading(start, Boolean(enquiry.brochure));

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onInput={() => {
        touched.current = true;
      }}
      onPointerDown={(e) => {
        // A press on the dark part outside the window
        if (e.target !== dialog.current || (touched.current && !sent)) return;
        const r = dialog.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.current.close();
      }}
      aria-labelledby="enquire-title"
      className="enquire"
      data-enquire
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 id="enquire-title" className="text-[1.8125rem]">
            {title}
          </h2>
          {!sent && <p className="by">{line}</p>}
        </div>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="icon-btn -mt-1.5 -mr-2.5">
          <CloseIcon />
        </button>
      </div>
      <LeadForm source={source} fields={["name", "mobile", "need", "interest", "budget", "message"]} start={start} groups={interestGroups} onStatus={(s) => setSent(s === "sent")} />
    </dialog>
  );
}
