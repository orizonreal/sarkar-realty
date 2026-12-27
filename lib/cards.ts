import { projects } from "@/content/projects";
import pictures from "@/content/covers.generated.json";
import type { AreaId, HomeTag, Project } from "@/content/types";
import { areas } from "@/content/areas";
import { formatCarpet, formatPrice, fromPrice } from "@/lib/format";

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

export type Size = "2" | "3" | "4";
/** One home type, for the filters. `price` is null when it is on request. */
export interface Unit {
  size: Size;
  price: number | null;
}

/** The small, serialisable shape that cards and client components need. */
export interface ProjectCard {
  slug: string;
  name: string;
  shortName: string;
  developer: string;
  city: string;
  area: AreaId;
  locality: string;
  homes: string;
  homeTags: HomeTag[];
  homePrices: HomePrice[];
  price: number;
  priceText: string;
  priceNote: string;
  taxNote?: string;
  /** What a card shows: "3 BHK", "₹81.30 lakh". */
  prices: { label: string; text: string }[];
  /** Stands under those prices. */
  cardNote: string;
  units: Unit[];
  /** "703 to 1,085 sq ft" */
  carpet: string;
  type: "flat" | "bungalow";
  /** The completion date registered with RERA. Only where it is in the project's facts. */
  completion: { text: string; year: number } | null;
  registered: boolean;
  /** Everything the search box looks through, in small letters. */
  words: string;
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

/** Each home type on its own. When no type has its own price, the project's starting price counts for all of them. */
function unitsOf(p: Project): Unit[] {
  const unpriced = p.homes.every((h) => h.price === null);
  return p.homes.map((h) => ({ size: h.name[0] as Size, price: unpriced ? p.startingPrice : h.price }));
}

function cardPrices(p: Project) {
  const about = p.approximatePrice ? "About " : "";
  const text = (price: number | null) => (price === null ? "On request" : `${about}${formatPrice(price)}`);
  if (p.homeTags.includes("bungalow")) return [{ label: `${p.homes[0].name.slice(0, 5)} bungalow`, text: text(p.startingPrice) }];
  return homePrices(p).map((h) => ({ label: h.label, text: text(h.from) }));
}

/** "31 December 2032" -> "December 2032" on a card. The full date is on the project page. */
function completionOf(p: Project) {
  const date = p.possession.find((d) => /RERA/.test(d.label))?.value;
  return date ? { text: date.replace(/^\d{1,2} /, ""), year: Number(date.slice(-4)) } : null;
}

export function toCard(p: Project): ProjectCard {
  const area = areas.find((a) => a.id === p.area)!;
  const type = p.homeTags.includes("bungalow") ? "bungalow" : "flat";
  return {
    slug: p.slug,
    name: p.name,
    shortName: p.shortName,
    developer: p.developer,
    city: p.city,
    area: p.area,
    locality: p.locality,
    homes: p.homesSummary,
    homeTags: p.homeTags,
    homePrices: homePrices(p),
    price: p.startingPrice,
    priceText: fromPrice(p.startingPrice, p.approximatePrice),
    priceNote: p.priceNote,
    taxNote: p.taxNote,
    prices: cardPrices(p),
    cardNote: p.approximatePrice || /starting price/i.test(p.priceNote) ? p.priceNote : `Starting prices. ${p.priceNote}`,
    units: unitsOf(p),
    carpet: formatCarpet([Math.min(...p.homes.map((h) => h.carpet[0])), Math.max(...p.homes.map((h) => h.carpet[1]))], p.homes.some((h) => h.about)),
    type,
    completion: completionOf(p),
    registered: p.rera.length > 0,
    words: [p.name, p.developer, p.locality, p.address, p.city, area.name, area.places, p.homesSummary, type === "flat" ? "flat apartment" : "bungalow house villa"].join(" ").toLowerCase(),
    photo: cover(p.slug),
  };
}

export const projectCards = projects.filter((p) => p.published).map(toCard);
