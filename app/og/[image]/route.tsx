import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { areas } from "@/content/areas";
import { guides } from "@/content/guides";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";
export const dynamicParams = false;

// Preserve existing share URLs for links already in circulation.
const pages = [
  "home", "projects", "compare", "about", "services", "buyers-guide", "sell", "saved", "contact", "privacy", "terms",
  ...areas.map(a => "area-" + a.id),
  ...guides.map(g => "guide-" + g.slug),
  ...projects.map(p => p.slug),
];
export const generateStaticParams = () => pages.map(name => ({ image: name + ".jpg" }));

const file = (...parts: string[]) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), ...parts));

export async function GET(_: Request, { params }: RouteContext<"/og/[image]">) {
  const key = (await params).image.replace(/\.jpg$/, "");
  if (!pages.includes(key)) return new Response("Not found", { status: 404 });
  const jpeg = await sharp(await file("public/brand/logo-with-motto-original.png"))
    .resize(1080, 540, { fit: "contain", background: "white" })
    .extend({ top: 45, bottom: 45, left: 60, right: 60, background: "white" })
    .flatten({ background: "white" })
    .jpeg({ quality: 94, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
}
