import { areas } from "@/content/areas";
import { projectCards } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProjectFinder } from "@/components/ProjectFinder";

export const metadata = pageMeta({
  title: "Projects in Kolkata and Pune | Sarkar Realty",
  description:
    "Six residential projects in Madhyamgram, EM Bypass, Rajpur, Sector V and Hadapsar. Filter by area, 2, 3 or 4 BHK, bungalow and budget from ₹48 lakh.",
  path: "/projects",
  image: "projects",
});

export default function ProjectsPage() {
  const sorted = [...projectCards].sort((a, b) => a.price - b.price);
  return (
    <div className="wrap pt-3 pb-20">
      <Breadcrumbs trail={[{ name: "Projects", path: "/projects" }]} />
      <h1 className="h1 mt-4 mb-8 max-w-4xl lg:mt-8 lg:mb-10">Projects in Kolkata and Pune</h1>
      <ProjectFinder projects={sorted} areas={areas.map(({ id, name, places }) => ({ id, name, places }))} />
    </div>
  );
}
