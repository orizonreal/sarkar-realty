import { company } from "@/content/company";

export const whatsappUrl = (message: string) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;

export const messages = {
  general: "Hello Monotosh, I am looking for a home in Kolkata or Pune. Please help me shortlist a project.",
  project: (name: string) => `Hello Monotosh, I am interested in ${name}. Please share more details.`,
  budget: (budget: string) =>
    `Hello Monotosh, my budget is ${budget}. I could not find a project on your website at this price. What do you suggest?`,
};
