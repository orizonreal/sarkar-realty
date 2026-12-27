import media from "@/content/media.generated.json";
import { projects as all } from "@/content/projects";
import { areas } from "@/content/areas";
import type { Project } from "@/content/types";
import { toCard, type Photo } from "@/lib/cards";

export interface ProjectMedia {
  photos: Photo[];
  plans: Photo[];
}

export const projects = all.filter((p) => p.published);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export function getMedia(slug: string): ProjectMedia {
  const found = (media.projects as Record<string, ProjectMedia | undefined>)[slug];
  return found ?? { photos: [], plans: [] };
}
export const founderPhoto = media.founder as Photo | null;

export { projectCards } from "@/lib/cards";
export type { HomePrice, Photo, ProjectCard } from "@/lib/cards";

export const areaSummaries = areas
  .map((a) => {
    const inArea = projects.filter((p) => p.area === a.id);
    const lowest = [...inArea].sort((x, y) => x.startingPrice - y.startingPrice)[0];
    const photos = getMedia(a.picture.project).photos;
    return { ...a, count: inArea.length, lowest, photo: photos.find((x) => x.src.includes(a.picture.photo)) ?? photos[0] ?? null, from: getProject(a.picture.project) };
  })
  .filter((a) => a.count > 0);

/** Three others: same area first, then closest starting price. */
export function similarProjects(p: Project) {
  const distance = (o: Project) =>
    Math.abs(Math.log(o.startingPrice / p.startingPrice)) + (o.area === p.area ? 0 : 0.6) + (o.city === p.city ? 0 : 0.6);
  return projects
    .filter((o) => o.slug !== p.slug)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 3)
    .map(toCard);
}
