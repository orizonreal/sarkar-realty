const LAKH = 100_000;
const TOP = Number.MAX_SAFE_INTEGER;

/** A price band. A home belongs to it when its starting price is inside, ends included. */
export interface Band {
  id: string;
  label: string;
  from: number;
  to: number;
}
const band = (id: string, label: string, from: number, to: number): Band => ({ id, label, from: from * LAKH, to: to === TOP ? TOP : to * LAKH });

/** The choices in the search bar, the project filters, the home finder, the assistant and the enquiry form. */
export const BANDS: Band[] = [
  band("0-60", "Up to ₹60 lakh", 0, 60),
  band("60-75", "₹60 to 75 lakh", 60, 75),
  band("75-100", "₹75 lakh to ₹1 crore", 75, 100),
  band("100-150", "₹1 to 1.5 crore", 100, 150),
  band("150", "Above ₹1.5 crore", 150, TOP),
];
export const bandById = (id: string) => BANDS.find((b) => b.id === id);
export const isTop = (rupees: number) => rupees >= TOP;
export const inBand = (price: number, b: Pick<Band, "from" | "to">) => price >= b.from && price <= b.to;
