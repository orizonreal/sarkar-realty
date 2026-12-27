export type GuideIcon = "check" | "area" | "document" | "rupee" | "completed" | "loan" | "video" | "house" | "building" | "agreement";
export interface GuidePart {
  title: string;
  text?: string[];
  list?: string[];
  /** The list is a set of steps in order. */
  steps?: boolean;
}
export interface Guide {
  slug: string;
  name: string;
  /** One line under the name on a card. */
  line: string;
  icon: GuideIcon;
  /** "basics" are the property words. "help" is for a kind of buyer or a step. */
  kind: "basics" | "help";
  /** Among the six on the home page. */
  onHome?: boolean;
  /** Two or three plain sentences. Shown on the buyer's guide and first on the page. */
  summary: string[];
  parts: GuidePart[];
  /** Official pages where every fact above was checked. */
  sources: { name: string; url: string }[];
  /** One useful next step on this site. */
  next: { label: string; href: string };
}

/** When the official pages below were last read. */
export const checkedOn = "28 December 2026";

const act = { name: "Real Estate (Regulation and Development) Act, 2016, on the MahaRERA website", url: "https://maharera.maharashtra.gov.in/sites/default/files/acts/Real_Estate_Act_2016-26-03-2016.pdf" };
const wbRera = { name: "West Bengal Real Estate Regulatory Authority", url: "https://rera.wb.gov.in/" };
const mahaRera = { name: "MahaRERA, for projects in Pune", url: "https://maharera.maharashtra.gov.in/" };
const mahaBuying = { name: "MahaRERA: before buying the property", url: "https://maharera.maharashtra.gov.in/buying-property" };

/**
 * Every fact was read on the official pages listed under "sources" on the date above. No tax rates, no legal advice,
 * no predictions. When a law or a page changes, check the text again and update the date.
 */
