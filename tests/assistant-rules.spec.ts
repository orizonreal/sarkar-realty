import { expect, test } from "@playwright/test";
import { projects } from "../content/projects";
import { act, greeting, say, type Turn } from "../lib/assistant/reply";
import { understand } from "../lib/assistant/understand";
import { formatPrice } from "../lib/format";

// No browser needed, so once is enough.
test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium-1440"));

const ask = (text: string, project?: string) => say(greeting(project).chat, text);
const words = (t: Turn) => [...t.reply.text, ...(t.reply.rows ?? []).flatMap((r) => [r.label, r.value, r.detail ?? ""]), ...(t.reply.cards ?? []).map((c) => c.why ?? "")].join(" ").replace(/\u00a0/g, " ").trim();
const cards = (t: Turn) => (t.reply.cards ?? []).map((c) => c.slug);

test("finds homes from short, mixed and misspelt messages", () => {
  const cases: [string, string[]][] = [
    ["3bhk under 1 cr", ["srijan-orizon", "srijan-spacia", "dtc-good-earth"]],
    ["madhyamgram 50 lakh", ["dtc-good-earth"]],
    ["madhyamgram 60 lakh", ["dtc-good-earth"]],
    ["madhyamgarm me 2 bhk chahiye", ["dtc-good-earth"]],
    ["modhyomgram e 3 bhk flat chai 85 lakh er moddhe", ["srijan-spacia", "dtc-good-earth"]],
    ["2.5 crore near sector v", ["crown-at-aquaview"]],
    ["sector 5 ke paas 3 bhk 2.5 cr tak", ["crown-at-aquaview"]],
    ["bungalow in rajpur", ["srijan-nirvana"]],
    ["double bedroom flat in pune", ["majestique-rhythm-county"]],
    ["pune 70 to 80 lakh", ["majestique-rhythm-county"]],
    ["hadapsar 2bhk 75 lakh", ["majestique-rhythm-county"]],
    ["em bypass 3 bhk 90 lakh", ["srijan-orizon"]],
    ["4 bhk above 2 crore", ["crown-at-aquaview"]],
  ];
  for (const [text, slugs] of cases) {
    // One missing answer is asked for first. "Any" keeps the match as it is.
    let t = ask(text);
    while (t.chat.asking) t = act(t.chat, `set:${t.chat.asking}:any`);
    expect(cards(t), text).toEqual(slugs);
  }
});

test("reads money the way people write it", () => {
  const budget = (text: string) => {
    const b = understand(text).needs.budget;
    return b && b !== "any" ? [b.from, b.to] : undefined;
  };
  expect(budget("under 1 cr")).toEqual([0, 10_000_000]);
  expect(budget("50 lakh")).toEqual([0, 5_000_000]);
  expect(budget("50L")).toEqual([0, 5_000_000]);
  expect(budget("80 lac")).toEqual([0, 8_000_000]);
  expect(budget("1.2 crores")).toEqual([0, 12_000_000]);
  expect(budget("Rs 60,00,000")).toEqual([0, 6_000_000]);
  expect(budget("₹75 lakh")).toEqual([0, 7_500_000]);
  expect(budget("1 crore se upar")?.[0]).toBe(10_000_000);
  expect(budget("call 9830012345")).toBeUndefined();
  expect(budget("3 bhk")).toBeUndefined();
  // Only in answer to "What is your budget?"
  const asked = act(act(act(greeting().chat, "find").chat, "set:area:any").chat, "set:homes:any").chat;
  expect(say(asked, "60").chat.needs.budget).toMatchObject({ to: 6_000_000 });
  expect(say(asked, "1.5").chat.needs.budget).toMatchObject({ to: 15_000_000 });
});

test("answers about one project, from its own facts", () => {
  const cases: [string, RegExp][] = [
    ["good earth price", /₹48 lakh.*₹60 lakh/],
    ["good erth dam koto", /₹48 lakh/],
    ["gud earth ka daam kitna hai", /₹48 lakh/],
    ["rythm county kitne ka hai", /₹69,82,400/],
    ["spacia possession kab milega", /2030.*31 December 2032/],
    ["posession date of orizon", /2031/],
    ["is crown rera approved", /WBRERA\/P\/NOR\/2025\/002592/],
    ["nirvana carpet area", /1,163 sq ft/],
    ["where is spacia", /Jessore Road South/],
    ["how far is the metro from spacia", /do not have checked distances/],
    ["who is the builder of orizon", /Srijan/],
    ["gst on crown", /including GST and EDC/],
  ];
  for (const [text, answer] of cases) expect(words(ask(text)), text).toMatch(answer);
  // Nirvana has no confirmed date, so none may be given
  expect(words(ask("nirvana possession kobe pabo"))).toMatch(/do not have a confirmed possession date.*will not guess/);
});

