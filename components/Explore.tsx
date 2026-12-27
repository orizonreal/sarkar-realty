import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { BANDS } from "@/lib/budget";
import { applyFilters, filterQuery, kinds, noFilters, sizes, type Filters } from "@/lib/filters";
import { formatPrice, plural } from "@/lib/format";
import { areaSummaries, projectCards } from "@/lib/projects";
import { Picture } from "@/components/Picture";
import { Tabs } from "@/components/Tabs";
import { BedIcon, BuildingIcon, HouseIcon, RupeeIcon } from "@/components/icons";

/** One choice, and how many projects it leads to. The number is counted by the same filters as the Projects page. */
function Way({ icon: Icon, label, filters }: { icon: ComponentType<SVGProps<SVGSVGElement>>; label: string; filters: Partial<Filters> }) {
  const f = { ...noFilters, ...filters };
  const count = applyFilters(projectCards, f).length;
  if (!count) return null;
  return (
    <li>
      <Link href={`/projects${filterQuery(f)}`}>
        <Icon />
        <b className="num">{label}</b>
        <span>{plural(count, "project")}</span>
      </Link>
    </li>
  );
}

export function AreaCards({ without }: { without?: string }) {
  return (
    <ul className="areas" data-areas>
      {areaSummaries
        .filter((a) => a.id !== without)
        .map((a) => (
          <li key={a.id}>
            <Link href={`/areas/${a.id}`} className="area on-green">
              {a.photo && <Picture photo={a.photo} alt="" sizes="(min-width: 1081px) 340px, (min-width: 761px) 50vw, 90vw" style={{ objectPosition: a.picture.position }} />}
              <div>
                <h3>{a.name}</h3>
                <p>{a.places}</p>
                <p className="num">
                  <b>
                    {plural(a.count, "project")} from {a.lowest.approximatePrice ? "about " : ""}
                    {formatPrice(a.lowest.startingPrice)}
                  </b>
                </p>
              </div>
            </Link>
          </li>
        ))}
    </ul>
  );
}

/** Four ways into the list of projects. */
export function Explore() {
  const builders = [...new Set(projectCards.map((p) => p.developer))];
  return (
    <Tabs
      title="Explore your way"
      titleId="areas-title"
      label="Choose homes by"
      tabs={[
        { id: "by-area", label: "Area", content: <AreaCards /> },
        {
          id: "by-budget",
          label: "Budget",
          content: (
            <ul className="ways">
              {BANDS.map((b) => (
                <Way key={b.id} icon={RupeeIcon} label={b.label} filters={{ budget: [b.id] }} />
              ))}
            </ul>
          ),
        },
        {
          id: "by-bedrooms",
          label: "Bedrooms",
          content: (
            <ul className="ways">
              {sizes.map((s) => (
                <Way key={s.value} icon={BedIcon} label={s.label} filters={{ homes: [s.value] }} />
              ))}
              <Way icon={HouseIcon} label={kinds[1].label} filters={{ type: ["bungalow"] }} />
            </ul>
          ),
        },
        {
          id: "by-builder",
          label: "Builder",
          content: (
            <ul className="ways">
              {builders.map((b) => (
                <Way key={b} icon={BuildingIcon} label={b} filters={{ q: b }} />
              ))}
            </ul>
          ),
        },
      ]}
    />
  );
}
