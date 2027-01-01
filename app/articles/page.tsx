import { PropertyNews } from "@/components/PropertyNews";
import { guides } from "@/content/guides";
import { GuideTiles } from "@/components/GuideTiles";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "All articles | Sarkar Realty",
  description: "Follow property news in Kolkata and Pune and read our guides to buying a home.",
  path: "/articles",
  image: "home",
});

export default function Articles() {
  return (
    <div className="wrap section">
      <Breadcrumbs trail={[{ name: "All articles", path: "/articles" }]} />
      <h1 className="h1 my-6">All articles</h1>
      <h2 className="h2 mb-4">Latest news and updates</h2>
      <PropertyNews />
      <h2 className="h2 mb-4">Buyer guides</h2>
      <GuideTiles guides={guides} />
    </div>
  );
}
