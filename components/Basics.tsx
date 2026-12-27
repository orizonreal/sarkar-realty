import Link from "next/link";
import { guides } from "@/content/guides";
import { guideIcons } from "@/components/guideIcons";

/** Six icon links to the short guides about property words. */
export const Basics = () => (
  <ul className="basics">
    {guides
      .filter((g) => g.onHome)
      .map((g) => {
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