export const guides: Guide[] = [
  {
    slug: "rera-registration",
    name: "RERA registration",
    line: "What it is and how to check it",
    icon: "check",
    kind: "basics",
    onHome: true,
    summary: [
      "RERA is the law for real estate projects in India, passed in 2016.",
      "With a few exceptions, a builder must register a project with the state RERA authority before advertising or selling homes in it.",
      "You can look up a registered project yourself on the authority's website.",
    ],
    parts: [
      {
        title: "How to check a project",
        steps: true,
        list: [
          "Ask for the project's RERA registration number.",
          "Open the official website of the state: West Bengal RERA for Kolkata, MahaRERA for Pune.",
          "Find the project and compare its name, builder and address with what you were told.",
          "Read the completion date on the website. It can differ from the date in an advertisement.",
          "Check each phase. A phase can have its own registration number.",
        ],
      },
      {
        title: "When a project may not be registered",
        text: ["The law leaves out land of up to 500 square metres, projects of up to eight flats, and repair work with no new sales. A state can set lower limits. Ask the builder for the reason in writing if there is no number."],
      },
      { title: "Agents register too", text: ["An agent who helps to sell homes in a registered project must also have a RERA registration. Our own numbers are at the bottom of every page."] },
    ],
    sources: [act, wbRera, mahaRera],
    next: { label: "See projects with RERA details", href: "/projects" },
  },
  {
    slug: "carpet-and-built-up-area",
    name: "Carpet and built-up area",
    line: "What you can really use",
    icon: "area",
    kind: "basics",
    onHome: true,
    summary: [
      "Carpet area is the floor you can use inside your home.",
      "By law it includes the walls between your rooms. It leaves out the outer walls, service shafts, your balcony or verandah and your open terrace.",
      "Built-up and super built-up area are larger numbers for the same home, so always compare carpet area with carpet area.",
    ],
    parts: [
      {
        title: "The three words",
        list: [
          "Carpet area: defined in the RERA law, so it means the same in every project.",
          "Built-up area: not defined in that law. A builder may use it for the carpet area with other parts of the home added, such as outer walls and balconies.",
          "Super built-up area: also not defined. It may add a share of common parts, such as the lobby and stairs.",
        ],
        text: ["What is added to the last two differs from builder to builder, so ask for the list."],
      },
      {
        title: "How to compare two homes",
        steps: true,
        list: [
          "Ask for the carpet area of both, in the same unit.",
          "Divide the price by the carpet area to see the price for each usable square foot.",
          "Check that the same carpet area is written in the agreement.",
        ],
      },
    ],
    sources: [act, mahaBuying],
    next: { label: "Open the area converter", href: "/#converter" },
  },
  {
    slug: "stamp-duty-and-registration",
    name: "Stamp duty and registration",
    line: "What you pay and when",
    icon: "document",
    kind: "basics",
    onHome: true,
    summary: [
      "Stamp duty is a state tax on the document that transfers a property. The registration fee is paid to record that document with the government.",
      "In West Bengal, stamp duty is worked out on the market value of the property, not on the price in the document when that is lower.",
      "Rates differ by state and can change, so confirm them on the official website before you fix your budget.",
    ],
    parts: [
      {
        title: "What to do",
        steps: true,
        list: [
          "Look up the market value of the property on the state's registration website, or ask the registration office for that area.",
          "Check the stamp duty and registration fee that apply on the day you register.",
          "Ask which amount is due with the agreement for sale and which with the final deed.",
          "Add both to your budget. They are paid on top of the price of the home.",
        ],
      },
      { title: "Why the area in the papers can look larger", text: ["In West Bengal, the market value of a flat is assessed on its super built-up area, not its carpet area."] },
    ],
    sources: [
      { name: "Directorate of Registration and Stamp Revenue, West Bengal", url: "https://wbregistration.gov.in/" },
      { name: "Department of Registration and Stamps, Maharashtra", url: "https://igrmaharashtra.gov.in/" },
    ],
    next: { label: "Add it to your full cost", href: "/#cost" },
  },
  {
    slug: "gst-on-homes",
    name: "GST on homes",
    line: "When it applies",
    icon: "rupee",
    kind: "basics",
    onHome: true,
    summary: [
      "GST can apply when you buy a home that is still being built.",
      "It does not apply when the whole price is paid after the completion certificate is issued, where one is needed, or after the first occupation, whichever comes first.",
      "The rate depends on the home and can change, so ask for it in writing.",
    ],
    parts: [
      {
        title: "Questions to ask",
        list: [
          "Is GST included in the price you were given, or added to it?",
          "Which rate applies to this home today?",
          "Is GST also charged on parking, the club or other charges?",
          "Has the completion certificate been issued?",
        ],
      },
      { title: "GST is not stamp duty", text: ["GST goes with the builder's payments. Stamp duty and the registration fee are separate and are paid to the state. A complete cost sheet shows them on different lines."] },
    ],
    sources: [
      { name: "CGST Act, Schedule II, paragraph 5(b), on the CBIC website", url: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter21/scheduleii_v1.00.html" },
      { name: "GST Council: questions and answers on real estate", url: "https://www.gstcouncil.gov.in/sites/default/files/2024-02/faq-real-estate-sector.pdf" },
    ],
    next: { label: "Add it to your full cost", href: "/#cost" },
  },
  {
    slug: "completion-certificate",
    name: "Completion certificate",
    line: "Why it matters before you move in",
    icon: "completed",
    kind: "basics",
    onHome: true,
    summary: [
      "A completion certificate says that the project was built to its approved plan.",
      "An occupancy certificate allows people to live in the building, with water, sanitation and electricity in place.",
      "The builder must obtain the ones that apply from the local authority and make them available to buyers.",
    ],
    parts: [
      {
        title: "Before you take the keys",
        steps: true,
        list: [
          "Ask for a copy of each certificate that applies to your tower or phase.",
          "See which authority issued it, and on what date.",
          "Compare the finished flat and the shared facilities with your agreement.",
          "Plan your move. Under the RERA law, buyers take possession within two months of the occupancy certificate.",
        ],
      },
      { title: "The names can differ", text: ["Local rules decide what each paper is called and which ones a building needs. Ask the builder which authority issues them for your project."] },
    ],
    sources: [act, mahaBuying],
    next: { label: "Open the 42-point checklist", href: "/buyers-guide#checklist" },
  },
  {
    slug: "agreement-for-sale",
    name: "Agreement for sale",
    line: "What it must say before you pay",
    icon: "agreement",
    kind: "basics",
    summary: [
      "The agreement for sale is the written contract between you and the builder.",
      "Under the RERA law, a builder cannot take more than 10% of the price before this agreement is signed and registered.",
      "It must state the payment dates, the possession date and the interest due when either side is late.",
    ],
    parts: [
      {
        title: "Check these lines before you sign",
        list: [
          "Your name, the project's address, the tower and the flat number",
          "Carpet area",
          "Price, and when each payment is due",
          "Possession date",
          "Interest when the builder or the buyer is late",
          "Parking, facilities and fittings you were promised",
        ],
      },
      { title: "Compare it with the official form", text: ["The RERA law says the agreement must follow the form set by the state's rules. Ask the builder where the draft differs from that form, and why. Consider an independent legal review before you sign."] },
    ],
    sources: [act, mahaBuying],
    next: { label: "Open the 42-point checklist", href: "/buyers-guide#checklist" },
  },
  {
    slug: "home-loan-steps",
    name: "Home loan steps",
    line: "From application to payment",
    icon: "loan",
    kind: "help",
    onHome: true,
    summary: [
      "You apply, the bank checks your papers and the property, and then it sends a letter with the loan amount and its terms.",
      "For a home under construction, the loan is paid out in stages as the building goes up.",
      "Only the bank decides whether you get a loan, how much and at what rate.",
    ],
    parts: [
      {
        title: "The usual steps",
        steps: true,
        list: [
          "Work out the full cost and the EMI you can pay each month.",
          "Ask more than one bank for its rate, fees and terms.",
          "Apply with proof of identity, address, age and income, and your bank statements.",
          "The bank checks your papers, then the ownership papers and the building.",
          "Read the sanction letter: amount, rate, years, fees and conditions.",
          "Sign the loan agreement. The bank then pays the seller or builder, in stages if the home is not finished.",
        ],
      },
      { title: "Good to know", text: ["The order and the papers differ from bank to bank. Your own money, the taxes and the registration fee may be needed before the loan is paid."] },
    ],
    sources: [
      { name: "Reserve Bank of India: circular on housing finance, 2015", url: "https://www.rbi.org.in/commonperson/english/Scripts/Notification.aspx?Id=1582" },
      { name: "Bank of Baroda: home loan process", url: "https://bankofbaroda.bank.in/banking-mantra/loans-borrowings/articles/home-loan-process" },
    ],
    next: { label: "Work out your EMI", href: "/#cost" },
  },
  {
    slug: "buying-from-abroad",
    name: "Buying from abroad",
    line: "For Indians who live overseas",
    icon: "video",
    kind: "help",
    summary: [
      "Non-resident Indians and Overseas Citizens of India can buy homes in India, but not farm land, plantation property or a farmhouse.",
      "The money must come through banking channels, or from an NRE, FCNR(B) or NRO account. Traveller's cheques and foreign cash are not allowed.",
      "You can talk to us on a video call and get project details on WhatsApp.",
    ],
    parts: [
      {
        title: "A simple way to start",
        steps: true,
        list: [
          "Tell us your budget, the area and the time that suits you.",
          "Compare homes on a video call.",
          "Ask your bank which account to pay from, and what records to keep.",
          "Plan a site visit for when you are in India.",
        ],
      },
      { title: "Ask a professional", text: ["Tax in India and in the country where you live can differ. Speak to a tax adviser before you buy or sell."] },
    ],
    sources: [{ name: "Reserve Bank of India: questions on buying property in India", url: "https://www.rbi.org.in/scripts/FAQView.aspx?Id=117" }],
    next: { label: "Book a video call", href: "/contact#video-call" },
  },
  {
    slug: "first-time-buyers",
    name: "First-time buyers",
    line: "Where to start, in order",
    icon: "house",
    kind: "help",
    summary: [
      "Start with what you need and what you can spend, not with an advertisement.",
      "Then compare the full cost, the carpet area and the RERA details of more than one project.",
      "Read the agreement before you pay more than a small booking amount.",
    ],
    parts: [
      {
        title: "Your first six steps",
        steps: true,
        list: [
          "Write down the bedrooms, the area and the date you need.",
          "Work out your budget with taxes, registration, parking and other charges.",
          "Pick homes that fit, and compare them side by side.",
          "Visit at the time you would normally travel.",
          "Look up the RERA number and the completion date yourself.",
          "Ask for the complete cost sheet and the draft agreement, and read both.",
        ],
      },
      { title: "What people often miss", text: ["Two flats with the same number of bedrooms can have very different carpet areas. The starting price is for the lowest-priced home, and most projects add other charges to it."] },
    ],
    sources: [act, mahaBuying],
    next: { label: "Help me find a home", href: "/projects" },
  },
  {
    slug: "investment",
    name: "Investment",
    line: "What to weigh before you buy to invest",
    icon: "building",
    kind: "help",
    summary: [
      "A property bought to invest should be judged on its location, its price and the time you can hold it.",
      "Look at the costs as closely as the possible gains.",
      "Appreciation and rental returns are not guaranteed.",
    ],
    parts: [
      {
        title: "Check these first",
        list: ["Rental demand in the area", "How easy it is to resell", "Other projects being built nearby", "Transport and jobs close by", "Total cost of owning: loan interest, maintenance, tax and repairs", "How long you can wait"],
      },
      { title: "What we will not do", text: ["We do not promise a return or predict a price. We help you compare the facts of each project, so the decision is yours."] },
    ],
    sources: [],
    next: { label: "Discuss your plan", href: "/contact#visit" },
  },
];
export const guideBySlug = (slug: string) => guides.find((g) => g.slug === slug);
