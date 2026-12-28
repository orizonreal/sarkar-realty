import { projects } from "@/content/projects";
import { areas } from "@/content/areas";
import { agentStates, company, disclaimers, reraSites } from "@/content/company";
import type { Project } from "@/content/types";
import { BANDS } from "@/lib/budget";
import { projectCards } from "@/lib/cards";
import { calculateEmi } from "@/lib/emi";
import { formatCarpet, formatDay, formatPrice, formatRupees, fromPrice, mapUrl, officeMapUrl } from "@/lib/format";
import type { LeadInput } from "@/lib/lead";
import { NOT_SURE, SELL, type Need } from "@/lib/lead-options";
import { areaName, areaOptions, describeNeeds, homeChoices, homeLabel, leadBudget, recommend, type Needs } from "@/lib/needs";
import { whatsappUrl } from "@/lib/whatsapp";
import type { Mood } from "./sara";
import { isEmpty, normalise, readBareBudget, readPropertyType, understand, type Guard, type Reading } from "./understand";

/**
 * Sara's answers. Every sentence is written here or comes from content/projects.ts. It never makes up a
 * price, a date or a promise, and it works without any AI service.
 */
/** The first choices carry an icon and stand in two columns. */
export type Button = { label: string; act: string; icon?: "home" | "price" | "loan" | "visit" } | { label: string; href: string };
export interface Card {
  slug: string;
  why?: string;
}
export type Widget = { kind: "lead"; known: Partial<LeadInput>; start?: Partial<LeadInput> } | { kind: "emi"; amount?: number; rate?: number; years?: number };
export interface Reply {
  text: string[];
  /** Facts in a list. A row with `act` can be pressed to hear more about it. */
  rows?: { label: string; value: string; detail?: string; act?: string }[];
  cards?: Card[];
  widget?: Widget;
  /** Offers the form: "Shall our team call you?" */
  invite?: boolean;
  buttons: Button[];
}
export interface Chat {
  needs: Needs;
  /** The project being talked about. */
  project?: string;
  asking?: "area" | "homes" | "budget";
  /** What to answer once a project is chosen. */
  subject?: string;
  /** Homes shown last, for "compare these". */
  shown: string[];
}
export interface Turn {
  chat: Chat;
  reply: Reply;
  /** The rules did not understand. Optional AI may try to read the message. */
  unsure?: boolean;
  /** The expression that suits this answer. */
  mood?: Exclude<Mood, "idle">;
}

const live = projects.filter((p) => p.published);
const get = (slug?: string) => live.find((p) => p.slug === slug);
const known = <T,>(v: T | undefined) => v !== undefined;

/* ---------- buttons ---------- */

export const talkUrl = (chat: Chat) => {
  const p = get(chat.project);
  const wish = describeNeeds(chat.needs);
  return whatsappUrl(["Hello Sarkar Realty.", wish && `I am looking for: ${wish}.`, p && `I am interested in ${p.name}.`, "Please help me."].filter(Boolean).join(" "));
};
const talk = (chat: Chat): Button => ({ label: "WhatsApp us", href: talkUrl(chat) });
const b = (label: string, act: string): Button => ({ label, act });
/** After an answer or some homes. The form itself opens only when this is pressed. */
const enquire = (chat: Chat): Button => b("Send enquiry", chat.project ? `enquire:${chat.project}` : "enquire");
const closing = (chat: Chat) => [enquire(chat), talk(chat)];

export const startButtons = (chat: Chat): Button[] => [
  { label: "Find a home", act: "find", icon: "home" },
  { label: "Prices", act: "prices", icon: "price" },
  { label: "Loan and EMI", act: "emi", icon: "loan" },
  { label: "Book a visit", act: "visit", icon: "visit" },
  talk(chat),
];
/** Three more things to ask about a project, in turn, and a visit. All six come round. */
const projectButtons = (p: Project, now = ""): Button[] => {
  const all: [string, string][] = [["Prices", "price"], ["Sizes", "size"], ["Possession", "possession"], ["Location", "location"], ["RERA", "rera"]];
  const at = all.findIndex(([, subject]) => subject === now) + 1;
  return [...Array.from({ length: 3 }, (_, i) => all[(at + i) % all.length]).map(([label, subject]) => b(label, `${subject}:${p.slug}`)), b("Book a visit", `visit:${p.slug}`)];
};