test("knows which project page it is on", () => {
  expect(greeting("srijan-spacia").reply.text[0]).toContain("You are looking at Srijan Spacia");
  expect(words(ask("price?", "srijan-spacia"))).toContain("₹81.30 lakh");
  expect(words(ask("possession kab milega", "srijan-spacia"))).toContain("31 December 2032");
  expect(ask("book a visit", "srijan-spacia").reply.widget).toMatchObject({ kind: "lead", meet: "visit", project: "srijan-spacia" });
  // Without a project it asks which one
  expect(words(ask("possession kab milega"))).toBe("Which project's possession would you like?");
});

test("politely refuses what nobody can promise", () => {
  const cases: [string, RegExp][] = [
    ["Can I get a 10% discount?", /cannot give or promise a discount/],
    ["10% kam karo", /cannot give or promise a discount/],
    ["guaranteed profit chahiye", /cannot promise a profit.*not guaranteed/],
    ["I want a 10% discount and guaranteed profit", /discount.*cannot promise a profit/],
    ["will the price double in 3 years", /do not give investment advice/],
    ["loan approve hoga?", /Only the bank can approve a loan/],
    ["can I save income tax on this", /cannot give legal or tax advice/],
    ["is 3 bhk available in spacia", /do not know which homes are still open/],
    ["flat for rent", /only help with the new homes/],
  ];
  for (const [text, answer] of cases) {
    const t = ask(text);
    expect(words(t), text).toMatch(answer);
    expect(words(t), "a refusal never quotes a number as an offer").not.toMatch(/₹|%/);
    expect(t.reply.buttons.some((b) => "href" in b && b.href.includes("wa.me")), `${text} offers a person`).toBe(true);
  }
});

test("other subjects lead to the right place", () => {
  expect(ask("emi for 50 lakh at 8.5% for 20 years").reply.text[0]).toBe("About ₹43,391 a month.");
  expect(ask("home loan emi").reply.widget).toMatchObject({ kind: "emi" });
  expect(words(ask("home loan emi")), "no rate is guessed").not.toMatch(/\d ?%/);
  expect(ask("video call from dubai").reply.widget).toMatchObject({ kind: "lead", meet: "video" });
  expect(ask("ghor dekhte chai").reply.widget).toMatchObject({ kind: "lead", meet: "visit" });
  expect(ask("please call me back").reply.widget).toMatchObject({ kind: "lead", meet: "call" });
  expect(ask("broucher of nirvana").reply.widget).toMatchObject({ brochure: true, project: "srijan-nirvana" });
  expect(ask("new town me flat hai?").reply.text[0]).toContain("do not have a project in New Town");
  expect(ask("are you a robot").reply.text[0]).toContain("automated assistant, not a person");
  for (const text of ["Are you human?", "are you a real person", "is this a real human", "am I talking to a person?", "Are you an agent?", "aap insaan ho?"])
    expect(ask(text).reply.text, text).toEqual(["No, I am an automated assistant. I can connect you with Monotosh on WhatsApp."]);
  expect(ask("who are you").reply.text[0]).toContain("I am Sara, Sarkar Realty's automated assistant.");
  expect(ask("namaste").reply.text[0]).toContain("automated assistant");
  expect(words(ask("compare spacia and good earth"))).toMatch(/₹81.30 lakh/);
  // A phone number typed in the chat is not kept. It has to go through the form with its consent box.
  const number = ask("my number is 9830012345");
  expect(number.reply.widget).toMatchObject({ kind: "lead", meet: "call" });
  expect(JSON.stringify(number)).not.toContain("9830012345");
  // Unclear: says so, and still offers buttons and WhatsApp
  const lost = ask("asdf qwer");
  expect(lost.unsure).toBe(true);
  expect(lost.reply.buttons.length).toBeGreaterThan(5);
});

test("talk to Monotosh carries the buyer's needs", () => {
  const t = ask("3 bhk madhyamgram 85 lakh");
  const link = t.reply.buttons.find((b) => b.label === "Talk to Monotosh on WhatsApp") as { href: string };
  const text = decodeURIComponent(link.href);
  expect(text).toContain("wa.me/918444911007");
  expect(text).toContain("I am looking for: 3 BHK, North Kolkata (Madhyamgram), up to ₹85 lakh.");
});

