import type { AreaId, HomeTag } from "@/content/types";
import { formatPrice } from "@/lib/format";
import type { Needs } from "@/lib/needs";

/** What a visitor is asking about. */
export const intents = [
  "find", "price", "location", "possession", "compare", "emi", "visit", "video", "callback", "brochure", "talk", "rera", "size", "amenities", "plans", "developer", "hello", "thanks", "who", "saved", "agent", "office", "sell", "enquire",
] as const;
export type Intent = (typeof intents)[number];

/** Things the assistant must never promise or advise on. */
export const guards = ["discount", "returns", "loan", "legal", "availability", "elsewhere"] as const;
export type Guard = (typeof guards)[number];

export interface Reading {
  intent: Intent | null;
  guards: Guard[];
  projects: string[];
  needs: Pick<Needs, "area" | "homes" | "budget" | "purpose">;
  /** A place we have no project in. */
  otherPlace?: string;
  city?: "kolkata";
  loan?: { amount?: number; rate?: number; years?: number };
  hasPhone: boolean;
}

/* ---------- words ---------- */

// Common Hindi and Bengali words are written the way people type them in English letters.
const intentWords: Record<Intent, string> = {
  find: "find looking search searching suggest recommend chahiye chaiye chahie chai lagbe dekhao dikhao dikhaiye khujchi khunjchi dhund dhundh buy buying kharidna kinbo kinte purchase options home homes house flat flats apartment ghar bari barei basha makan bungalow villa",
  price: "price prices pricing rate rates cost costs kimat keemat kimmat daam dam koto kototo kotota kitna kitne kitni amount budget starting quotation",
  location: "location locations located where address map maps kahan kaha kidhar kothay kothai kothae area areas place landmark distance near",
  possession: "possession ready handover completion complete completed delivery kab kobe milega milbe pabo shift moving",
  compare: "compare comparison comparing versus vs difference better tulna farak parthokko tofat",
  emi: "emi loan loans bank interest kist kisti installment instalment finance financing monthly",
  visit: "visit visiting visits appointment schedule tour dekhne dekhte dekhna dekhbo booking book slot",
  video: "video zoom",
  callback: "callback",
  brochure: "brochure brochures broucher broshure broachure pdf catalogue",
  talk: "talk speak human person monotosh agent whatsapp baat kotha contact number phone call",
  rera: "rera maharera registration registered approved approval",
  size: "size sizes carpet sqft squarefeet feet builtup dimension dimensions",
  amenities: "amenities amenity facilities facility pool swimming gym clubhouse park garden playground lift security",
  plans: "plan plans layout floorplan",
  developer: "developer builder builders promoter company",
  hello: "hi hello hey hii helo namaste namaskar nomoskar",
  thanks: "thanks thank thankyou dhanyavad dhonnobad dhanyabad shukriya",
  who: "robot bot chatbot automated sara",
  saved: "saved shortlist shortlisted favourites favorites",
  // Our own registration as an agent, and our own office. Both are found by the phrases below.
  agent: "",
  office: "office",
  // Both are found by the phrases below only, because single words like "sell" and "interested" can mean other things
  sell: "",
  enquire: "",
};
/** Weaker words lose to any other subject in the same sentence. */
const weak = new Set<string>("near area areas place budget book booking home homes house flat flats apartment ghar bari basha makan call phone number contact company amount complete ready floor buy buying purchase options bungalow villa rate rates approved registered".split(" "));
/** When two subjects score the same, the earlier one wins. */
const order: Intent[] = ["sell", "enquire", "agent", "office", "video", "callback", "brochure", "compare", "rera", "possession", "emi", "price", "plans", "size", "amenities", "location", "developer", "visit", "talk", "saved", "who", "find", "thanks", "hello"];

const OURS = "agents?|agency|brokers?|your|ur|yours|apnar|apnader|aapka|aapki|tumhara|tomar|company|firm|sarkar realty|sarkar|monotosh";
const LICENCE = "rera|maharera|registration(?! (?:charges?|cost|fees?))|registered|licen[cs]ed?";
/** "I want to sell my flat", "flat bechna hai", "bari bikri korbo". Not "do you sell plots?" and not "resale flats". */
const SELLING =
  /\b(sell|selling) (my|our)\b|\b(i|we) (\w+ ){0,3}(want|wish|need|like|plan|planning|looking|trying|have) (\w+ ){0,2}sell\b|\b(want|help( me| us)?|how|where)( to| do i| can i| should i)? sell\b|\b(i|we) (am|are|m) selling\b|\b(bechna|bechni|bechbo|bechte|sell karna|sell karni|sell korbo|sell korte|bikri|bikkri)\b/;