export function greeting(project?: string, needs: Needs = {}): Turn {
  const p = get(project);
  const chat: Chat = { needs, project: p?.slug, shown: [] };
  const hello = "Hello, I am Sara, Sarkar Realty's automated assistant.";
  if (p) return { chat, reply: { text: [`${hello} You are looking at ${p.name}. What would you like to know?`], buttons: [...projectButtons(p), b("Something else", "menu"), talk(chat)] } };
  if (describeNeeds(needs)) return { chat, reply: { text: [`${hello} You told us earlier: ${describeNeeds(needs)}.`], buttons: [b("Show matching homes", "results"), b("Change my answers", "change"), b("Something else", "menu"), talk(chat)] } };
  return { chat, reply: { text: [`${hello} Shall we find you a home?`], buttons: startButtons(chat) } };
}

/* ---------- finding a home ---------- */

const questions = {
  area: () => ({ text: ["Which area would you like?"], buttons: [...areaOptions.map((a) => b(`${a.label} (${a.detail})`, `set:area:${a.value}`)), b("Any area", "set:area:any")] }),
  homes: () => ({ text: ["What size of home?"], buttons: [...homeChoices.map((h) => b(h.label, `set:homes:${h.value}`)), b("Any size", "set:homes:any")] }),
  budget: () => ({ text: ["What is your budget?"], buttons: [...BANDS.map((x) => b(x.label, `set:budget:${x.id}`)), b("Not sure yet", "set:budget:any")] }),
};
const nextQuestion = (n: Needs) => (["area", "homes", "budget"] as const).find((k) => n[k] === undefined);

const ask = (chat: Chat, key: "area" | "homes" | "budget", before: string[] = []): Turn => {
  const q = questions[key]();
  return { chat: { ...chat, asking: key }, mood: "curious", reply: { text: [...before, ...q.text], buttons: q.buttons } };
};

function results(chat: Chat, before: string[] = [], from = 0): Turn {
  const { exact, picks, total } = recommend(projectCards, chat.needs, from);
  const slugs = picks.map((x) => x.project.slug);
  const wish = describeNeeds(chat.needs);
  const next: Chat = { ...chat, asking: undefined, shown: slugs };
  const lead = from
    ? picks.length === 1 ? "Here is one more." : `Here are ${picks.length} more.`
    : exact
      ? `${picks.length === 1 ? "This home fits" : `These ${picks.length} homes fit best`}${wish ? `: ${wish}` : ""}.${total > picks.length ? ` ${total} match in all.` : ""}`
      : `No home here matches all of that${wish ? `: ${wish}` : ""}. These are the closest.`;
  const missing = nextQuestion(chat.needs);
  return {
    chat: next,
    mood: from ? undefined : exact ? "happy" : "caring",
    reply: {
      text: [...before, lead, ...(chat.needs.purpose === "invest" ? ["Returns are not guaranteed."] : [])],
      // One reason each: why it fits, or what is different
      cards: picks.map((x) => ({ slug: x.project.slug, why: [...x.misses, ...x.reasons.slice(-1)][0] })),
      buttons: [
        ...(total > from + picks.length ? [b("See more", `results:${from + picks.length}`)] : []),
        ...(slugs.length > 1 ? [b("Compare these", `compare:${slugs.join(",")}`)] : []),
        missing ? b({ area: "Choose an area", homes: "Choose a size", budget: "Set a budget" }[missing], `ask:${missing}`) : b("Change my answers", "change"),
        b("Book a visit", slugs.length === 1 ? `visit:${slugs[0]}` : "visit"),
        b("Send enquiry", slugs.length === 1 ? `enquire:${slugs[0]}` : "enquire"),
        talk(next),
      ],
    },
  };
}
/** Ask the next question, or show homes once there is enough to go on. */
const proceed = (chat: Chat, before: string[] = []): Turn => {
  const missing = nextQuestion(chat.needs);
  return missing ? ask(chat, missing, before) : results(chat, before);
};

