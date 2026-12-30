import Link from "next/link";
import type { Guide } from "@/content/guides";
import { guideIcons } from "@/components/guideIcons";
import { Art } from "@/components/Art";

const illustrations: Partial<Record<string, string>> = {
  "rera-registration": "rera-registration",
  "carpet-and-built-up-area": "carpet-area",
  "stamp-duty-and-registration": "stamp-duty",
  "gst-on-homes": "gst-on-homes",
};

export function GuideArt({ guide, className }: { guide: Guide; className?: string }) {
  const name = illustrations[guide.slug];
  if (name) {
    return <Art name={`premium/guides/${name}`} sizes={className ? "40px" : "28px"} className={className ?? "size-7 flex-none"} />;
  }
  const Icon = guideIcons[guide.icon];
  return <Icon className={className} />;
}

/** Icon links to the short guides. */
export const GuideTiles = ({ guides }: { guides: Guide[] }) => (
  <ul className="basics">
    {guides.map((g) => {
      return (
        <li key={g.slug}>
          <Link href={`/guides/${g.slug}`} className="tile">
            <GuideArt guide={g} />
            <span>
              <b>{g.name}</b>
              <small>{g.line}</small>
            </span>
          </Link>
        </li>
      );
    })}
  </ul>
);
