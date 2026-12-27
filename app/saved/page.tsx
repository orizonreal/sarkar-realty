import { projectCards } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SavedHomes } from "@/components/SavedHomes";

export const metadata = pageMeta({
  title: "Saved homes | Sarkar Realty",
  description: "The homes in Kolkata and Pune that you saved with the heart. Compare them side by side or share them on WhatsApp.",
  path: "/saved",
  image: "saved",
});

export default function Saved() {
  return (
    <div className="bg-paper">
      <div className="wrap pb-16">
        <Breadcrumbs trail={[{ name: "Saved homes", path: "/saved" }]} />
        <div className="page-head">
          <div>
            <h1 className="h1">Saved homes</h1>
            <p>They are kept in this browser only. We cannot see them unless you share them with us.</p>
          </div>
        </div>
        <SavedHomes homes={projectCards} />
      </div>
    </div>
  );
}
