import { guides } from "@/content/guides";
import { GuideTiles } from "@/components/GuideTiles";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "All articles | Sarkar Realty",
  description: "Read our guides to home buying, project registration, loans and costs in Kolkata and Pune.",
  path: "/articles",
  image: "home",
});

export default function Articles() {
  return (
    <div className="wrap section">
      <Breadcrumbs trail={[{ name: "All articles", path: "/articles" }]} />
      <h1 className="h1 my-6">All articles</h1>
      <GuideTiles guides={guides} />
    </div>
  );
}