/* ---------- one project ---------- */

const subjects: Record<string, string> = { price: "prices", size: "sizes", possession: "possession", location: "location", rera: "RERA", amenities: "amenities", plans: "floor plans", developer: "developer", about: "details", visit: "visit", brochure: "brochure", know: "details" };

const choose = (chat: Chat, subject: string, text: string): Turn => ({
  chat: { ...chat, subject },
  reply: { text: [text], buttons: live.map((p) => b(p.name, `${subject}:${p.slug}`)) },
});

function aboutProject(chat: Chat, subject: string, p: Project): Turn {
  const next: Chat = { ...chat, project: p.slug, subject: undefined, asking: undefined };
  const more = projectButtons(p, subject);
  const say = (text: string[], extra: Partial<Reply> = {}, buttons = more): Turn => ({ chat: next, reply: { text, ...extra, buttons: [...buttons, ...(subject === "know" ? [talk(next)] : closing(next))] } });
  switch (subject) {
    case "price":
      return say(
        [`These are the starting prices at ${p.name}: ${p.priceNote.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}. Please ask for the complete cost sheet.`],
        {
          rows: p.homes.map((h) => ({
            label: h.name,
            value: h.price === null ? (p.homes.every((x) => x.price === null) ? fromPrice(p.startingPrice, p.approximatePrice) : "On request") : (h.priceText ?? `From ${formatPrice(h.price)}`),
            detail: h.priceDetail,
          })),
        },
        [...more, { label: "Add taxes and charges", href: `/projects/${p.slug}#cost` }],
      );
    case "size":
      return say([`These are the carpet areas at ${p.name}.`], { rows: p.homes.map((h) => ({ label: h.name, value: formatCarpet(h.carpet, h.about) })) });
    case "possession":
      return p.possession.length
        ? say([`These are the possession dates we have for ${p.name}. Please check the current date on the ${reraSites[p.state].name} website.`], { rows: p.possession.map((d) => ({ label: d.label, value: d.value })) })
        : say([`I do not have a confirmed possession date for ${p.name}, so I will not guess. Our team can tell you the latest date.`]);
    case "location":
      return say([`${p.name} is at ${p.address}. I do not have checked distances or travel times, so please look at the map.`], {}, [{ label: "Open in Google Maps", href: mapUrl(p.mapQuery) }, ...more]);
    case "rera":
      return say([`This is the project registration of ${p.name}. Our own number as an agent is a different one.`], { rows: p.rera.map((r) => ({ label: r.phase ? `Project RERA, ${r.phase}` : "Project RERA", value: r.number })) }, [
        b("Our agent RERA", `agent:${p.state}`),
        { label: `${reraSites[p.state].name} website`, href: reraSites[p.state].url },
        ...more,
      ]);
    case "amenities":
      return say([`Amenities at ${p.name} include: ${p.amenities.join(", ")}.`, ...(p.amenitiesNote ? [p.amenitiesNote] : [])]);
    case "plans":
      return say([`The floor plans of ${p.name} are on its page.`], {}, [{ label: "See floor plans", href: `/projects/${p.slug}#plans` }, ...more]);
    case "developer":
      return say([`${p.name} is by ${p.developer}. ${disclaimers.channelPartner.split(".")[0]}.`]);
    case "know":
      return say([`What would you like to know about ${p.name}?`]);
    default:
      return say([`${p.name}, ${p.locality}. ${p.homesSummary} by ${p.developer}.`], { cards: [{ slug: p.slug }] });
  }
}

/** Her two choices, as the form names them. South Kolkata is two places: flats on EM Bypass, bungalows at Rajpur. */
const formStart = (chat: Chat, p?: Project): Partial<LeadInput> => {
  const { homes } = chat.needs;
  const area = p?.area ?? chat.needs.area;
  const south = p ? (p.slug === "srijan-nirvana" ? "Rajpur" : "EM Bypass") : homes === "bungalow" ? "Rajpur" : homes && homes !== "any" ? "EM Bypass" : "";
  return {
    lookingFor: homes === "any" ? NOT_SURE : homes ? homeLabel(homes) : "",
    area: !area || area === "any" ? "" : { "north-kolkata": "Madhyamgram", "south-kolkata": south, "sector-v": "Near Sector V", pune: "Hadapsar Pune" }[area],
  };
};

