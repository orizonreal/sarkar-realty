import { company, reraSites } from "@/content/company";
import type { Project } from "@/content/types";
import { formatCarpet, formatPrice } from "@/lib/format";

/** For the home page. Answers use only facts that are on this site. */
export const homeFaq: { q: string; a: string }[] = [
  { q: "Are you the developer of these projects?", a: "No. Sarkar Realty is a channel partner, not the developer. We help you compare, visit and book. Each project page names its developer." },
  {
    q: "What does the starting price include?",
    a: "It differs from project to project. Some prices leave out taxes and charges, some already include GST, and parking is often extra. Read the note under each price, and ask for the complete cost sheet before you compare two projects.",
  },
  { q: "How do I check a project's RERA registration?", a: "Every project page shows its RERA number and a link to the state RERA website. Look the number up there, and check the completion date too." },
  { q: "I live abroad. Can I still talk to you?", a: "Yes. Choose Video call in the form below, or message us on WhatsApp. You can also share a shortlist with your family on WhatsApp." },
  { q: "Is my visit confirmed when I send the form?", a: "No. The form sends us your request with the date and time you would like. It is not a confirmed booking until you have agreed it with us." },
  { q: "Can you tell me if my home loan will be approved?", a: "No, only the bank decides that. The cost planner on this page gives an estimate of the EMI once you enter the rate your bank offers." },
];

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

export const faqLd = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
