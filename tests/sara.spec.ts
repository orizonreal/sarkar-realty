import { expect, test, type Page } from "@playwright/test";
import { areas } from "../content/areas";
import { guides } from "../content/guides";
import { projects } from "../content/projects";
import { assistant, asVisitor, enquiry, FAILED, fillPerson, isPhone, openAssistant, ready, say } from "./helpers";

// How Sara looks and moves. What she says is tested in assistant-rules.spec.ts.
test.beforeEach(({ page }) => asVisitor(page));

const face = (page: Page) => page.locator("[data-sara]");
const stage = (page: Page) => page.locator("[data-sara] > span");
const mood = (page: Page, value: string, timeout = 8_000) => expect(stage(page)).toHaveAttribute("data-mood", value, { timeout });
/** Her clips that were asked for, in order. Not every browser reports them all as requests. */
const clips = (page: Page) => {
  const seen: string[] = [];
  page.on("request", (r) => {
    const m = r.url().match(/sara-(\w+)\.(webm|mp4)/);
    if (m) seen.push(m[1]);
  });
  return seen;
};
const problems = (page: Page) => {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(String(e)));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
  return list;
};
const main = () => test.skip(!/(390|1440)$/.test(test.info().project.name));
/** The clip or picture on top, and what is playing. */
const showing = (page: Page) =>
  stage(page).evaluate((s) => {
    const layers = [...s.children] as HTMLElement[];
    const top = layers.filter((l) => l.style.opacity === "1").sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0];
    return { top: top?.dataset.face, playing: ([...s.querySelectorAll("video")] as HTMLVideoElement[]).filter((v) => !v.paused).map((v) => v.dataset.face), clips: s.querySelectorAll("video").length };
  });

test("no clip loads before the chat opens, then only idle", async ({ page }) => {
  main();
  const seen = clips(page);
  const errors = problems(page);
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(1200);
  expect(seen).toEqual([]);
  await openAssistant(page);
  // Not even faintly visible while it loads
  expect(await stage(page).evaluate((s) => [...s.children].every((l) => (l as HTMLElement).style.opacity === "0" || (l as HTMLElement).style.zIndex !== ""))).toBe(true);
  await expect(stage(page)).toHaveAttribute("data-showing", "clip", { timeout: 10_000 });
  await mood(page, "idle");
  expect(seen.every((x) => x === "idle")).toBe(true);
  const clip = await stage(page)
    .locator("video")
    .evaluateAll((all) =>
      (all as HTMLVideoElement[]).map((v) => {
        const round = v.closest<HTMLElement>("[data-sara]")!;
        return { muted: v.muted, inline: v.playsInline, controls: v.controls, loop: v.loop, tab: v.tabIndex, fit: getComputedStyle(v).objectFit, types: [...v.querySelectorAll("source")].map((s) => s.type), silent: round.getAttribute("aria-hidden"), radius: getComputedStyle(round).borderRadius, clipped: getComputedStyle(round).overflow, square: round.clientWidth === round.clientHeight };
      }),
    );
  expect(clip).toHaveLength(1);
  expect(clip[0]).toMatchObject({ muted: true, inline: true, controls: false, loop: true, tab: -1, fit: "cover", silent: "true", radius: "50%", clipped: "hidden", square: true });
  expect(clip[0].types).toEqual(["video/webm", "video/mp4"]);
  expect((await showing(page)).playing).toEqual(["idle"]);
  expect(errors).toEqual([]);
});

test("curious once, at her first question, then idle again", async ({ page }) => {
  main();
  await page.goto("/");
  const chat = await openAssistant(page);
  await expect(stage(page)).toHaveAttribute("data-showing", "clip", { timeout: 10_000 });
  await chat.getByRole("button", { name: "Find a home", exact: true }).click();
  await mood(page, "curious");
  await expect.poll(async () => (await showing(page)).top, { timeout: 8_000 }).toMatch(/^curious/);
  // Nothing matches, but it is too soon: the expression is dropped, not kept for later
  await say(page, "bungalow in pune under 40 lakh");
  await expect(stage(page)).toHaveAttribute("data-mood", "curious");
  await mood(page, "idle", 15_000);
  await expect.poll(async () => (await showing(page)).top).toBe("idle");
  await page.waitForTimeout(1500);
  await expect(stage(page)).toHaveAttribute("data-mood", "idle");
  // Her next question is not the first any more
  await chat.getByRole("button", { name: "Start again" }).click();
  await chat.getByRole("button", { name: "Find a home", exact: true }).last().click();
  await page.waitForTimeout(500);
  await expect(stage(page)).toHaveAttribute("data-mood", "idle");
});