const phrases: [RegExp, Intent, number?][] = [
  [SELLING, "sell", 14],
  [/(?<!\bnot )\binterested\b(?! in (invest|buying to))|\b(send|make|submit) (an? |my )?(enquiry|inquiry|query)\b|\b(enquire|inquire)\b|\b(share|take) my (details|number)\b/, "enquire", 5],
  [new RegExp(`\\b(${OURS})\\b(?! (?:projects?|flats?|homes?)\\b).*\\b(${LICENCE})\\b|\\b(${LICENCE})\\b.*\\b(agents?|brokers?|sarkar|monotosh|your (?:company|firm|agency))\\b|\\b(are|r) (you|u) (a )?(rera )?(registered|licen[cs]ed)\\b`), "agent", 9],
  [/\b(office(?! space)|(your|ur|apnar|apnader|aapka|tumhara|company|sarkar realty|monotosh)( s)? (address|adress|location)|where (are|r) (you|u)( based| located| from)?$|where is (sarkar realty|monotosh))\b/, "office", 7],
  [/\b((are|r) (you|u) (a |an )?(real |live |actual |ai )?(human|person|robot|bot|chatbot|real|ai|machine|computer|agent|employee|woman|girl|man)|(is|are) (this|it|sara) (a |an )?(real |live )?(human|person|robot|bot|real|ai|machine)|am i (talking|speaking|chatting) (to|with) (a |an )?(real |live )?(human|person|robot|bot|machine|ai)|(aap|tum|apni|tumi) .*(insaan|insan|manush|robot|machine)|who is sara|(your|ur) name|tomar naam|aapka naam|apnar naam)\b/, "who", 12],
  [/\b((total|full|complete|final|on ?road) (cost|price)|cost sheet|stamp duty|gst|registration (charges?|cost|fee)|parking (charges?|cost|price)|maintenance|hidden charges?)\b/, "price"],
  [/\b(how much|kitne ka|kitna hai|koto dam|dam koto|price list|starting price)\b/, "price"],
  [/\b(kab milega|kab tak|kobe pabo|kobe milbe|move in|ready to move|when (will|can) (i|we) (get|move)|when is it ready)\b/, "possession"],
  [/\b(video call|video tour|zoom call|google meet)\b/, "video"],
  [/\b(call me|call back|contact me|reach me|give me a call|get in touch|phone (karo|korun|kijiye|korben)|call (karo|korun|kijiye|korben)|ring me)\b/, "callback"],
  [/\b(site visit|book (a )?(visit|tour)|visit (the )?site|come and see|see the (flat|home|site)|dekh(ne|te) (aa|ja|chai|jabo))/, "visit"],
  [/\b(floor plan|unit plan|naksha|noksha)\b/, "plans"],
  [/\b(carpet area|sq ?\.? ?ft|square f(ee|oo)t|how big|kitna bada|koto boro)\b/, "size"],
  [/\b(who (is|are) (the )?(developer|builder)|kis ka project|kar project)\b/, "developer"],
  [/\b(are you (a )?(human|robot|bot|real|person|ai)|who are you|tum kaun|aap kaun|tumi ke|apni ke)\b/, "who"],
  [/\b(talk to|speak to|speak with|talk with|baat kar|kotha bol|real person)\b/, "talk"],
  [/\b(which is better|konta bhalo|kaunsa accha|side by side)\b/, "compare"],
  [/\b(how (do|to) (i )?(get|reach|go)|kaise (pahunche|jaye|jaaye)|how far|kitna (door|dur)|koto (door|dur)|distance|metro|station|airport|school|hospital|mall|market)\b/, "location"],
  [/\bgood (morning|afternoon|evening)\b/, "hello"],
];

