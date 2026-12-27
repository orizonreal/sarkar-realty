import Link from "next/link";
import { areas } from "@/content/areas";
import { formatCarpet } from "@/lib/format";
import { projectCards, projects } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompareHomes, type CompareHome } from "@/components/CompareHomes";

export const metadata = pageMeta({
  title: "Compare homes in Kolkata and Pune | Sarkar Realty",
  description: "Put up to three projects side by side: starting price, what it leaves out, carpet area, developer, possession and RERA. Share your shortlist on WhatsApp.",
  path: "/compare",
  image: "compare",
});

const homes: CompareHome[] = projects
  .map((p) => ({
    card: projectCards.find((c) => c.slug === p.slug)!,
    developer: p.developer,
    areaName: areas.find((a) => a.id === p.area)!.name,
    carpet: formatCarpet([Math.min(...p.homes.map((h) => h.carpet[0])), Math.max(...p.homes.map((h) => h.carpet[1]))], p.homes.some((h) => h.about)),
    possession: p.possession,
    rera: p.rera,
    amenities: p.amenities,
  }))
  .sort((a, b) => a.card.price - b.card.price);

export default function ComparePage() {
  return (
    <div className="bg-paper"><div className="wrap pb-16">
      <Breadcrumbs trail={[{ name: "Compare", path: "/compare" }]} />
      <h1 className="h1 mt-1.5 mb-1.5">Compare homes</h1>
      <CompareHomes homes={homes} />
      <noscript>
        <p>
          Comparing needs JavaScript. You can still{" "}
          <Link href="/projects" className="link">
            see every project with its price and size
          </Link>
          .
        </p>
      </noscript>
    </div></div>
  );
}
