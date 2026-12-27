"use client";

import { usePathname } from "next/navigation";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { SaraAvatar } from "@/components/SaraAvatar";
import { CalendarIcon, ChatIcon, PhoneIcon } from "@/components/icons";

export function BottomBar({ names }: { names: Record<string, string> }) {
  const path = usePathname();
  const project = path.startsWith("/projects/") ? names[path.split("/")[2]] : undefined;
  return (
    <nav aria-label="Quick contact" className="bottom-bar">
      <CallLink place="bottom_bar" project={project} className="">
        <PhoneIcon /> Call
      </CallLink>
      <WhatsAppLink place="bottom_bar" project={project} className="">
        <ChatIcon /> WhatsApp
      </WhatsAppLink>
      <button type="button" data-open="ask">
        <SaraAvatar size={28} className="-my-0.5" /> Ask Sara
      </button>
      {project ? (
        <button type="button" data-open="enquire" data-need="Site visit" data-project={project}>
          <CalendarIcon /> Book visit
        </button>
      ) : (
        // A plain anchor, so it also works before scripts load.
        <a href={path === "/" ? "#visit" : "/contact#visit"}>
          <CalendarIcon /> Book visit
        </a>
      )}
    </nav>
  );
}
