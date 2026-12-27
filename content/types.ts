export type AreaId = "north-kolkata" | "south-kolkata" | "sector-v" | "pune";
export type StateCode = "WB" | "MH";
export type HomeTag = "2" | "3" | "4" | "bungalow";

export interface HomeType {
  name: string;
  /** Carpet area in sq ft, as a range. Use the same number twice for a single size. */
  carpet: [number, number];
  /** True when the source gives an approximate area. */
  about?: boolean;
  /** Starting price in rupees. null means price on request. */
  price: number | null;
  /** Replaces the formatted price, for exact quoted figures. */
  priceText?: string;
  priceDetail?: string;
}

export interface Project {
  slug: string;
  name: string;
  /** Used on the budget line, where space is tight. */
  shortName: string;
  published: boolean;
  developer: string;
  area: AreaId;
  state: StateCode;
  city: "Kolkata" | "Pune";
  /** Short place name for cards. */
  locality: string;
  address: string;
  mapQuery: string;
  homesSummary: string;
  homeTags: HomeTag[];
  /** Starting price in rupees, used for the budget line, filters and sorting. */
  startingPrice: number;
  approximatePrice?: boolean;
  priceNote: string;
  /** Shown in the cost planner when the price already covers some taxes. */
  taxNote?: string;
  /** Two or three sentences for the top of the project page. */
  summary: string;
  /** The longer text behind "Read more". */
  intro: string;
  homes: HomeType[];
  facts: { label: string; value: string }[];
  amenities: string[];
  amenitiesNote?: string;
  /** Shown above the floor plans. */
  plansNote?: string;
  possession: { label: string; value: string }[];
  rera: { phase?: string; number: string }[];
  /** Places nearby, only when the project's own website names them. */
  nearby?: { name: string; note: string }[];
  /** Files for the second and third picture at the top of the project page. */
  topPictures?: [string, string];
  website: string;
  /** Facts still to be confirmed. Never shown on the site, listed by `npm run check:launch`. */
  toConfirm: string[];
}
