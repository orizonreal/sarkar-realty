// Turns the originals in assets-source/ into web files in public/ and writes
// content/media.generated.json. Runs before `dev` and `build`. Unchanged files are skipped.
import { mkdir, readFile, readdir, stat, copyFile, utimes, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = process.env.MEDIA_SOURCE ?? "assets-source";
const OUT = "public";
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const MAX_PHOTO = 2400;
const MAX_PLAN = 3200; // plans are zoomed, so they keep more detail
const WIDTHS = { photo: [480, 800, 1200, 1600, 2000], plan: [480, 900, 1500] };

// The home page picture: one file for wide screens and its own upright crop for phones (in source pixels).
// The Spacia pool picture was the first choice, but it is 1440px wide and goes soft on a 1920px screen.
const HERO = {
  slug: "crown-at-aquaview",
  file: "04-crown-across-the-water.webp",
  wide: { widths: [1024, 1440, 1836] },
  phone: { crop: { left: 1150, top: 0, width: 686, height: 1223 }, widths: [480, 686] },
};

const list = async (dir) => {
  try {
    return (await readdir(dir, { withFileTypes: true })).sort((a, b) =>
      a.name.localeCompare(b.name, "en", { numeric: true }),
    );
  } catch {
    return [];
  }
};
const fresh = async (from, to) => {
  try {
    return (await stat(to)).mtimeMs >= (await stat(from)).mtimeMs;
  } catch {
    return false;
  }
};
const safeName = (file) =>
  path
    .parse(file)
    .name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const folders = (await list(SOURCE)).filter((d) => d.isDirectory()).map((d) => d.name);
if (folders.length === 0) {
  console.log(`media: no ${SOURCE}/ folder, keeping the files already in ${OUT}/`);
  process.exit(0);
}

// 3D art: the supplied WebP files, plus a smaller AVIF of each.
await mkdir(`${OUT}/art`, { recursive: true });
const art = {};
for (const { name } of await list(`${SOURCE}/art`)) {
  const match = name.match(/^(.+)-(\d+)\.webp$/);
  if (!match) continue;
  const from = `${SOURCE}/art/${name}`;
  const webp = `${OUT}/art/${name}`;
  const avif = webp.replace(/webp$/, "avif");
  if (!(await fresh(from, webp))) await copyFile(from, webp);
  if (!(await fresh(from, avif))) await sharp(from).avif({ quality: 58, effort: 5 }).toFile(avif);
  (art[match[1]] ??= []).push(Number(match[2]));
}
for (const widths of Object.values(art)) widths.sort((a, b) => a - b);

// Sara, the assistant: her avatars, still pictures and short clips, as supplied. Not kept in Git: the build makes the copies.
await mkdir(`${OUT}/sara`, { recursive: true });
for (const { name } of await list(`${SOURCE}/brand/sara`)) {
  if (!/^sara-(avatar-\d+\.webp|\w+\.(webm|mp4)|\w+-still\.jpg)$/.test(name)) continue;
  if (!(await fresh(`${SOURCE}/brand/sara/${name}`, `${OUT}/sara/${name}`))) await copyFile(`${SOURCE}/brand/sara/${name}`, `${OUT}/sara/${name}`);
}

// Brand: logos, app icons, founder photo. The photograph is only made smaller. The large original is not published.
await mkdir(`${OUT}/brand`, { recursive: true });
let founder = null;
let founderFile = "";
for (const { name } of await list(`${SOURCE}/brand`)) {
  const from = `${SOURCE}/brand/${name}`;
  if (/^monotosh-sarkar\./i.test(name) && IMAGE.test(name)) {
    founderFile = from;
    const to = `${OUT}/brand/founder.webp`;
    const info = await sharp(from).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 88 }).toFile(to);
    founder = { src: "/brand/founder.webp", width: info.width, height: info.height };
  } else if (/\.(svg|png)$/i.test(name) && !(await fresh(from, `${OUT}/brand/${name}`))) {
    await copyFile(from, `${OUT}/brand/${name}`);
  }
}

if (!founder) await rm(`${OUT}/brand/founder.webp`, { force: true });

