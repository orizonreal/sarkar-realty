"use client";

import { usePathname } from "next/navigation";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CalendarIcon, ChatIcon, PhoneIcon } from "@/components/icons";

const item = "flex flex-1 items-center justify-center gap-2 font-semibold min-h-[60px]";

export function BottomBar({ names }: { names: Record<string, string> }) {
  const path = usePathname();
  const project = path.startsWith("/projects/") ? names[path.split("/")[2]] : undefined;
  const visit = path === "/" || project ? "#visit" : "/contact#visit";
  return (
    <nav
      aria-label="Quick contact"
      className="bottom-bar fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] text-banyan md:hidden"
    >
      <CallLink place="bottom_bar" project={project} className={item}>
        <PhoneIcon width={20} height={20} /> Call
      </CallLink>
      <WhatsAppLink place="bottom_bar" project={project} className={`${item} border-l border-line`}>
        <ChatIcon width={20} height={20} /> WhatsApp
      </WhatsAppLink>
      {/* A plain anchor, so it also works before scripts load. */}
      <a href={visit} className={`${item} on-green bg-banyan text-white`}>
        <CalendarIcon width={20} height={20} /> Book visit
      </a>
    </nav>
  );
}