/** The small form. What she already knows goes along with it, so it is not asked again. */
const lead = (chat: Chat, need: Need, project?: string, brochure = false): Turn => {
  const p = get(project);
  const { area, homes } = chat.needs;
  const place = areas.find((a) => a.id === area);
  const budget = leadBudget(chat.needs);
  const known: Partial<LeadInput> = {
    need,
    interest: p?.name ?? (place ? `${place.name} (${place.places})` : ""),
    homeSize: homes && homes !== "any" ? homeLabel(homes) : "",
    budget: budget === NOT_SURE ? "" : budget,
    ...(brochure && { message: `Please send me the brochure${p ? ` of ${p.name}` : ""}.` }),
  };
  const text = brochure
    ? `To send the brochure${p ? ` of ${p.name}` : ""} we need your mobile number.`
    : need === "Site visit"
      ? `Let us set up a visit${p ? ` to ${p.name}` : ""}. We need your mobile number to agree the time.`
      : need === "Video call"
        ? "Let us set up a video call. We need your mobile number to agree the time."
        : need === "Call back"
          ? "We need your mobile number to call you back."
          : "Leave your name and number, and our team will call you about this.";
  return { chat: { ...chat, project: p?.slug ?? chat.project, asking: undefined }, reply: { text: [text], widget: { kind: "lead", known, start: formStart(chat, p) }, buttons: [talk(chat)] } };
};

/** "I want to sell my flat": a short form. No promise of a price, a buyer or a time. */
const sell = (chat: Chat, text = ""): Turn => ({
  chat: { ...chat, project: undefined, asking: undefined },
  reply: {
    text: ["You can sell through us too. Share a few details and our team will call you to discuss the next steps."],
    widget: { kind: "lead", known: { need: SELL }, start: { propertyType: readPropertyType(text) } },
    buttons: [{ label: "How selling works", href: "/sell#how" }, { label: "Ask on WhatsApp", href: whatsappUrl("Hello Sarkar Realty, I want to sell my property. Please tell me the next steps.") }],
  },
});

function compare(chat: Chat, slugs: string[]): Turn {
  const list = slugs.map(get).filter(known).slice(0, 3) as Project[];
  if (list.length < 2) {
    const first = list[0] ?? get(chat.project);
    if (first)
      return {
        chat,
        reply: { text: [`Compare ${first.name} with which one?`], buttons: live.filter((p) => p !== first).map((p) => b(p.name, `compare:${first.slug},${p.slug}`)) },
      };
    return {
      chat,
      reply: {
        text: ["Which homes would you like to compare?"],
        buttons: [
          b("The two in Madhyamgram", "compare:dtc-good-earth,srijan-spacia"),
          b("The two in South Kolkata", "compare:srijan-orizon,srijan-nirvana"),
          b("Another pair", "pick"),
        ],
      },
    };
  }
  return {
    chat: { ...chat, shown: list.map((p) => p.slug) },
    reply: {
      text: ["Here are the starting prices. They do not all include the same things, so please read the notes."],
      rows: list.map((p) => ({ label: p.name, value: fromPrice(p.startingPrice, p.approximatePrice), detail: `${p.homesSummary}, ${p.locality}. ${p.priceNote}.`, act: `about:${p.slug}` })),
      buttons: [{ label: "Open the full comparison", href: `/compare?homes=${list.map((p) => p.slug).join(",")}` }, b("Book a visit", "visit"), b("Send enquiry", "enquire"), talk(chat)],
    },
  };
}

/* ---------- limits ---------- */

const limits: Record<Guard, string> = {
  discount: "I cannot give or promise a discount. Our team can help with negotiation, so please ask directly.",
  returns: "I cannot promise a profit. Property appreciation and rental returns are not guaranteed, and I do not give investment advice.",
  loan: "Only the bank can approve a loan, so I cannot say if yours will be. I can estimate the EMI once you have a rate.",
  legal: "I cannot give legal or tax advice, so please ask a lawyer or a tax adviser. For the charges on a project, ask for its cost sheet.",
  availability: "I do not know which homes are still open today. Please ask our team for the current position.",
  elsewhere: "I can only help with the new homes on this website. For anything else, please ask our team.",
};

