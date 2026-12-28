import { company } from "@/content/company";

export const whatsappUrl = (message: string) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;

export const messages = {
  general: "Hello Sarkar Realty, I am looking for a home in Kolkata or Pune. Please help me shortlist a project.",
  project: (name: string) => `Hello Sarkar Realty, I am interested in ${name}. Please share more details.`,
  needs: (needs: string) => `Hello Sarkar Realty, I am looking for a home${needs ? `: ${needs}` : ""}. What do you suggest?`,
  compare: (names: string[]) => `Hello Sarkar Realty, I am comparing ${names.join(" and ")}. Which would suit me, and what does each cost in full?`,
  invest: "Hello Sarkar Realty, I would like to discuss a property investment plan.",
  budget: (budget: string) =>
    `Hello Sarkar Realty, my budget is ${budget}. I could not find a project on your website at this price. What do you suggest?`,
};

/** Opens WhatsApp with the text ready, and lets the visitor choose who gets it. */
export const shareUrl = (message: string) => `https://wa.me/?text=${encodeURIComponent(message)}`;
