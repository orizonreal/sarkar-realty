import { areas } from "@/content/areas";
import { projects } from "@/content/projects";
import { NOT_SURE } from "@/lib/lead-options";

export const interestGroups = [
  { label: "Projects", options: projects.filter((p) => p.published).map((p) => p.name) },
  { label: "Areas", options: areas.map((a) => `${a.name} (${a.places})`) },
];
export type InterestGroups = typeof interestGroups;
export const interests = [...interestGroups.flatMap((g) => g.options), NOT_SURE];