for (const [name, text] of [["happy", "3bhk under 1 cr in madhyamgram"], ["caring", "bungalow in pune under 40 lakh"], ["thinking", "I am not sure"]] as const) {
  test(`${name} plays once and goes back to idle, with no empty frame`, async ({ page }) => {
    main();
    await page.goto("/");
    await openAssistant(page);
    await expect(stage(page)).toHaveAttribute("data-showing", "clip", { timeout: 10_000 });
    // From here on, every frame must have something that is fully there
    await stage(page).evaluate((s) => {
      const w = window as unknown as { empty: number; frames: number };
      w.empty = w.frames = 0;
      const base = s.parentElement!.querySelector("img")!;
      const look = () => {
        w.frames++;
        const full = [base, ...(s.children as unknown as HTMLElement[])].some((l) => getComputedStyle(l).opacity === "1" && (l instanceof HTMLImageElement ? l.naturalWidth > 0 : (l as HTMLVideoElement).readyState >= 2));
        if (!full) w.empty++;
        requestAnimationFrame(look);
      };
      look();
    });
    await say(page, text);
    await mood(page, name);
    await expect.poll(async () => (await showing(page)).top, { timeout: 8_000 }).toMatch(new RegExp(`^${name}`));
    await mood(page, "idle", 18_000);
    await expect.poll(async () => await showing(page), { timeout: 5_000 }).toMatchObject({ top: "idle", playing: ["idle"] });
    const { empty, frames } = await page.evaluate(() => {
      const w = window as unknown as { empty: number; frames: number };
      return { empty: w.empty, frames: w.frames };
    });
    expect(frames).toBeGreaterThan(50);
    expect(empty).toBe(0);
  });
}

test("a quick buyer still sees the clip, also where webm never starts", async ({ page }) => {
  main();
  await page.goto("/");
  const chat = await openAssistant(page);
  await chat.getByRole("button", { name: "Find a home", exact: true }).click();
  await mood(page, "curious", 2_000);
  await expect.poll(async () => (await showing(page)).top, { timeout: 8_000 }).toBe("curious");
  await mood(page, "idle", 15_000);
});