function limited(chat: Chat, found: Guard[]): Turn {
  const p = get(chat.project);
  const next = found.includes("loan") ? [b("Estimate the EMI", "emi")] : [];
  return { chat, reply: { text: found.map((g) => limits[g]), buttons: [...closing(chat), ...next, ...(p ? [b(`Prices at ${p.name}`, `price:${p.slug}`)] : [b("Prices", "prices")]), b("Find a home", "find")] } };
}

const unsure = (chat: Chat): Turn => ({ chat, unsure: true, reply: { text: ["I am not sure I understood that. Pick one of these, or ask our team."], buttons: [b("Find a home", "find"), b("Prices", "prices"), b("Locations", "locations"), b("Compare homes", "compare"), b("Loan and EMI", "emi"), b("Book a visit", "visit"), talk(chat)] } });

function emi(chat: Chat, loan: Reading["loan"] = {}): Turn {
  const { amount, rate, years } = loan;
  const more: Button[] = [{ label: "Full cost planner", href: "/#cost" }, talk(chat)];
  const r = amount && known(rate) && years ? calculateEmi(amount, rate!, years) : null;
  if (r)
    return {
      chat,
      reply: {
        text: [`About ${formatRupees(r.monthly)} a month.`, `That is for ${formatPrice(amount!)} at ${rate}% over ${years} years. Estimate only. Your bank decides the final figures.`],
        buttons: [b("Try other figures", "emi"), { label: "Full cost planner", href: "/#cost" }, ...closing(chat)],
      },
    };
  return { chat, reply: { text: ["Enter the loan, the interest rate your bank offers, and the years. I do not guess a rate."], widget: { kind: "emi", amount, rate, years }, buttons: more } };
}

/* ---------- about us ---------- */

function agentRera(chat: Chat, only?: (typeof agentStates)[number]): Turn {
  const states = agentStates.filter((s) => !only || s === only);
  return {
    chat,
    reply: {
      text: [`${states.length > 1 ? "These are our own RERA registrations" : "This is our own RERA registration"} as a real estate agent. Each project has a separate number.`],
      rows: states.map((s) => {
        const r = company.agentRera[s];
        return { label: `Agent RERA, ${r.state}`, value: r.number, detail: `Registered to ${r.registeredTo}. Valid until ${formatDay(r.validUntil)}.` };
      }),
      buttons: [b("RERA of a project", "rera"), ...states.map((s) => ({ label: `${reraSites[s].name} website`, href: reraSites[s].url })), ...closing(chat)],
    },
  };
}

function office(chat: Chat, text = ""): Turn {
  const t = normalise(text);
  const first = /\b(pune|mumbai|delhi|bangalore|maharashtra)\b/.test(t) ? "We do not list an office there. " : "";
  const hours = /\b(hours?|timings?|time|open|close|closed|sunday|khola|khula|kab|kokhon)\b/.test(t) ? " I do not have office hours to share, so please message our team before you come." : "";
  return {
    chat,
    reply: { text: [`${first}Our office is at ${company.address}.${hours}`], buttons: [{ label: "Open in Google Maps", href: officeMapUrl }, b("Book a visit", "visit"), ...closing(chat)] },
  };
}

/* ---------- button presses ---------- */

