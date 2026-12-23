export interface GuidePart {
  id: string;
  title: string;
  intro: string;
  items: string[];
  note?: string;
}

/** From section 9 of the company profile, turned into things a buyer can tick. */
export const guide: GuidePart[] = [
  {
    id: "requirement",
    title: "Know what you need",
    intro: "Settle this before you look at any project.",
    items: [
      "I know if this is for my own use or for investment",
      "I know how many bedrooms I need",
      "I know how much carpet area I actually need",
      "I know if I need to move in now or can wait for a new project",
    ],
  },
  {
    id: "budget",
    title: "Work out your complete budget",
    intro: "The advertised price is only the start. Ask for a complete cost sheet before booking.",
    items: [
      "Basic apartment cost",
      "Floor-rise and other applicable charges",
      "Parking charges",
      "GST, where it applies",
      "Stamp duty and registration",
      "Maintenance deposits",
      "Clubhouse and other additional charges",
    ],
  },
  {
    id: "location",
    title: "Check the location",
    intro: "Go there yourself, at the time you would normally travel.",
    items: [
      "Travel to offices and business districts",
      "Schools, hospitals and shops",
      "Roads and public transport",
      "Planned infrastructure nearby",
      "The neighbourhood, and how it feels to live there",
    ],
  },
  {
    id: "developer",
    title: "Check the developer",
    intro: "Look at what they have finished, not only what they are selling.",
    items: [
      "Track record",
      "Delivery of earlier projects",
      "Construction quality",
      "Customer feedback",
      "Financial and legal credentials",
    ],
  },
  {
    id: "legal",
    title: "Check the legal papers",
    intro: "Consider an independent legal review before you sign.",
    items: [
      "RERA registration and project details",
      "Title and ownership documents",
      "Approved building plans",
      "Commencement certificate, where applicable",
      "Agreement for sale",
      "Possession timeline",
      "Occupancy certificate, for completed properties",
    ],
  },
  {
    id: "compare",
    title: "Compare more than one project",
    intro: "Never decide on an advertisement or an introductory price alone.",
    items: [
      "Carpet area",
      "Actual all-inclusive price",
      "Construction quality",
      "Amenities",
      "Location",
      "Floor and direction the flat faces",
      "Payment plans",
      "Possession schedule",
    ],
  },
  {
    id: "investment",
    title: "If you are buying to invest",
    intro: "Skip this part if the home is for you.",
    items: [
      "Rental demand",
      "Resale market",
      "Connectivity improvements",
      "Local job growth",
      "Supply of competing projects",
      "Total cost of owning the property",
    ],
    note: "Real estate appreciation and rental returns are not guaranteed.",
  },
];

export const guideItemCount = guide.reduce((n, part) => n + part.items.length, 0);
