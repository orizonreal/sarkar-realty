import { projects } from "@/lib/projects";
import { areas } from "@/content/areas";
import { NOT_SURE } from "@/lib/lead-options";

export const interestGroups = [
  { label: "Projects", options: projects.map((p) => p.name) },
  { label: "Areas", options: areas.map((a) => `${a.name} (${a.places})`) },
];
export const interests = [...interestGroups.flatMap((g) => g.options), NOT_SURE];
