import type { AreaId } from "./types";

interface Area {
  id: AreaId;
  name: string;
  places: string;
  /** Opens the area's own page. Only facts that are also on the project pages. */
  intro: string;
  /** The project picture that stands for this area on the home page. */
  picture: { project: string; photo: string; position?: string };
}

export const areas: Area[] = [
  { id: "north-kolkata", name: "North Kolkata", places: "Madhyamgram", intro: "Both projects are in Madhyamgram. Srijan Spacia is on Jessore Road South, beside Reliance Mall. DTC Good Earth is off Badu Road, near Madhyamgram Chowmatha.", picture: { project: "dtc-good-earth", photo: "01-towers-at-dusk", position: "67% 50%" } },
  { id: "south-kolkata", name: "South Kolkata", places: "EM Bypass and Rajpur", intro: "Srijan Orizon has 3 BHK flats off the Southern EM Bypass. Srijan Nirvana has 3 BHK bungalows at Rajpur, near the Southern Bypass.", picture: { project: "srijan-orizon", photo: "01-the-towers" } },
  { id: "sector-v", name: "Near Sector V", places: "Mahisbathan", intro: "Crown at Aquaview is at Mahisbathan, off Sector V. It has 3 and 4 BHK flats.", picture: { project: "crown-at-aquaview", photo: "01-towers-at-twilight" } },
  { id: "pune", name: "Pune", places: "Hadapsar", intro: "Majestique Rhythm County is on Handewadi Road in Hadapsar. It has 2 and 3 BHK flats.", picture: { project: "majestique-rhythm-county", photo: "01-towers-from-the-street", position: "60% 50%" } },
];