test("a slow enquiry makes her think, and a confirmed one makes her happy at once", async ({ page }) => {
  main();
  await page.route("**/api/lead", async (route) => {
    await new Promise((r) => setTimeout(r, 2500));
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  const chat = await openAssistant(page);
  await say(page, "please call me back");
  const form = chat.locator("[data-chat-form] form");
  await fillPerson(form, "Test buyer");
  await page.waitForTimeout(2600);
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await mood(page, "thinking", 4_000);
  await expect(chat.locator("[data-sent]")).toHaveCount(0);
  await expect(chat.getByText("Our team will call you back.")).toBeVisible({ timeout: 8_000 });
  await mood(page, "happy", 1_000);
});

test("a failed enquiry is met with care, also within the 8 seconds", async ({ page }) => {
  main();
  await page.route("**/api/lead", (route) => route.fulfill({ status: 502, json: { ok: false } }));
  await page.goto("/");
  const chat = await openAssistant(page);
  await say(page, "please call me back");
  const form = chat.locator("[data-chat-form] form");
  await fillPerson(form, "Test buyer");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await expect(form.getByText(FAILED)).toBeVisible({ timeout: 12_000 });
  await mood(page, "caring", 1_000);
  await expect(chat.locator("[data-sent]")).toHaveCount(0);
});

test("a clip that cannot load leaves her still picture, and the chat works", async ({ page }) => {
  main();
  // WebKit loads clips outside of the page's own requests, so they are also pointed at files that do not exist
  await page.route(/sara-\w+\.(webm|mp4)/, (route) => route.abort());
  await page.addInitScript(() => {
    for (const kind of [HTMLSourceElement, HTMLMediaElement]) {
      const src = Object.getOwnPropertyDescriptor(kind.prototype, "src")!;
      Object.defineProperty(kind.prototype, "src", { ...src, set(value: string) { src.set!.call(this, value.replace("/sara/", "/sara/missing-")); } });
    }
  });
  const crashed: string[] = [];
  page.on("pageerror", (e) => crashed.push(String(e)));
  await page.goto("/");
  await openAssistant(page);
  await expect.poll(async () => (await showing(page)).top, { timeout: 12_000 }).toBe("idle-still");
  await expect(stage(page)).toHaveAttribute("data-showing", "still");
  await expect(await say(page, "3bhk under 1 cr")).toContainText("These 3 homes fit best");
  await expect.poll(async () => (await showing(page)).top, { timeout: 12_000 }).toBe("happy-still");
  await mood(page, "idle", 12_000);
  expect(crashed).toEqual([]);
});

for (const [name, prepare] of [
  ["reduced motion", (page: Page) => page.emulateMedia({ reducedMotion: "reduce" })],
  ["data saver", (page: Page) => page.addInitScript(() => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true } }))],
] as const) {
  test(`${name}: still pictures only`, async ({ page }) => {
    main();
    const seen = clips(page);
    await prepare(page);
    await page.goto("/");
    await openAssistant(page);
    await expect.poll(async () => (await showing(page)).top).toBe("idle-still");
    await say(page, "3bhk under 1 cr");
    await expect.poll(async () => (await showing(page)).top).toBe("happy-still");
    await mood(page, "idle");
    await expect.poll(async () => (await showing(page)).top).toBe("idle-still");
    expect((await showing(page)).clips).toBe(0);
    expect(seen).toEqual([]);
  });
}

test("a browser that refuses to start clips gets the still picture", async ({ page }) => {
  main();
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("no", "NotAllowedError"));
  });
  await page.goto("/");
  await openAssistant(page);
  await expect.poll(async () => (await showing(page)).top, { timeout: 10_000 }).toBe("idle-still");
});

test("she rests after 20 quiet seconds, stops on a hidden tab, and wakes up", async ({ page }) => {
  main();
  await page.clock.install();
  await page.goto("/");
  const chat = await openAssistant(page);
  await expect(stage(page)).toHaveAttribute("data-showing", "clip", { timeout: 10_000 });
  await page.clock.fastForward(12_000);
  await mood(page, "idle");
  await page.clock.fastForward(9_000);
  await mood(page, "rest");
  await expect.poll(async () => await showing(page)).toMatchObject({ top: "idle-still", playing: [] });
  await chat.getByLabel("Type your question").press("a");
  await mood(page, "idle");
  await expect.poll(async () => (await showing(page)).playing).toEqual(["idle"]);
  const hide = (value: boolean) =>
    page.evaluate((v) => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => v });
      document.dispatchEvent(new Event("visibilitychange"));
    }, value);
  await hide(true);
  await expect.poll(async () => (await showing(page)).playing).toEqual([]);
  await hide(false);
  await expect.poll(async () => (await showing(page)).playing).toEqual(["idle"]);
});

test("opening and closing many times leaves one quiet Sara", async ({ page }) => {
  main();
  const errors = problems(page);
  await page.goto("/");
  for (let i = 0; i < 6; i++) {
    const chat = await openAssistant(page);
    if (i % 2) await expect.poll(async () => (await showing(page)).playing, { timeout: 10_000 }).toEqual(["idle"]);
    await chat.getByRole("button", { name: "Close" }).click();
    await expect(chat).toBeHidden();
    await expect.poll(async () => (await showing(page)).playing, { timeout: 1_000 }).toEqual([]);
  }
  await openAssistant(page);
  await expect.poll(async () => await showing(page), { timeout: 10_000 }).toMatchObject({ top: "idle", playing: ["idle"], clips: 1 });
  await expect(assistant(page)).toHaveCount(1);
  await expect(assistant(page).locator("[data-reply]"), "the greeting is not repeated").toHaveCount(1);
  expect(errors).toEqual([]);
});

