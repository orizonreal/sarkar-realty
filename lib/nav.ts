import { BANDS } from "@/lib/budget";
import { showAwards } from "@/content/highlights";

export interface MenuGroup {
  title: string;
  links: { href: string; label: string }[];
}

/** The six menus at the top of every page. Each link opens a page, a part of a page, or a filtered list of homes. */
export const menus: { label: string; groups: MenuGroup[] }[] = [
  {
    label: "Buy",
    groups: [
      {
        title: "By type",
        links: [
          { href: "/projects?type=flat", label: "Flats" },
          { href: "/projects?type=bungalow", label: "Bungalows" },
          { href: "/projects?budget=150", label: "Premium homes" },
          { href: "/projects", label: "All projects" },
        ],
      },
      { title: "By bedrooms", links: ["2", "3", "4"].map((n) => ({ href: `/projects?homes=${n}`, label: `${n} BHK` })) },
      { title: "By budget", links: BANDS.map((b) => ({ href: `/projects?budget=${b.id}`, label: b.label })) },
    ],
  },
  {
    label: "Areas",
    groups: [
      {
        title: "Kolkata",
        links: [
          { href: "/areas/north-kolkata", label: "North Kolkata" },
          { href: "/areas/south-kolkata", label: "South Kolkata" },
          { href: "/areas/sector-v", label: "Near Sector V" },
        ],
      },
      { title: "Pune", links: [{ href: "/areas/pune", label: "Hadapsar" }] },
    ],
  },
  {
    label: "Sell",
    groups: [
      {
        title: "Your property",
        links: [
          { href: "/sell?property=apartment", label: "Sell an apartment" },
          { href: "/sell?property=house", label: "Sell a house or villa" },
          { href: "/sell?property=plot", label: "Sell a plot" },
          { href: "/sell?property=shop", label: "Sell a shop or office" },
        ],
      },
      {
        title: "Seller help",
        links: [
          { href: "/sell#how", label: "How selling works" },
          { href: "/sell#documents", label: "Documents to keep ready" },
        ],
      },
    ],
  },
  {
    label: "Tools",
    groups: [
      {
        title: "Calculators",
        links: [
          { href: "/#cost", label: "EMI and full cost" },
          { href: "/#afford", label: "What can I afford?" },
          { href: "/#converter", label: "Area converter" },
        ],
      },
      {
        title: "Decide",
        links: [
          { href: "/compare", label: "Compare homes" },
          { href: "/saved", label: "Saved homes" },
          { href: "/buyers-guide#checklist", label: "42-point checklist" },
        ],
      },
    ],
  },
  {
    label: "Guides",
    groups: [
      {
        title: "Property basics",
        links: [
          { href: "/guides/rera-registration", label: "RERA registration" },
          { href: "/guides/carpet-and-built-up-area", label: "Carpet and built-up area" },
          { href: "/guides/stamp-duty-and-registration", label: "Stamp duty and registration" },
          { href: "/guides/gst-on-homes", label: "GST on homes" },
        ],
      },
      {
        title: "For you",
        links: [
          { href: "/guides/buying-from-abroad", label: "Buying from abroad" },
          { href: "/guides/first-time-buyers", label: "First-time buyers" },
          { href: "/guides/investment", label: "Investment" },
        ],
      },
    ],
  },
  {
    label: "About",
    groups: [
      {
        title: "Sarkar Realty",
        links: [
          { href: "/about", label: "Meet our founder" },
          ...(showAwards ? [{ href: "/awards", label: "Awards" }] : []),
          { href: "/services", label: "Our services" },
          { href: "/contact", label: "Contact and office" },
        ],
      },
    ],
  },
];

export const footerLinks = [
  ...(showAwards ? [{ href: "/awards", label: "Awards" }] : []),
  { href: "/sell", label: "Sell property" },
  { href: "/compare", label: "Compare homes" },
  { href: "/services", label: "Services" },
  { href: "/buyers-guide", label: "Buyer's guide" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];
