import type { MetadataRoute } from "next";
import { company } from "@/content/company";
import { projects } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", ...projects.map((p) => `/projects/${p.slug}`), "/compare", "/services", "/buyers-guide", "/about", "/contact", "/privacy", "/terms"].map(
    (path) => ({ url: `${company.url}${path}` }),
  );
}