const guardRules: [RegExp, Guard][] = [
  [/\b(discounts?|discout|diskount|(any|current|special|festive|diwali|puja) offers?|offer price|negotiat\w*|negociat\w*|bargain|cheaper|chhoot|chhut|(best|last|final|lowest) (price|rate)|(price|rate|dam|daam) (kam|kom)|(kam|kom) (karo|kar do|koro|korun|kore|hobe|hoga)|\d+ ?(%|percent) (off|less|kam|kom))\b/, "discount"],
  [/\b(guarant\w*|garant\w*|gurant\w*|profits?|munafa|munafe|labh|laabh|returns?|roi|appreciat\w*|double (my|the|in|hoga|hobe|money)|rental (yield|income)|(price|value) (will )?(go up|increase|badhega|barbe)|good investment|assured)\b/, "returns"],
  [/\b((loan|bank) (\w+ ){0,3}(approv\w*|sanction\w*|eligib\w*|milega|milbe|pass|pabo|reject\w*)|(approv\w*|sanction\w*|eligib\w*) (\w+ ){0,3}loan|cibil|credit score)\b/, "loan"],
  [/\b(legal|lawyer|advocate|court|title (deed|clear)|income tax|capital gains?|tds|80c|tax (benefit|saving|advice|kitna|koto)|fema|repatriat\w*|power of attorney|will i pay tax)\b/, "legal"],
  [/\b(availab\w*|availib\w*|avail|sold out|units? left|flats? left|vacant|khali|inventory|how many (flats|units|homes) (are )?(left|open|remaining)|still open)\b/, "availability"],
  [/\b(rent|rental|on rent|kiraya|bhada|bhara|lease|resale|resell|commercial|office space|shop|plot|land|jomi|zameen|pg|hostel)\b/, "elsewhere"],
];

const projectPhrases: [RegExp, string][] = [
  [/\b(good ?earth|gud ?earth|good ?erth|good ?eart|dtc)\b/, "dtc-good-earth"],
  [/\b(r(h)?yth?em? ?(county|country)?|rhythm|majesti\w*|majisti\w*)\b/, "majestique-rhythm-county"],
  [/\b(spacia|specia|spasia|spatia|spacea|speshia)\b/, "srijan-spacia"],
  [/\b(orizon|horizon|orizen|orison|orizone)\b/, "srijan-orizon"],
  [/\b(nirvana|nirbana|nirwana|nervana)\b/, "srijan-nirvana"],
  [/\b(crown|aqua ?view|acquaview|aquavew)\b/, "crown-at-aquaview"],
];
const projectWords: [string, string][] = [["rhythm", "majestique-rhythm-county"], ["majestique", "majestique-rhythm-county"], ["spacia", "srijan-spacia"], ["orizon", "srijan-orizon"], ["nirvana", "srijan-nirvana"], ["aquaview", "crown-at-aquaview"]];

const areaPhrases: [RegExp, AreaId][] = [
  [/\b(north kolkata|north calcutta|uttar kolkata)\b/, "north-kolkata"],
  [/\b(south kolkata|south calcutta|dakshin kolkata|dokkhin kolkata|em bypass|e m bypass|bypass|rajpur)\b/, "south-kolkata"],
  [/\b(sector ?(v|5|five)|sec ?(v|5)|salt ?lake|saltlake|mahish?bathan)\b/, "sector-v"],
  [/\b(pune|poona|hadapsar|handewadi)\b/, "pune"],
];
const areaWords: [string, AreaId][] = [["madhyamgram", "north-kolkata"], ["modhyomgram", "north-kolkata"], ["mahisbathan", "sector-v"], ["hadapsar", "pune"], ["rajpur", "south-kolkata"]];
const otherPlaces = "new town|newtown|rajarhat|barasat|dum dum|dumdum|howrah|garia|sonarpur|behala|joka|ballygunge|tollygunge|jadavpur|kasba|kharadi|wakad|baner|hinjewadi|hinjawadi|kothrud|bavdhan|wagholi|mundhwa|koregaon park|viman nagar|mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|siliguri|durgapur";

