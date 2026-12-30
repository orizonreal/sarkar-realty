export interface Service {
  id: string;
  name: string;
  art: string;
  /** The art is cut on its left and right sides, so it must run from edge to edge. */
  artTouchesSides?: boolean;
  text: string;
  points: string[];
  link: { href: string; label: string };
}

/** Written from the company profile. Do not add promises (times, dates, "always", "every") that the client has not given. */
export const services: Service[] = [
  {
    id: "residential",
    name: "Residential property advisory",
    art: "premium/services/everyday-homes",
    text: "Tell us your budget, your area and how your family lives. We help you find suitable 2, 3, 4 and 5 BHK apartments, premium homes and luxury residences.",
    points: ["Your needs come before any recommendation", "Options across different budgets", "Compare the carpet area, not just the BHK count"],
    link: { href: "/projects", label: "See all projects" },
  },
  {
    id: "luxury",
    name: "Luxury real estate",
    art: "premium/services/premium-homes",
    text: "Specialised help for high-value homes and exclusive developments. At this level two flats at the same price can differ a great deal in layout, orientation, shared facilities and running costs.",
    points: ["Layout and orientation", "Shared facilities", "Total ownership cost, not only the price"],
    link: { href: "/projects/crown-at-aquaview", label: "See Crown at Aquaview" },
  },
  {
    id: "new-launch",
    name: "New launch projects",
    art: "premium/services/new-launches",
    text: "Information and guidance on upcoming and newly launched projects. An early booking also means waiting, so look at the RERA registration, the payment plan and the registered completion date before you decide.",
    points: ["RERA registration", "Payment plan", "Developer target and registered completion date"],
    link: { href: "/buyers-guide", label: "Read the buyer's guide" },
  },
  {
    id: "nri",
    name: "NRI and HNI advisory",
    art: "premium/services/buying-from-abroad",
    text: "Personal assistance for non-resident Indians and high-net-worth buyers. If you live abroad, you can reach us on WhatsApp to ask about a project or plan a visit for when you are in India.",
    points: ["Project details on WhatsApp", "Help with a shortlist", "Site visits when you are in India"],
    link: { href: "/contact#video-call", label: "Book a video call" },
  },
  {
    id: "investment",
    name: "Investment consultation",
    art: "premium/services/investment",
    text: "We help you weigh a property on location, pricing, development potential and your own objectives. That includes the less exciting side: competing supply nearby, ownership costs and how long you may need to hold. Appreciation and rental returns are not guaranteed.",
    points: ["Rental demand and resale market", "Competing projects nearby", "Total cost of owning"],
    link: { href: "/buyers-guide#investment", label: "See the investment checks" },
  },
  {
    id: "site-visit",
    name: "Site visits and property selection",
    art: "premium/services/book-a-visit",
    text: "We arrange property visits and project presentations, and help you compare the projects you have seen.",
    points: ["Property visits", "Project presentations", "Comparison between projects"],
    link: { href: "/contact#visit", label: "Book a site visit" },
  },
  {
    id: "buying-help",
    name: "End-to-end buying assistance",
    art: "premium/quick-access/sell-property",
    artTouchesSides: true,
    text: "Support from shortlist to booking: negotiations, booking coordination and the transaction steps that follow.",
    points: ["Help with negotiation", "Booking coordination", "Support with transaction steps"],
    link: { href: "/contact", label: "Talk to us" },
  },
];