/** WebP files already within the size limit are copied as they are, so they do not lose quality twice. */
async function webImage(from, to, max) {
  // The web file carries the original's date, so any replaced original is noticed, even one with an older date.
  const { atime, mtime, mtimeMs } = await stat(from);
  const done = await stat(to).then((t) => Math.abs(t.mtimeMs - mtimeMs) < 2000, () => false);
  if (!done) {
    const meta = await sharp(from).metadata();
    if (meta.format === "webp" && Math.max(meta.width, meta.height) <= max && !meta.orientation) await copyFile(from, to);
    else await sharp(from).rotate().resize({ width: max, height: max, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toFile(to);
    await utimes(to, atime, mtime);
  }
  const { width, height } = await sharp(to).metadata();
  return { width, height };
}

/**
 * Smaller copies in AVIF and WebP, made here once instead of on the first visit, so no visitor waits for a
 * picture to be resized. Never larger than the original. Not kept in Git: the build makes them.
 */
await mkdir(`${OUT}/media`, { recursive: true });
const made = new Set();
async function copies(from, name, widths, crop, quality = { avif: 56, webp: 76 }) {
  const source = crop?.width ?? (await sharp(from).metadata()).width;
  const wanted = widths.filter((w) => w < source * 0.92);
  if (wanted.length < widths.length) wanted.push(Math.min(source, widths[wanted.length]));
  await Promise.all(
    wanted.flatMap((w) =>
      ["avif", "webp"].map(async (type) => {
        const to = `${OUT}/media/${name}-${w}.${type}`;
        made.add(`${name}-${w}.${type}`);
        if (await fresh(from, to)) return;
        let image = sharp(from).rotate();
        if (crop) image = image.extract(crop);
        image = image.resize({ width: w, withoutEnlargement: true });
        await (type === "avif" ? image.avif({ quality: quality.avif, effort: 2 }) : image.webp({ quality: quality.webp, effort: 4 })).toFile(to);
      }),
    ),
  );
  return wanted;
}
/** A tiny soft preview that shows until the picture arrives, instead of an empty box. */
const preview = async (from, crop) => {
  const image = crop ? sharp(from).extract(crop) : sharp(from);
  return `data:image/webp;base64,${(await image.resize(20).webp({ quality: 40 }).toBuffer()).toString("base64")}`;
};

// "01-front-gate" -> "Front gate", "plan-2-bhk" -> "2 BHK". Used when captions.json has no entry.
const captionFromName = (id) =>
  id
    .replace(/^\d+-(?!bhk)/, "")
    .split("-")
    .filter((w) => !["photo", "actual", "render", "plan", "floor"].includes(w))
    .join(" ")
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\bbhk\b/gi, "BHK");

// Projects: photos and floor plans ("plan" in the name). captions.json in each folder gives the
// captions, alt text, plan groups and the order. Files it does not list come last, by name. A file with "hidden"
// (and the reason) stays in assets-source and is not copied to the site at all.
// Brochures are never copied into public/: they are sent only after an enquiry.
const projects = {};
const keep = new Set();
const slugs = folders.filter((f) => f !== "art" && f !== "brand");
await Promise.all(
  slugs.map(async (slug) => {
    const entry = { photos: [], plans: [] };
    const dir = `${OUT}/projects-media/${slug}`;
    const files = (await list(`${SOURCE}/${slug}`)).map((f) => f.name);
    const notes = files.includes("captions.json") ? JSON.parse(await readFile(`${SOURCE}/${slug}/captions.json`, "utf8")) : {};
    for (const name of Object.keys(notes)) if (!files.includes(name)) console.warn(`media: ${slug}/captions.json lists ${name}, which is not in the folder`);
    const order = Object.keys(notes);
    const images = files.filter((f) => IMAGE.test(f)).sort((a, b) => (order.indexOf(a) + 1 || Infinity) - (order.indexOf(b) + 1 || Infinity) || 0);
    if (images.length) await mkdir(dir, { recursive: true });
    for (const name of images) {
      const id = safeName(name);
      const isPlan = /plan/i.test(name);
      const note = notes[name] ?? {};
      if (note.hidden) continue;
      const size = await webImage(`${SOURCE}/${slug}/${name}`, `${dir}/${id}.webp`, isPlan ? MAX_PLAN : MAX_PHOTO);
      keep.add(`${slug}/${id}.webp`);
      const caption = note.caption ?? captionFromName(id);
      const file = `${dir}/${id}.webp`;
      const widths = await copies(file, `${slug}-${id}`, isPlan ? WIDTHS.plan : WIDTHS.photo);
      const item = { src: `/projects-media/${slug}/${id}.webp`, ...size, name: `${slug}-${id}`, widths, caption, alt: note.alt ?? caption };
      if (isPlan) entry.plans.push({ ...item, group: note.group ?? "", ...(note.homes && { homes: note.homes }) });
      // Anything not named as a real photo is labelled as an artist's impression, which is the safe default.
      else entry.photos.push({ ...item, impression: !/photo|actual/i.test(name), preview: await preview(file) });
    }
    for (const name of files) {
      if (!IMAGE.test(name) && !/\.(txt|json)$/i.test(name)) console.warn(`media: not published: ${SOURCE}/${slug}/${name}`);
    }
    projects[slug] = entry;
  }),
);
for (const { name: slug } of await list(`${OUT}/projects-media`))
  for (const { name } of await list(`${OUT}/projects-media/${slug}`))
    if (!keep.has(`${slug}/${name}`)) await rm(`${OUT}/projects-media/${slug}/${name}`, { force: true });

const heroFile = `${OUT}/projects-media/${HERO.slug}/${HERO.file}`;
const hero = {
  slug: HERO.slug,
  wide: { name: "hero-wide", widths: await copies(heroFile, "hero-wide", HERO.wide.widths) },
  phone: { name: "hero-phone", widths: await copies(heroFile, "hero-phone", HERO.phone.widths, HERO.phone.crop), width: HERO.phone.crop.width, height: HERO.phone.crop.height },
};
if (founder) founder = { ...founder, name: "founder", preview: await preview(founderFile), widths: await copies(founderFile, "founder", [360, 520, 800, 1200], undefined, { avif: 68, webp: 86 }) };
for (const { name } of await list(`${OUT}/media`)) if (!made.has(name)) await rm(`${OUT}/media/${name}`, { force: true });

const sorted = Object.fromEntries(slugs.map((s) => [s, projects[s]]));
await writeFile("content/media.generated.json", JSON.stringify({ art, founder, hero, projects: sorted }, null, 2) + "\n");
// Main pictures on their own: a small file for the tools that load in the browser.
const covers = Object.fromEntries(slugs.map((s) => [s, projects[s].photos[0] ?? null]));
await writeFile("content/covers.generated.json", JSON.stringify(covers, null, 2) + "\n");
const count = (key) => Object.values(sorted).reduce((n, p) => n + p[key].length, 0);
console.log(`media: ${Object.keys(art).length} art pieces, ${count("photos")} project pictures, ${count("plans")} floor plans`);
