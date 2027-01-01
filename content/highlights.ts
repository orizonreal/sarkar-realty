import { show } from "./visibility";

// Use local public paths for approved photos and logos. Enable each section in visibility.ts.
// Only confirmed entries belong here. Use YYYY-MM-DD for the inclusive last date in India.
export const offers: { project: string; details: string; lastDate: string }[] = [];
export const banks: { name: string; logo: string }[] = [];
export const reviews: { review: string; customer: string; project: string; photo: string }[] = [];
export const awards: { photo: string; name: string; givenBy: string; year: number }[] = [];
export const showAwards = show.awards && awards.length > 0;
