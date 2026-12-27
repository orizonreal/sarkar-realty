"use client";

import { useState } from "react";
import { shareUrl } from "@/lib/whatsapp";
import { track } from "@/lib/track";
import { ShareIcon } from "@/components/icons";

/** Opens the phone's own share list. Where there is none, it copies the link, or as a last way opens WhatsApp. */
export function ShareButton({ name, text }: { name: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    track("share_click", { project: name });
    if (navigator.share) {
      // Closing the list without a choice is not a problem
      await navigator.share({ title: name, text, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      window.open(shareUrl(`${text}\n${url}`), "_blank", "noopener");
    }
  };
  return (
    <>
      <button type="button" className="btn btn-line btn-s" onClick={onClick} data-share>
        <ShareIcon width={18} height={18} /> {copied ? "Link copied" : "Share"}
        <span className="sr-only"> {name}</span>
      </button>
      <span role="status" className="sr-only">
        {copied && "Link copied"}
      </span>
    </>
  );
}