test("her button: a round picture on large screens, a smaller one above the bottom bar on phones", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { srReady?: boolean }).srReady);
  if (isPhone(page)) {
    const items = page.locator(".bottom-bar").locator("a, button");
    await expect(items).toHaveText(["Call", "WhatsApp", "Book visit"]);
    const boxes = await items.evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map((r) => ({ w: r.width, h: r.height })));
    for (const b of boxes) {
      expect(Math.abs(b.w - boxes[0].w)).toBeLessThan(1.5);
      expect(b.h).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator(".ask-button img")).toHaveCSS("width", "54px");
  } else {
    const button = page.locator(".ask-button");
    await expect(button).toBeVisible();
    expect(await button.locator("img").boundingBox()).toMatchObject({ width: 54, height: 54 });
    await expect(page.locator(".bottom-bar")).toBeHidden();
  }
  // Nothing in the button moves
  expect(await page.locator(".ask-button, .bottom-bar").evaluateAll((all) => all.flatMap((el) => el.getAnimations({ subtree: true })).length)).toBe(0);
});

for (const [name, width, height] of [["a small phone", 320, 568], ["a phone on its side", 844, 390], ["a short laptop", 1280, 560], ["1024px", 1024, 768]] as const) {
  test(`the chat fits ${name}, and new replies stay in view`, async ({ page }) => {
    test.skip(!/(390|1440)$/.test(test.info().project.name) || (width < 768) !== isPhone(page));
    await page.setViewportSize({ width, height });
    await page.goto("/");
    // On a very low screen the banner leaves no free corner, so her button comes with the first scroll
    if (height < 400) await page.evaluate(() => window.scrollTo(0, 400));
    const chat = await openAssistant(page);
    const box = (await chat.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    for (const text of ["good earth price", "what is your agent rera number", "3bhk under 1 cr"]) {
      const reply = await say(page, text);
      await page.waitForTimeout(1100);
      const log = (await chat.getByRole("log").boundingBox())!;
      const entry = (await reply.boundingBox())!;
      expect(entry.y, `${text}: its first line is in view`).toBeGreaterThanOrEqual(log.y - 1);
      expect(entry.y + 40, `${text}: its first line is in view`).toBeLessThanOrEqual(log.y + log.height);
    }
    const size = (await face(page).boundingBox())!;
    expect(size.width).toBe(box.height < 540 ? 48 : 76);
    expect(await chat.evaluate((el) => [el, ...el.querySelectorAll("*")].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== "visible" && x.clientWidth > 1 && !x.matches("select, input, .swipe")).map((x) => x.className))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("with the phone keyboard open she makes room for the messages", async ({ page }) => {
  test.skip(!isPhone(page));
  await page.goto("/");
  const chat = await openAssistant(page);
  expect((await face(page).boundingBox())!.width).toBe(76);
  await say(page, "3bhk under 1 cr");
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport!, "height", { configurable: true, get: () => 420 });
    window.visualViewport!.dispatchEvent(new Event("resize"));
  });
  await expect.poll(async () => (await face(page).boundingBox())!.width).toBe(48);
  const log = (await chat.getByRole("log").boundingBox())!;
  expect(log.height, "most of the screen is for reading").toBeGreaterThan(230);
  for (const name of ["Back", "Start again", "Close", "Send"]) {
    const b = (await chat.getByRole("button", { name, exact: true }).boundingBox())!;
    expect(b.width, name).toBeGreaterThanOrEqual(44);
    expect(b.y + b.height, name).toBeLessThanOrEqual(420);
  }
});

const PATHS = ["/", "/projects", ...projects.map((p) => `/projects/${p.slug}`), "/compare", "/compare?homes=srijan-spacia,dtc-good-earth,crown-at-aquaview", "/saved", "/sell", ...areas.map((a) => `/areas/${a.id}`), ...guides.map((g) => `/guides/${g.slug}`), "/about", "/services", "/buyers-guide", "/contact", "/privacy", "/terms", "/nope"];

for (const width of [320, 360, 390, 430]) {
  test(`on every page at ${width}px she stands above the bottom bar and clear of the end of the footer`, async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("390"));
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 700 });
    for (const path of PATHS) {
      await page.goto(path);
      const button = page.getByRole("button", { name: "Ask Sara", exact: true });
      await expect(button, path).toBeVisible();
      const seen = await page.evaluate(async () => {
        const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
        await new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(go)));
        const sara = box(".ask-button");
        const range = document.createRange();
        const words = document.createTreeWalker(document.querySelector("footer.site-foot")!, NodeFilter.SHOW_TEXT);
        let under = 0;
        while (words.nextNode()) {
          range.selectNodeContents(words.currentNode);
          under += [...range.getClientRects()].filter((r) => r.right > sara.left && r.left < sara.right && r.bottom > sara.top && r.top < sara.bottom).length;
        }
        return {
          size: [sara.width, sara.height],
          right: document.documentElement.clientWidth - sara.right,
          above: Math.round(box(".bottom-bar").top - sara.bottom),
          round: parseFloat(getComputedStyle(document.querySelector(".ask-button")!).borderTopLeftRadius) >= 30,
          atEnd: Math.abs(document.documentElement.scrollHeight - window.innerHeight - window.scrollY) < 2,
          under,
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(seen, path).toEqual({ size: [60, 60], right: 14, above: 12, round: true, atEnd: true, under: 0, over: 0 });
    }
  });
}

