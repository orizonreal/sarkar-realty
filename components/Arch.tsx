import { Art } from "@/components/Art";

/**
 * How far up each art file its lowest point is, in percent of its width. With it, every piece stands exactly
 * on the ground line of its doorway.
 */
const ground: Record<string, number> = {
  "area-north-kolkata": 9.5,
  "service-buying-help": 2,
  "service-investment": 9,
  "service-new-launch": 2.5,
  "service-nri": 3.1,
  "service-residential": 2.3,
  "service-site-visit": 7.6,
  "tool-compare": 11.5,
  "tool-contact": 9.5,
  "tool-emi": 13.1,
};

/** A piece of art standing in a doorway with a round top, like the letter A in the logo. */
export function Arch({ art, sizes, className = "", door = "", artClass = "w-full", eager }: { art: string; sizes: string; className?: string; door?: string; artClass?: string; eager?: boolean }) {
  return (
    <div aria-hidden="true" className={`relative flex items-end justify-center ${className}`}>
      <div className={`absolute inset-x-0 top-0 bottom-0 rounded-t-full ${door}`} />
      <div className={`relative ${artClass}`}>
        <Art name={art} sizes={sizes} eager={eager} className="block h-auto w-full" style={{ marginBottom: `-${ground[art] ?? 0}%` }} />
      </div>
    </div>
  );
}
