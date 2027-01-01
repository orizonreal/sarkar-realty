/** Company facts. null means "still to be confirmed": the site hides it and `npm run check:launch` lists it. */
export const company = {
  name: "Sarkar Realty",
  url: "https://sarkar-realty.com",
  motto: "Beyond Property. Built on Trust.",
  headerLogo: "original" as "original" | "green",
  founder: "Monotosh Sarkar",
  founderRole: "Founder and Director",
  /** About Monotosh, never about the company: Sarkar Realty itself did not begin in 2012. */
  since: "In real estate since 2012",
  founderSince: "Monotosh Sarkar, in real estate since 2012",
  phone: "+918444911007",
  phoneDisplay: "+91 84449 11007",
  whatsapp: "918444911007",
  email: null as string | null,
  /** The only address to use. The parts are for search engines. */
  address: "Asha Apartment, 3rd Floor, Unit 3E, P97 Kanungo Park, Garia, Kolkata 700084",
  addressParts: { street: "Asha Apartment, 3rd Floor, Unit 3E, P97 Kanungo Park, Garia", city: "Kolkata", postcode: "700084", state: "West Bengal" },
  social: [] as { name: string; url: string }[],
  gstin: "19DLDPS3203L1ZV",
  registeredName: "Monotosh Sarkar (Proprietorship), West Bengal",
  /**
   * Our own registrations as a real estate agent, copied from the certificates. The certificates themselves never
   * go into this project. `npm run check:launch` warns 60 days before one runs out.
   */
  agentRera: {
    WB: { state: "West Bengal", number: "WBRERA/A/SOU/2025/000652", registeredTo: "Monotosh Sarkar", validUntil: "2030-03-09" },
    MH: { state: "Maharashtra", number: "A031262606476", registeredTo: "Sarkar Realtor Monotosh Sarkar", validUntil: "2031-12-17" },
  },
};
export const agentStates = ["WB", "MH"] as const;

export const reraSites = {
  WB: { name: "West Bengal RERA", url: "https://rera.wb.gov.in/" },
  MH: { name: "MahaRERA", url: "https://maharera.maharashtra.gov.in/" },
} as const;

export const disclaimers = {
  channelPartner:
    "Sarkar Realty is a channel partner, not the developer. Please confirm all details with the developer and on the RERA website before booking.",
  experience:
    "This shows professional market and project experience. It does not mean every developer has a current formal partnership with Sarkar Realty.",
  returns: "Real estate appreciation and rental returns are not guaranteed.",
};

export const timeline: { when: string; what: string }[] = [
  { when: "2012", what: "Started in real estate at 3B" },
  { when: "", what: "Square Yards, sales and client management" },
  { when: "2015 to 2016", what: "360, Kolkata" },
  { when: "2018", what: "Founded VLJ" },
  { when: "", what: "PropMart Realty, Pune market operations" },
  { when: "Now", what: "Founder and Director of Sarkar Realty" },
];

/** The same career, shorter, for the card on the home page. The last one is where he is now. */
export const journey: { when: string; name: string; note: string }[] = [
  { when: "2012", name: "3B", note: "Started in real estate" },
  { when: "Next", name: "Square Yards", note: "Sales and client management" },
  { when: "2015", name: "360, Kolkata", note: "Until 2016" },
  { when: "2018", name: "VLJ", note: "Set up his own venture" },
  { when: "Next", name: "PropMart Realty", note: "Pune market operations" },
  { when: "Now", name: "Sarkar Realty", note: "Founder and Director" },
];

export const areasKnown = {
  Kolkata: ["New Town", "Rajarhat", "Madhyamgram", "Southern Bypass", "EM Bypass"],
  Pune: ["Kharadi", "Koregaon Park", "Kothrud", "Bavdhan", "Mundhwa", "Wagholi", "Hadapsar"],
};

export const experience: { city: string; groups: { name: string; projects: string[] }[] }[] = [
  {
    city: "Kolkata",
    groups: [
      { name: "Tata Group", projects: ["Tata Avenida", "Tata 88 East"] },
      { name: "PS Group", projects: ["PS 110", "PS Srijan Town Square", "PS Orbit Ekam", "PS Reserve"] },
      {
        name: "Srijan Realty",
        projects: ["Srijan Solus", "Srijan The Royal Ganges", "Srijan Botanica", "Srijan Nirvana", "Srijan Laguna"],
      },
      { name: "Primarc", projects: ["Southwinds"] },
      { name: "Siddha Group", projects: [] },
      { name: "Unimark", projects: [] },
      { name: "Merlin Group", projects: [] },
      { name: "Godrej Properties", projects: [] },
    ],
  },
  {
    city: "Pune",
    groups: [
      "Gera Developments",
      "Lodha Group",
      "Majestique Landmarks",
      "Shapoorji Pallonji",
      "Prestige Group",
      "Raheja Corp",
      "Kalpataru",
      "Kundan Spaces",
      "Mantra Group",
      "Riverdale Group",
      "Global Group",
    ].map((name) => ({ name, projects: [] })),
  },
];

/** Left off the site because the spelling in the company profile looks wrong. Listed by check:launch. */
export const namesToCheck = [
  "Srijan Attorneys",
  "Srijan Paadina",
  "Srijan Singam",
  "PS Administrate",
  "Rajat Ante",
  "Khosla Patil",
  "Seva Group",
];

/** On the site now, but not confirmed by the client. `npm run check:launch` lists them. They do not block the launch. */
export const statementsToConfirm = [
  "Details may be shared with the developer for a site visit or a booking (privacy page)",
  "Sarkar Realty may call or message the buyer about the enquiry (every form, and the assistant)",
  "Monotosh can help with negotiation (home page, Services, About, and the assistant)",
];