// Ordinary words that are one letter away from a word above. They are never "corrected".
const ordinary = new Set("there these those which about would could should their other right great first after under above money month years hours today going still small large night light might think thing please place point three seven eight family people mother father wife child children school metro station office start later early again never always every best good want need have with from this that what when then than them they your mine ours some more less most very much many only just also into over upto below within between around lakh lakhs crore crores bedroom bedrooms room rooms kitchen balcony tower towers north south east west kolkata calcutta srijan project projects would like love live lives living invest investment tell show give send make take does done near sure okay fine nice class rates later interested enquiry enquire inquiry".split(" "));

/** Letters changed, missing, added or swapped. */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
const lexicon = Object.entries(intentWords).flatMap(([intent, words]) => words.split(" ").filter(Boolean).map((w) => [w, intent as Intent] as const));
const exact = new Map<string, Intent>(lexicon.map(([w, i]) => [w, i]));

/** The closest known word, for spelling mistakes. Short words must be exact. */
function closest<T>(token: string, list: readonly (readonly [string, T])[]): readonly [string, T] | null {
  if (token.length < 5 || ordinary.has(token) || exact.has(token)) return null;
  let best: readonly [string, T] | null = null;
  let least = 9;
  for (const entry of list) {
    if (entry[0].length < 5) continue;
    const d = distance(token, entry[0]);
    if (d < least) [best, least] = [entry, d];
  }
  return least <= (token.length >= 8 ? 2 : 1) ? best : null;
}

/* ---------- money ---------- */

const LAKH = 100_000;
const CRORE = 10_000_000;
const unit = "(crores?|crs?|karod|karor|koti|kodi|lakhs?|lacs?|lakh?s?|laakh|lks?|l)";
const rupees = (n: string, u: string) => Math.round(Number(n) * (/^(c|k)/.test(u) ? CRORE : LAKH));

function readMoney(t: string): { from: number; to: number; at: string } | null {
  const range = t.match(new RegExp(`(\\d+(?:\\.\\d+)?) ?${unit}? ?(?:-|to|se|theke|and) ?(\\d+(?:\\.\\d+)?) ?${unit}\\b`));
  if (range) {
    const from = rupees(range[1], range[2] ?? range[4]);
    const to = rupees(range[3], range[4]);
    if (from < to) return { from, to, at: range[0] };
  }
  const one = t.match(new RegExp(`(\\d+(?:\\.\\d+)?) ?${unit}\\b`));
  if (one) return { from: 0, to: rupees(one[1], one[2]), at: one[0] };
  const plain = t.match(/(?<![\d.])(\d{6,9})(?!\d)/);
  if (plain && !/^[6-9]\d{9}$/.test(plain[1])) return { from: 0, to: Number(plain[1]), at: plain[0] };
  return null;
}
const upTo = (amount: number) => ({ from: 0, to: amount, label: `Up to ${formatPrice(amount)}` });

/** Only for an answer to "What is your budget?": "60" means ₹60 lakh and "1.5" means ₹1.5 crore. */
export function readBareBudget(text: string) {
  const n = Number(text.trim().replace(/^(rs\.?|₹)\s*/i, ""));
  if (!Number.isFinite(n) || n <= 0 || n >= 1000) return null;
  return upTo(Math.round(n * (n < 10 ? CRORE : LAKH)));
}

/** What someone wants to sell, in the words of the sell form. */
export function readPropertyType(text: string): string {
  const t = normalise(text);
  if (/\b(plot|land|jomi|zameen)\b/.test(t)) return "Plot";
  if (/\b(shop|office|showroom|dukan|dokan)\b/.test(t)) return "Shop or office";
  if (/\b(house|villa|bungalow|bari|ghar|makan)\b/.test(t)) return "House or villa";
  return /\b(flat|apartment|bhk)\b/.test(t) ? "Apartment" : "";
}

/* ---------- reading a message ---------- */

