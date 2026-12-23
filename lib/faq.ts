import { company, reraSites } from "@/content/company";
import type { Project } from "@/content/types";
import { formatCarpet, formatPrice } from "@/lib/format";

/** Short questions answered only from the project's own facts. */
export function projectFaq(p: Project): { q: string; a: string }[] {
  const priced = p.homes.filter((h) => h.price !== null);
  const price = priced.length
    ? priced.map((h) => `${h.name} from ${formatPrice(h.price!)}`).join(", ")
    : `Homes start from ${p.approximatePrice ? "about " : ""}${formatPrice(p.startingPrice)}`;
  const faq = [
    { q: `What is the starting price at ${p.name}?`, a: `${price}. ${p.priceNote}. Ask for a complete cost sheet before you decide.` },
    {
      q: `What sizes are the homes at ${p.name}?`,
      a: `${p.homes.map((h) => `${h.name}: ${formatCarpet(h.carpet, h.about).replace(/^About/, "about")} carpet`).join(". ")}.`,
    },
  ];
  if (p.possession.length)
    faq.push({
      q: `When is possession at ${p.name}?`,
      a: `${p.possession.map((d) => `${d.label}: ${d.value}`).join(". ")}. Please check the current date on the ${reraSites[p.state].name} website.`,
    });
  faq.push({
    q: `Is Sarkar Realty the developer of ${p.name}?`,
    a: `No. The project is by ${p.developer}. Sarkar Realty is a channel partner that helps you compare, visit and book. Call ${company.phoneDisplay} to ask a question or arrange a visit.`,
  });
  return faq;
}
