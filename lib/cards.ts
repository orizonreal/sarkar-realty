import { projects } from "@/content/projects";
import pictures from "@/content/covers.generated.json";
import type { AreaId, HomeTag, Project } from "@/content/types";
import { formatCarpet, fromPrice } from "@/lib/format";

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** File name and widths of the ready-made sizes in public/media. */
  name: string;
  widths: number[];
  /** Tiny soft version, shown until the picture arrives. */
  preview?: string;
  caption: string;
  alt: string;
  /** Floor plans only: the tower or size it belongs to. */
  group?: string;
  impression?: boolean;
}

const cover = (slug: string) => (pictures as Record<string, Photo | null | undefined>)[slug] ?? null;

/** Starting price and size for one kind of home. `from` is null when the price is on request. */
export interface HomePrice {
  tag: HomeTag;
  label: string;
  from: number | null;
  carpet: string;
}

/** The small, serialisable shape that cards and client components need. */
export interface ProjectCard {
  slug: string;
  name: string;
  shortName: string;
  area: AreaId;
  locality: string;
  homes: string;
  homeTags: HomeTag[];
  homePrices: HomePrice[];
  price: number;
  priceText: string;
  priceNote: string;
  taxNote?: string;
  /** The main picture. */
  photo: Photo | null;
}

export function homePrices(p: Project): HomePrice[] {
  return p.homeTags.map((tag) => {
    const homes = tag === "bungalow" ? p.homes : p.homes.filter((h) => h.name.startsWith(`${tag} BHK`));
    const known = homes.flatMap((h) => (h.price === null ? [] : [h.price]));
    // With one kind of home, the project's own starting price is the price of that home.
    const from = known.length ? Math.min(...known) : new Set(p.homeTags.filter((t) => t !== "bungalow")).size === 1 ? p.startingPrice : null;
    const carpet = formatCarpet(
      [Math.min(...homes.map((h) => h.carpet[0])), Math.max(...homes.map((h) => h.carpet[1]))],
      homes.some((h) => h.about),
    );
    return { tag, label: tag === "bungalow" ? "Bungalow" : `${tag} BHK`, from, carpet };
  });
}

export const toCard = (p: Project): ProjectCard => ({
  slug: p.slug,
  name: p.name,
  shortName: p.shortName,
  area: p.area,
  locality: p.locality,
  homes: p.homesSummary,
  homeTags: p.homeTags,
  homePrices: homePrices(p),
  price: p.startingPrice,
  priceText: fromPrice(p.startingPrice, p.approximatePrice),
  priceNote: p.priceNote,
  taxNote: p.taxNote,
  photo: cover(p.slug),
});

export const projectCards = projects.filter((p) => p.published).map(toCard);
