import type { MetadataRoute } from "next";
import { company } from "@/content/company";
import { guides } from "@/content/guides";
import { showAwards } from "@/content/highlights";
import { areaSummaries, projects } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/projects",
    ...projects.map((p) => `/projects/${p.slug}`),
    ...areaSummaries.map((a) => `/areas/${a.id}`),
    "/sell",
    "/compare",
    "/services",
    "/buyers-guide",
    "/articles",
    ...(showAwards ? ["/awards"] : []),
    ...guides.map((g) => `/guides/${g.slug}`),
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: `${company.url}${path}` }));
}