export function normalise(text: string) {
  return text
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/₹|\brs\b\.?|\binr\b/g, " ")
    .replace(/(\d)\s*%/g, "$1%")
    .replace(/[^\p{L}\p{N}.%\s-]/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

export function understand(text: string): Reading {
  const hasPhone = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/.test(text);
  const t = normalise(text);
  const tokens = t.split(/[\s-]+/).filter((w) => /[a-z]/.test(w));

  /* projects, areas */
  const projects = projectPhrases.filter(([r]) => r.test(t)).map(([, slug]) => slug);
  const needs: Reading["needs"] = {};
  const areas = areaPhrases.filter(([r]) => r.test(t)).map(([, id]) => id);
  for (const token of tokens) {
    const area = areaWords.find(([w]) => w === token) ?? closest(token, areaWords);
    if (area) areas.push(area[1]);
    else {
      const project = closest(token, projectWords);
      if (project && !projects.includes(project[1])) projects.push(project[1]);
    }
  }
  if (new Set(areas).size === 1) needs.area = areas[0];
  const other = t.match(new RegExp(`\\b(${otherPlaces})\\b`));

  /* homes */
  const size = t.match(/\b([1-6]) ?(?:-|\s)? ?(bhk|bkh|bh|bed ?rooms?|beds?|rooms?|kamra|kamre|ghor)\b/);
  if (size && "234".includes(size[1])) needs.homes = size[1] as HomeTag;
  else if (/\bdouble bed ?rooms?\b/.test(t)) needs.homes = "2";
  else if (/\b(bungalows?|bunglow|banglow|villas?|duplex|independent house)\b/.test(t)) needs.homes = "bungalow";

  /* loan figures and budget */
  const rate = t.match(/(\d+(?:\.\d+)?) ?(?:%|percent|per cent)/);
  const years = t.match(/\b(\d{1,2}) ?(?:years?|yrs?|saal|sal|bochor|bachhor)\b/);
  const aboutLoan = /\b(emi|loan|kist|kisti|installment|instalment)\b/.test(t);
  const money = readMoney(t);
  const loan = aboutLoan ? { amount: money?.to, rate: rate && !/off|discount/.test(t) ? Number(rate[1]) : undefined, years: years ? Number(years[1]) : undefined } : undefined;
  if (money && !aboutLoan) {
    // "70 to 80 lakh": a home that starts just under ₹70 lakh is still worth showing
    if (money.from) needs.budget = { from: Math.round(money.from * 0.9), to: money.to, label: `${formatPrice(money.from)} to ${formatPrice(money.to)}` };
    else if (new RegExp(`\\b(above|over|more than|minimum|min|starting from|upar|upor|beshi|zyada|jyada)\\b`).test(t) && !/\bnot (more|above|over)\b/.test(t))
      needs.budget = { from: money.to, to: Number.MAX_SAFE_INTEGER, label: `Above ${formatPrice(money.to)}` };
    else needs.budget = upTo(money.to);
  }
  if (/\b(invest\w*|nivesh)\b/.test(t)) needs.purpose = "invest";
  else if (/\b(self use|own use|to live|rehne|thakar|thakte|for my family)\b/.test(t)) needs.purpose = "live";

  /* subject */
  const score = new Map<Intent, number>();
  const add = (i: Intent, by: number) => score.set(i, (score.get(i) ?? 0) + by);
  for (const [r, i, by = 4] of phrases) if (r.test(t)) add(i, by);
  for (const token of tokens) {
    const found = exact.get(token) ?? closest(token, lexicon)?.[1];
    if (found) add(found, weak.has(token) ? 0.6 : 2);
  }
  const intent = order.reduce<Intent | null>((best, i) => ((score.get(i) ?? 0) > (best ? (score.get(best) ?? 0) : 0) ? i : best), null);

  // Someone who is selling a plot or a shop is not asking us to find one
  const found = guardRules.filter(([r, g]) => r.test(t) && !(g === "elsewhere" && intent === "sell")).map(([, g]) => g);
  return {
    intent,
    // "land" and "shop" also appear inside ordinary questions about a project
    guards: found.filter((g) => g !== "elsewhere" || (projects.length === 0 && !found.includes("returns"))),
    projects: [...new Set(projects)],
    needs,
    otherPlace: other?.[1],
    city: /\b(kolkata|calcutta|kolkatta)\b/.test(t) && !needs.area ? "kolkata" : undefined,
    loan,
    hasPhone,
  };
}

/** Nothing in the message was recognised. */
export const isEmpty = (r: Reading) =>
  !r.intent && r.guards.length === 0 && r.projects.length === 0 && Object.values(r.needs).every((v) => v === undefined) && !r.otherPlace && !r.city && !r.hasPhone;
