import type { AreaId } from "./types";

interface Area {
  id: AreaId;
  name: string;
  places: string;
  art: string;
  /**
   * How far up the art file its ground line is, in percent of its width. On the home page every piece stands
   * on the bottom edge of the section. The train's rails are cut in the file, so its line sits just below the
   * wheels: the rails then run into the section edge and the cut is never seen.
   */
  ground: number;
  /** Hides the cut end of the rails behind the last carriage. */
  trimRight?: number;
}

export const areas: Area[] = [
  { id: "north-kolkata", name: "North Kolkata", places: "Madhyamgram", art: "area-north-kolkata", ground: 9 },
  { id: "south-kolkata", name: "South Kolkata", places: "EM Bypass and Rajpur", art: "area-south-kolkata", ground: 18.4 },
  { id: "sector-v", name: "Near Sector V", places: "Mahisbathan", art: "area-sector-v", ground: 25.5, trimRight: 3.8 },
  { id: "pune", name: "Pune", places: "Hadapsar", art: "area-pune", ground: 20 },
];
