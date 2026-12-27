import type { AreaId } from "./types";

interface Area {
  id: AreaId;
  name: string;
  places: string;
  /** The project picture that stands for this area on the home page. */
  picture: { project: string; photo: string; position?: string };
}

export const areas: Area[] = [
  { id: "north-kolkata", name: "North Kolkata", places: "Madhyamgram", picture: { project: "dtc-good-earth", photo: "03-natural-pond" } },
  { id: "south-kolkata", name: "South Kolkata", places: "EM Bypass and Rajpur", picture: { project: "srijan-orizon", photo: "03-orizon-from-above" } },
  { id: "sector-v", name: "Near Sector V", places: "Mahisbathan", picture: { project: "crown-at-aquaview", photo: "02-infinity-pool" } },
  { id: "pune", name: "Pune", places: "Hadapsar", picture: { project: "majestique-rhythm-county", photo: "02-swimming-pool-photo", position: "88% 50%" } },
];
