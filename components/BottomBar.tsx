"use client";

import { usePathname } from "next/navigation";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { AskIcon, CalendarIcon, ChatIcon, PhoneIcon } from "@/components/icons";

const item = "flex min-h-16 flex-col items-center justify-center gap-1 text-sm leading-none font-semibold";

export function BottomBar({ names }: { names: Record<string, string> }) {
  const path = usePathname();
  const project = path.startsWith("/projects/") ? names[path.split("/")[2]] : undefined;
  const visit = path === "/" || project ? "#visit" : "/contact#visit";
  return (
    <nav
      aria-label="Quick contact"
      className="bottom-bar fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 divide-x divide-line border-t border-line bg-white pb-[env(safe-area-inset-bottom)] text-banyan md:hidden"
    >
      <CallLink place="bottom_bar" project={project} className={item}>
        <PhoneIcon /> Call
      </CallLink>
      <WhatsAppLink place="bottom_bar" project={project} className={item}>
        <ChatIcon /> WhatsApp
      </WhatsAppLink>
      <button type="button" data-open="ask" className={item}>
        <AskIcon /> Ask
      </button>
      {/* A plain anchor, so it also works before scripts load. */}
      <a href={visit} className={item}>
        <CalendarIcon /> Book visit
      </a>
    </nav>
  );
}
