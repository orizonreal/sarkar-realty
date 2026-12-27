import { projectCards } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProjectSearch } from "@/components/ProjectSearch";

export const metadata = pageMeta({
  title: "Homes in Kolkata and Pune, with prices | Sarkar Realty",
  description:
    "Six residential projects in Madhyamgram, EM Bypass, Rajpur, Sector V and Hadapsar. Filter by budget, bedrooms, area, flat or bungalow and RERA completion.",
  path: "/projects",
  image: "projects",
});

export default function ProjectsPage() {
  return (
    <div className="bg-paper">
      <div className="wrap pb-16">
        <Breadcrumbs trail={[{ name: "Projects", path: "/projects" }]} />
        <ProjectSearch homes={projectCards} />
      </div>
    </div>
  );
}