test("gives our own RERA numbers and the office address, and keeps them apart from a project's", () => {
  const WB = "WBRERA/A/SOU/2025/000652";
  const MH = "A031262606476";
  for (const text of ["what is your agent rera number", "are you rera registered?", "your rera no", "agent licence number", "is sarkar realty registered with rera", "apnar rera number"]) {
    expect(words(ask(text)), text).toContain(`${WB} Registered to Monotosh Sarkar. Valid until 9 March 2030.`);
    expect(words(ask(text)), text).toContain(`${MH} Registered to Sarkar Realtor Monotosh Sarkar. Valid until 17 December 2031.`);
  }
  expect(words(ask("your agent rera in maharashtra"))).not.toContain(WB);
  expect(words(ask("your agent rera for kolkata"))).not.toContain(MH);
  // A project's own number, and never ours in its place
  for (const text of ["rera number of spacia", "is crown rera approved", "nirvana registration number"]) {
    expect(words(ask(text)), text).toContain("project registration");
    expect(words(ask(text)), text).not.toMatch(/WBRERA\/A\/|A031262606476/);
  }
  expect(words(ask("rera number"))).toContain("Which project's");
  for (const text of ["where is your office", "office address", "apnader office kothay", "sarkar realty address", "office ka address kya hai"]) {
    const t = ask(text);
    expect(words(t), text).toContain("P97 Kanungo Park, Kolkata 700084, West Bengal");
    expect(t.reply.buttons, text).toContainEqual({ label: "Open in Google Maps", href: "https://www.google.com/maps/search/?api=1&query=P97%20Kanungo%20Park%2C%20Kolkata%20700084%2C%20West%20Bengal" });
  }
  // Nothing is made up
  expect(words(ask("what are your office hours"))).toMatch(/do not have office hours/);
  expect(words(ask("do you have an office in pune"))).toMatch(/do not list an office there/);
  // A project's place is still the project's
  expect(words(ask("where is spacia"))).not.toContain("Kanungo");
});

test("never shows more than three homes at once, then the next ones", () => {
  let t = act(act(act(act(greeting().chat, "find").chat, "set:area:any").chat, "set:homes:any").chat, "set:budget:any");
  const all = [...cards(t)];
  expect(all).toHaveLength(3);
  for (;;) {
    const more = t.reply.buttons.find((b) => b.label === "See more");
    if (!more || !("act" in more)) break;
    t = act(t.chat, more.act);
    expect(cards(t).length).toBeLessThanOrEqual(3);
    all.push(...cards(t));
  }
  expect(new Set(all).size, "every home once").toBe(projects.filter((p) => p.published).length);
  expect(all.length).toBe(new Set(all).size);
});

test("each expression belongs to the right moment", () => {
  expect(ask("find a home").mood).toBe("curious");
  expect(ask("3bhk under 1 cr").mood).toBe("happy");
  expect(ask("bungalow in pune under 40 lakh").mood).toBe("caring");
  expect(ask("flat in mumbai").mood).toBe("caring");
  expect(ask("I am not sure").mood).toBe("thinking");
  for (const text of ["asdf qwer", "good earth price", "your office", "Are you human?", "namaste", "10% discount", "book a visit"]) expect(ask(text).mood, text).toBeUndefined();
});

test("every button leads somewhere, and every price shown is one of ours", () => {
  // All prices the site knows, written as the site writes them
  const known = new Set(
    projects.flatMap((p) => [p.startingPrice, ...p.homes.map((h) => h.price)].filter((x): x is number => x !== null).map((x) => formatPrice(x))),
  );
  const seen = new Set<string>();
  let queue: { turn: Turn; path: string }[] = [undefined, ...projects.map((p) => p.slug)].map((slug) => ({ turn: greeting(slug), path: slug ?? "home" }));
  for (let depth = 0; depth < 5; depth++) {
    const next: typeof queue = [];
    for (const { turn, path } of queue)
      // Buttons, facts that can be pressed, and "Ask about it" on a home
      for (const b of [...turn.reply.buttons, ...(turn.reply.rows ?? []).flatMap((r) => (r.act ? [{ label: r.label, act: r.act }] : [])), ...(turn.reply.cards ?? []).map((c) => ({ label: "Ask about it", act: `know:${c.slug}` }))]) {
        if (!("act" in b)) {
          expect(b.href, path).toMatch(/^(\/|https:\/\/)/);
          continue;
        }
        const key = `${b.act}|${turn.chat.project}|${JSON.stringify(turn.chat.needs)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const t = act(turn.chat, b.act);
        const where = `${path} > ${b.label}`;
        expect(t.unsure, where).toBeFalsy();
        expect(t.reply.text.length, where).toBeGreaterThan(0);
        expect(t.reply.buttons.length, where).toBeGreaterThan(0);
        const labels = t.reply.buttons.map((x) => x.label);
        expect(new Set(labels).size, `${where}: repeated buttons`).toBe(labels.length);
        // What the visitor chose is repeated back, and is not one of our prices
        const budget = t.chat.needs.budget;
        const own = budget && budget !== "any" ? words(t).replace(new RegExp(budget.label, "gi"), "") : words(t);
        for (const [price] of own.matchAll(/₹[\d.]+ (lakh|crore)/g)) expect(known, `${where}: ${price}`).toContain(price);
        next.push({ turn: t, path: where });
      }
    queue = next;
  }
  expect(seen.size).toBeGreaterThan(300);
});
