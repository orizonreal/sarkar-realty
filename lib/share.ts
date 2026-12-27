import type { ProjectCard } from "@/lib/cards";
import { shareUrl } from "@/lib/whatsapp";

/** A shortlist as a WhatsApp message, with a link that opens the same comparison. */
export function shareShortlist(homes: ProjectCard[]) {
  const link = `${window.location.origin}/compare?homes=${homes.map((h) => h.slug).join(",")}`;
  return shareUrl(["Homes I am looking at:", ...homes.map((h) => `${h.name}, ${h.locality}. ${h.homes}. ${h.priceText} (${h.priceNote.charAt(0).toLowerCase()}${h.priceNote.slice(1)})`), "", `Compare them: ${link}`].join("\n"));
}
