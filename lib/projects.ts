import media from "@/content/media.generated.json";
import { projects as all } from "@/content/projects";
import { areas } from "@/content/areas";
import type { AreaId, HomeTag, Project } from "@/content/types";
import { fromPrice } from "@/lib/format";

export interface Photo {
  src: string;
  width: number;
  height: number;
  caption: string;
  alt: string;
  /** Floor plans only: the tower or size it belongs to. */
  group?: string;
  /** Marked in captions.json as the picture for the home page showcase. */
  showcase?: boolean;
  impression?: boolean;
}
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
export const founderPhoto = media.founder as { src: string; width: number; height: number } | null;

/** The small, serialisable shape that cards and client components need. */
export interface ProjectCard {
  slug: string;
  name: string;
  shortName: string;
  area: AreaId;
  locality: string;
  homes: string;
  homeTags: HomeTag[];
  price: number;
  priceText: string;
  priceNote: string;
  /** The main picture. */
  photo: Photo | null;
  /** A different view for the home page showcase, so the same picture does not appear twice in a row. */
  showcase: Photo | null;
}
export const toCard = (p: Project): ProjectCard => ({
  slug: p.slug,
  name: p.name,
  shortName: p.shortName,
  area: p.area,
  locality: p.locality,
  homes: p.homesSummary,
  homeTags: p.homeTags,
  price: p.startingPrice,
  priceText: fromPrice(p.startingPrice, p.approximatePrice),
  priceNote: p.priceNote,
  photo: getMedia(p.slug).photos[0] ?? null,
  showcase: getMedia(p.slug).photos.find((x) => x.showcase) ?? getMedia(p.slug).photos[0] ?? null,
});
export const projectCards = projects.map(toCard);

export const areaSummaries = areas
  .map((a) => {
    const inArea = projects.filter((p) => p.area === a.id);
    const lowest = [...inArea].sort((x, y) => x.startingPrice - y.startingPrice)[0];
    return { ...a, count: inArea.length, lowest };
  })
  .filter((a) => a.count > 0);

/** Two others: same area first, then closest starting price. */
export function similarProjects(p: Project) {
  const distance = (o: Project) =>
    Math.abs(Math.log(o.startingPrice / p.startingPrice)) + (o.area === p.area ? 0 : 0.6) + (o.city === p.city ? 0 : 0.6);
  return projects
    .filter((o) => o.slug !== p.slug)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 2)
    .map(toCard);
}
