import Link from "next/link";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { fromPrice, plural } from "@/lib/format";
import { areaSummaries, projectCards } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { AreaCards } from "@/components/Explore";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquireButton } from "@/components/EnquireButton";
import { HomeRow } from "@/components/HomeRow";
import { SaraAvatar } from "@/components/SaraAvatar";

export const dynamicParams = false;
export const generateStaticParams = () => areaSummaries.map((a) => ({ area: a.id }));

const find = (id: string) => areaSummaries.find((a) => a.id === id);
/** "in North Kolkata", "near Sector V" */
const where = (name: string) => (name.startsWith("Near") ? name.replace("Near", "near") : `in ${name}`);

export async function generateMetadata({ params }: PageProps<"/areas/[area]">) {
  const a = find((await params).area);
  if (!a) return {};
  return pageMeta({
    title: `Homes ${where(a.name)} | Sarkar Realty`,
    description: `${plural(a.count, "project")} ${where(a.name)}, ${fromPrice(a.lowest.startingPrice, a.lowest.approximatePrice).replace("From", "from")}. Carpet areas, starting prices and RERA details.`,
    path: `/areas/${a.id}`,
    image: `area-${a.id}`,
  });
}

export default async function AreaPage({ params }: PageProps<"/areas/[area]">) {
  const a = find((await params).area);
  if (!a) notFound();
  const homes = projectCards.filter((p) => p.area === a.id).sort((x, y) => x.price - y.price);
  const place = where(a.name);
  // The forms list an area together with its places
  const area = areas.find((x) => x.id === a.id)!;
  return (
    <>
      <div className="bg-paper">
        <div className="wrap pb-14">
          <Breadcrumbs
            trail={[
              { name: "Projects", path: "/projects" },
              { name: a.name, path: `/areas/${a.id}` },
            ]}
          />
          <div className="page-head">
            <div>
              <h1 className="h1">Homes {place}</h1>
              <p>{a.intro}</p>
              <p className="num font-semibold text-ink">
                {plural(a.count, "project")}, {fromPrice(a.lowest.startingPrice, a.lowest.approximatePrice).replace("From", "from")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" data-open="ask" data-topic={`area:${a.id}`} className="btn">
                <SaraAvatar size={28} className="-my-1 -ml-1" /> Ask Sara about homes here
              </button>
              <EnquireButton project={`${area.name} (${area.places})`} className="btn btn-line">
                Enquire
              </EnquireButton>
            </div>
          </div>
          <ul className="grid gap-5">
            {homes.map((h, i) => (
              <li key={h.slug}>
                <HomeRow home={h} eager={i === 0} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section className="section" aria-labelledby="other-areas">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="other-areas" className="h2">
              Other areas
            </h2>
            <Link href="/projects" className="more">
              All projects
            </Link>
          </div>
          <AreaCards without={a.id} />
        </div>
      </section>
    </>
  );
}
