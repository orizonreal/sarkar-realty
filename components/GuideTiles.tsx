import Link from "next/link";
import type { Guide } from "@/content/guides";
import { guideIcons } from "@/components/guideIcons";

/** Icon links to the short guides. */
export const GuideTiles = ({ guides }: { guides: Guide[] }) => (
  <ul className="basics">
    {guides.map((g) => {
      const Icon = guideIcons[g.icon];
      return (
        <li key={g.slug}>
          <Link href={`/guides/${g.slug}`} className="tile">
            <Icon />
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