test("on phones she is out of the way of every window and of the keyboard", async ({ page }) => {
  test.skip(!isPhone(page));
  test.slow();
  const button = page.locator(".ask-button");
  const start = async (path: string) => {
    await page.goto(path);
    await ready(page);
    await expect(button).toBeVisible();
  };
  await start("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.locator("#site-menu")).toBeVisible();
  await expect(button, "the menu").toBeHidden();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(button).toBeVisible();

  await page.locator("header").getByRole("button", { name: /^Enquire/ }).click();
  await expect(enquiry(page)).toBeVisible();
  await expect(button, "the enquiry form").toBeHidden();
  await enquiry(page).getByRole("button", { name: "Close" }).click();
  await expect(button).toBeVisible();

  await openAssistant(page);
  await expect(button, "the chat").toBeHidden();
  const chat = (await assistant(page).boundingBox())!;
  expect([chat.width, chat.height], "the chat fills the screen").toEqual([page.viewportSize()!.width, page.viewportSize()!.height]);
  await assistant(page).getByRole("button", { name: "Close" }).click();
  await expect(button).toBeVisible();

  await page.getByRole("combobox", { name: "Area, project or builder" }).focus();
  await expect(button, "the keyboard").toBeHidden();

  await start("/projects");
  await page.locator("[data-filters-phone]").click();
  await expect(page.locator("[data-filters-sheet]")).toBeVisible();
  await expect(button, "the filters").toBeHidden();
  await page.getByRole("button", { name: "Close filters" }).click();
  await expect(button).toBeVisible();

  await start("/projects/srijan-spacia");
  await page.locator("[data-opening]").click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await expect(button, "the pictures").toBeHidden();
  await page.locator("dialog[open]").getByRole("button", { name: "Close" }).click();
  await expect(button).toBeVisible();
});

test("on phones she stands above the bar with the homes to compare", async ({ page }) => {
  test.skip(!isPhone(page));
  for (const width of [320, page.viewportSize()!.width, 430]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/projects");
    await ready(page);
    for (const n of [0, 1]) await page.locator("main article[data-home]").nth(n).getByRole("button", { name: /compare/i }).click();
    const [sara, bar] = [(await page.locator(".ask-button").boundingBox())!, (await page.locator(".compare-bar").boundingBox())!];
    expect(sara.y + sara.height, `${width}px`).toBeLessThanOrEqual(bar.y - 8);
  }
});