export function act(chat: Chat, action: string): Turn {
  const [name, a, c, d] = action.split(":");
  const p = get(a);
  switch (name) {
    case "menu":
      return { chat: { ...chat, asking: undefined }, reply: { text: ["What would you like to do?"], buttons: startButtons(chat) } };
    case "results":
      return results(chat, [], Number(a) || 0);
    case "agent":
      return agentRera(chat, a as (typeof agentStates)[number] | undefined);
    case "office":
      return office(chat);
    case "pick":
      return { chat, reply: { text: ["Which home would you like to start with?"], buttons: live.map((x) => b(x.name, `compare:${x.slug}`)) } };
    case "help": {
      // "Help me choose": carry on from what the buyer has already told us
      const wish = describeNeeds(chat.needs);
      if (!wish) return ask(chat, "area", ["I can help you choose. Three short questions."]);
      return { chat, reply: { text: [`You asked for: ${wish}. What would you like to do?`], buttons: [b("Show the closest homes", "results"), b("Change area", "ask:area"), b("Change size", "ask:homes"), b("Change budget", "ask:budget"), talk(chat)] } };
    }
    case "find":
      // A new search starts with the first question
      return ask({ ...chat, needs: { purpose: chat.needs.purpose, when: chat.needs.when } }, "area");
    case "ask":
      return ask(chat, a as "area");
    case "change":
      return { chat, reply: { text: ["What would you like to change?"], buttons: [b("Area", "ask:area"), b("Size", "ask:homes"), b("Budget", "ask:budget"), b("Start a new search", "find")] } };
    case "set": {
      const band = BANDS.find((x) => x.id === c);
      const value = c === "any" ? "any" : a === "budget" ? band && { from: band.from, to: band.to, label: band.label } : c;
      const next = proceed({ ...chat, asking: undefined, needs: { ...chat.needs, [a]: value } });
      // "Not sure yet" about the budget
      return a === "budget" && c === "any" && next.mood !== "happy" ? { ...next, mood: "thinking" } : next;
    }
    case "prices":
      return {
        chat: { ...chat, subject: "price" },
        reply: {
          text: ["Here are our starting prices, lowest first. Tap a project for the price of each size."],
          rows: [...live].sort((x, y) => x.startingPrice - y.startingPrice).map((x) => ({ label: x.name, value: fromPrice(x.startingPrice, x.approximatePrice), detail: x.priceNote, act: `price:${x.slug}` })),
          buttons: [b("Find a home", "find"), b("Locations", "locations"), b("Compare homes", "compare"), ...closing(chat)],
        },
      };
    case "locations":
      return {
        chat,
        reply: {
          text: [`Our ${live.length === 6 ? "six " : ""}current projects are in these areas. Tap one to see its homes.`],
          rows: areas.map((x) => ({ label: x.name, value: live.filter((q) => q.area === x.id).map((q) => q.name).join(", "), detail: x.places, act: `area:${x.id}` })),
          buttons: [b("Find a home", "find"), b("Compare homes", "compare"), ...closing(chat)],
        },
      };
    case "area": {
      const inArea = live.filter((x) => x.area === a);
      if (!inArea.length) return unsure(chat);
      const next: Chat = { ...chat, needs: { ...chat.needs, area: inArea[0].area }, shown: inArea.map((x) => x.slug) };
      return { chat: next, reply: { text: [`${inArea.length === 1 ? "This is our project" : "These are our projects"} ${areaName(inArea[0].area).replace(/^(?!Near )/, "in ").replace(/^Near /, "near ")}.`], cards: inArea.map((x) => ({ slug: x.slug })), buttons: [b("Other areas", "locations"), b("Find a home", "find"), b("Send enquiry", inArea.length === 1 ? `enquire:${inArea[0].slug}` : "enquire"), talk(next)] } };
    }
    case "compare":
      return compare(chat, a ? a.split(",") : chat.shown.length > 1 ? chat.shown : []);
    case "emi":
      return emi(chat, { amount: Number(a) || undefined, rate: c === undefined || c === "" ? undefined : Number(c), years: Number(d) || undefined });
    case "visit":
      return lead(chat, "Site visit", a ?? chat.project);
    case "video":
      return lead(chat, "Video call", a ?? chat.project);
    case "callback":
      return lead(chat, "Call back", a ?? chat.project);
    case "enquire":
      return lead(chat, "Buy a home", a ?? chat.project);
    case "sell":
      return sell(chat);
    // The form was closed. She goes on with the conversation and does not ask again.
    case "later": {
      const now = get(chat.project);
      return { chat, reply: { text: ["No problem. What would you like to know next?"], buttons: [...(now ? [...projectButtons(now), b("Something else", "menu")] : startButtons(chat).slice(0, -1)), talk(chat)] } };
    }
    case "brochure":
      return p ? lead(chat, "Call back", p.slug, true) : choose(chat, "brochure", "Which project's brochure would you like?");
    default:
      return !subjects[name] ? unsure(chat) : p ? aboutProject(chat, name, p) : choose(chat, name, `Which project's ${subjects[name]} would you like?`);
  }
}

