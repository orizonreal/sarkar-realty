import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Share images, made once at build time: supplied background, logo and page title. */
const titles: Record<string, { title: string; line: string }> = {
  home: { title: "Find the right home at your budget", line: "Kolkata and Pune" },
  projects: { title: "Projects in Kolkata and Pune", line: "Compare area, size and price" },
  about: { title: "About Monotosh Sarkar", line: "In real estate since 2012" },
  services: { title: "Help at every step of buying a home", line: "Kolkata and Pune" },
  "buyers-guide": { title: "Before you book, tick these off", line: "Home buyer's checklist" },
  contact: { title: "Talk to Monotosh", line: "+91 84449 11007" },
  privacy: { title: "Privacy policy", line: "" },
  terms: { title: "Terms of use", line: "" },
  // Project shares are text only: the 3D art must never sit beside a project name.
  ...Object.fromEntries(projects.map((p) => [p.slug, { title: p.name, line: `${p.homesSummary}, ${p.locality}` }])),
};

export const generateStaticParams = () => Object.keys(titles).map((name) => ({ image: `${name}.jpg` }));

const file = (...parts: string[]) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), ...parts));

export async function GET(_: Request, { params }: RouteContext<"/og/[image]">) {
  const key = (await params).image.replace(/\.jpg$/, "");
  const page = titles[key];
  if (!page) return new Response("Not found", { status: 404 });
  const isProject = projects.some((p) => p.slug === key);
  const [bold, regular, logo, background] = await Promise.all([
    file("node_modules/@fontsource/anek-latin/files/anek-latin-latin-600-normal.woff"),
    file("node_modules/@fontsource/anek-latin/files/anek-latin-latin-400-normal.woff"),
    file("assets-source/brand/logo.svg"),
    file("assets-source/art/share-background.jpg"),
  ]);
  const uri = (type: string, data: Buffer) => `data:${type};base64,${data.toString("base64")}`;
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: isProject ? "#EDF5F0" : "#FFFFFF", fontFamily: "Anek", color: "#17231D" }}>
        {!isProject && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={uri("image/jpeg", background)} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 56px 64px", width: isProject ? 1080 : 520 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={uri("image/svg+xml", logo)} alt="" width={isProject ? 280 : 250} height={isProject ? 69 : 62} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: isProject ? 116 : 68, fontWeight: 600, lineHeight: 0.98, letterSpacing: -1.5, color: "#0F5A3C" }}>{page.title}</div>
            {page.line && <div style={{ fontSize: isProject ? 40 : 32, marginTop: 20 }}>{page.line}</div>}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Anek", data: bold, weight: 600 },
        { name: "Anek", data: regular, weight: 400 },
      ],
    },
  );
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
}
