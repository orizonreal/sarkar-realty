import { show } from "./visibility";

// Use local public paths for approved photos and logos. Enable each section in visibility.ts.
// Only confirmed entries belong here. Use YYYY-MM-DD for the inclusive last date in India.
export const offers: { project: string; details: string; lastDate: string }[] = [];
export const banks: { name: string; logo: string }[] = [];
export const reviews: { review: string; customer: string; project: string; photo: string }[] = [];
export type Award = {
  name: string;
  givenBy: string;
  event: string;
  cover: string;
  category?: string;
  video?: { id: string; start?: number; end?: number; label: string };
};

export const awards: Award[] = [
  {
    name: "Merlin Sorcerer",
    givenBy: "Merlin Group",
    event: "Recognition Conclave",
    cover: "/awards/award-merlin-clear.jpg",
  },
  {
    name: "Star Performer",
    category: "Residential Sales category",
    givenBy: "Srijan Realty",
    event: "Sales Partner Awards Night",
    cover: "/awards/srijan-star.jpg",
    video: { id: "32-lOW_239Q", label: "2:00" },
  },
  {
    name: "Sales Partner Award 2021-22",
    givenBy: "Srijan Realty",
    event: "Sales Partner Awards 2021-22",
    cover: "/awards/srijan-partner.jpg",
    video: { id: "QH3SSuTYAyc", start: 90, end: 120, label: "1:30–2:00" },
  },
];
export const showAwards = show.awards && awards.length > 0;