/** Always plain about not being a person. */
function who(chat: Chat, text: string): Turn {
  const t = normalise(text);
  const connect = "I can connect you with our team on WhatsApp.";
  const answer = /\b(human|person|real|live|actual|employee|agent|woman|girl|man|insaan|insan|manush)\b/.test(t)
    ? `No, I am an automated assistant. ${connect}`
    : /\b(robot|bot|chatbot|ai|machine|computer|automated)\b/.test(t)
      ? `Yes, I am an automated assistant, not a person. ${connect}`
      : `I am Sara, Sarkar Realty's automated assistant. ${connect}`;
  return { chat, reply: { text: [answer], buttons: [b("Find a home", "find"), b("Call me back", "callback"), talk(chat)] } };
}

/* ---------- typed messages ---------- */

export const say = (chat: Chat, text: string): Turn => answer(chat, understand(text), text);

/** Turns a reading of the message, made by the rules or by the optional AI, into one of the answers above. */
export function answer(chat: Chat, r: Reading, text = ""): Turn {
  const named = r.projects.map(get).filter(known) as Project[];
  const here: Chat = named.length === 1 ? { ...chat, project: named[0].slug } : chat;

  if (r.hasPhone) {
    const t = r.intent === "sell" ? sell(chat, text) : lead(here, "Call back", here.project);
    return { ...t, reply: { ...t.reply, text: ["Please put your number in this form, so that you can also agree to be contacted. I have not saved it from your message."] } };
  }
  if (r.intent === "sell") return sell(chat, text);
  if (r.guards.length) {
    // "Loan and EMI" questions with figures are fine. Everything else here has a fixed, honest answer.
    return limited(here, r.guards);
  }
  if (isEmpty(r) && chat.asking === "budget") {
    const budget = readBareBudget(text);
    if (budget) return proceed({ ...chat, asking: undefined, needs: { ...chat.needs, budget } });
  }
  if (isEmpty(r) && chat.asking && /\b(any|anything|no|koi bhi|jekono|kuch bhi|not sure|pata nahi|jani na)\b/i.test(text)) return act(chat, `set:${chat.asking}:any`);
  if (isEmpty(r) && /\b(not sure|unsure|confus\w*|don ?t know|do not know|help me|pata nahi|samajh nahi|jani na|bujhte parchi na)\b/.test(normalise(text))) return { ...act(chat, "help"), mood: "thinking" };
  if (isEmpty(r)) return unsure(chat);

  // About Sarkar Realty itself, unless a project is named
  if (r.intent === "agent" && (!named.length || /\b(agent|broker|sarkar|monotosh)\b/i.test(text)))
    return agentRera(chat, /\b(pune|maharashtra|maharera)\b/i.test(text) ? "MH" : /\b(kolkata|calcutta|bengal|wb)\b/i.test(text) ? "WB" : undefined);
  if (r.intent === "office" && !named.length) return office(chat, text);
  if (r.intent === "who") return who(chat, text);

  if (named.length > 1) return compare(here, named.map((p) => p.slug));

  const said = Object.entries(r.needs).filter(([k, v]) => v !== undefined && k !== "purpose");
  const project = named[0] ?? get(chat.project);
  const subject = r.intent;

  // About one project: named in the message, or the one already being talked about
  if (named.length || (project && !r.needs.area && !r.needs.budget && !r.otherPlace && subject && ["price", "size", "possession", "location", "rera", "amenities", "plans", "developer"].includes(subject))) {
    if (subject === "visit") return lead(here, "Site visit", project!.slug);
    if (subject === "video") return lead(here, "Video call", project!.slug);
    if (subject === "callback") return lead(here, "Call back", project!.slug);
    if (subject === "enquire") return lead(here, "Buy a home", project!.slug);
    if (subject === "brochure") return lead(here, "Call back", project!.slug, true);
    if (subject === "compare") return compare(here, [project!.slug]);
    if (subject === "emi") return emi(here, r.loan);
    if (subject === "agent") return aboutProject(here, "rera", project!);
    return aboutProject(here, subject && subjects[subject] ? subject : r.needs.homes ? "price" : "about", project!);
  }

  if (subject === "emi") return emi(here, r.loan);
  if (r.otherPlace && !r.needs.area) {
    const place = r.otherPlace.replace(/\b\w/g, (x) => x.toUpperCase());
    return { chat, mood: "caring", reply: { text: [`We do not have a project in ${place} on this website now. Our current areas are Madhyamgram, EM Bypass, Rajpur, Mahisbathan near Sector V, and Hadapsar in Pune.`], buttons: [b("See the areas", "locations"), b("Find a home", "find"), talk(chat)] } };
  }

  if (said.length) {
    const purpose = r.needs.purpose ?? chat.needs.purpose;
    // Two or more facts make a new search. One fact adds to what we already know.
    const needs: Needs = said.length > 1 ? { when: chat.needs.when, purpose, ...r.needs } : { ...chat.needs, purpose, ...Object.fromEntries(said) };
    const next: Chat = { ...chat, needs, asking: undefined };
    const inArea = live.filter((p) => p.area === r.needs.area);
    if (subject === "price" && said.length === 1 && inArea.length === 1) return aboutProject(next, "price", inArea[0]);
    if (subject === "price" && said.length === 1 && inArea.length)
      return {
        chat: next,
        reply: {
          text: [`Starting prices in ${areaName(inArea[0].area)}.`],
          rows: inArea.map((p) => ({ label: p.name, value: fromPrice(p.startingPrice, p.approximatePrice), detail: p.priceNote, act: `price:${p.slug}` })),
          buttons: [b("Set a budget", "ask:budget"), b("Book a visit", "visit"), ...closing(next)],
        },
      };
    if (subject === "visit") return lead(next, "Site visit");
    if (subject === "video") return lead(next, "Video call");
    if (subject === "callback") return lead(next, "Call back");
    const count = [needs.area, needs.homes, needs.budget].filter(known).length;
    return count > 1 ? results(next) : proceed(next);
  }

  switch (subject) {
    case "visit":
    case "video":
    case "callback":
      return act(chat, subject);
    case "enquire":
      // "I am interested in investing" is about the search, not a request to be called
      return r.needs.purpose ? proceed({ ...chat, needs: { ...chat.needs, purpose: r.needs.purpose } }, r.needs.purpose === "invest" ? ["Returns are not guaranteed."] : []) : act(chat, "enquire");
    case "brochure":
      return act(chat, chat.project ? `brochure:${chat.project}` : "brochure");
    case "compare":
      return act(chat, "compare");
    case "price":
      return act(chat, "prices");
    case "location":
      return act(chat, "locations");
    case "talk":
      return { chat, reply: { text: [`Our team is on WhatsApp and on ${company.phoneDisplay}. Your needs are already written in the message, and you can change it before you send it.`], buttons: [talk(chat), b("Call me back", "callback")] } };
    case "hello":
      return { chat, reply: { text: ["Hello, I am Sara, an automated assistant. How can I help?"], buttons: startButtons(chat) } };
    case "thanks":
      return { chat, reply: { text: ["You are welcome. Is there anything else?"], buttons: startButtons(chat) } };
    case "saved":
      return { chat, reply: { text: ["The homes you saved are on one page."], buttons: [{ label: "Open saved homes", href: "/saved" }, b("Find a home", "find")] } };
    case "find":
      return proceed(chat);
    case null:
      return r.city ? ask(chat, "area", ["We have projects in three parts of Kolkata."]) : r.needs.purpose ? proceed({ ...chat, needs: { ...chat.needs, purpose: r.needs.purpose } }, r.needs.purpose === "invest" ? ["Returns are not guaranteed."] : []) : unsure(chat);
    default:
      // Possession, sizes, RERA, floor plans, amenities or developer without a project
      return choose(chat, subject, `Which project's ${subjects[subject]} would you like?`);
  }
}
