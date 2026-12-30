import type { ComponentType, SVGProps } from "react";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { company, reraSites } from "@/content/company";
import type { Project } from "@/content/types";
import { formatCarpet, formatDay, formatPrice, fromPrice, keepPrices, keepUnits } from "@/lib/format";
import { faqLd, projectFaq } from "@/lib/faq";
import { homeLabel, plansForHome } from "@/lib/plans";
import { founderPhoto, getMedia, getProject, projectCards, projects, similarProjects, type Photo } from "@/lib/projects";
import { JsonLd, pageMeta } from "@/lib/seo";
import { messages } from "@/lib/whatsapp";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CostPlanner } from "@/components/CostPlanner";
import { EnquireButton } from "@/components/EnquireButton";
import { Faq } from "@/components/Faq";
import { HomeTabs, PictureStrip, TopGallery } from "@/components/Gallery";
import { HomeCard } from "@/components/HomeCard";
import { LeadForm } from "@/components/LeadForm";
import { MapBox } from "@/components/MapBox";
import { PageMenu } from "@/components/PageMenu";
import { Picture } from "@/components/Picture";
import { ProjectVisit } from "@/components/ProjectVisit";
import { Rera } from "@/components/Rera";
import { SaveButton } from "@/components/SaveButton";
import { ShareButton } from "@/components/ShareButton";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { AreaIcon, BallIcon, BedIcon, BuildingIcon, CalendarIcon, CheckIcon, ClubIcon, DocumentIcon, GymIcon, HouseIcon, MapIcon, PeopleIcon, PlotIcon, PoolIcon, TreeIcon } from "@/components/icons";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.name}: ${p.homesSummary}, ${p.locality}`,
    description: `${p.homesSummary} by ${p.developer} at ${p.locality}. ${fromPrice(p.startingPrice, p.approximatePrice)}. Carpet areas, RERA number and site visits with Sarkar Realty.`,
    path: `/projects/${p.slug}`,
    image: p.slug,
  });
}

type IconType = ComponentType<SVGProps<SVGSVGElement>>;
interface Fact {
  label: string;
  value: string;
  icon: IconType;
}

const isRera = (label: string) => /rera/i.test(label);
const phases = (p: Project) => (p.rera.length > 1 ? `${p.rera.length} phases` : (p.rera[0]?.phase ?? "Registered"));

const factIcons: [RegExp, IconType][] = [
  [/land/i, TreeIcon],
  [/towers|bungalows/i, BuildingIcon],
  [/apartments|homes/i, BedIcon],
  [/amenities/i, PoolIcon],
  [/target/i, CalendarIcon],
];
const amenityIcons: [RegExp, IconType][] = [
  [/clubhouse/i, ClubIcon],
  [/pool/i, PoolIcon],
  [/gym/i, GymIcon],
  [/court|tennis|basketball/i, BallIcon],
  [/play area|amphitheatre/i, PeopleIcon],
  [/garden|lawn|pond|park|path/i, TreeIcon],
  [/deck/i, BuildingIcon],
  [/terrace/i, HouseIcon],
];
const iconFor = (list: [RegExp, IconType][], text: string, other: IconType) => list.find(([words]) => words.test(text))?.[1] ?? other;

/** The four facts under the pictures. Where a date or a size is not confirmed, another confirmed fact takes its place. */
function keyFacts(p: Project, carpet: string, area: string): Fact[] {
  const value = (label: RegExp) => p.facts.find((f) => label.test(f.label))?.value;
  const date = p.possession.find((d) => isRera(d.label));
  const bungalows = value(/bungalows/i);
  const homes = value(/apartments|number of homes/i);
  const towers = value(/towers/i)?.match(/^\d+/)?.[0];
  const size = bungalows ? `${bungalows} bungalows` : homes && `${homes} homes${towers ? `, ${towers} towers` : ""}`;
  return [
    { label: "Home sizes", value: p.homesSummary.replace(/ (flats|duplex bungalows)$/, (_, kind) => (kind === "flats" ? "" : " bungalows")), icon: BedIcon },
    { label: "Carpet area", value: carpet, icon: AreaIcon },
    date ? { label: "RERA completion date", value: date.value, icon: CalendarIcon } : { label: "RERA registration", value: phases(p), icon: DocumentIcon },
    size ? { label: "Project size", value: size, icon: BuildingIcon } : { label: "Area", value: area, icon: MapIcon },
  ];
}

/** Rows of three. Two more confirmed facts fill a row that would stay half empty. */
function overviewFacts(p: Project, area: string): Fact[] {
  const list: Fact[] = [
    { label: "Developer", value: p.developer, icon: HouseIcon },
    ...[...p.facts, ...p.possession.filter((d) => !isRera(d.label))].map((f) => ({ ...f, icon: iconFor(factIcons, f.label, PlotIcon) })),
  ];
  const more: Fact[] = [
    { label: "Area", value: area, icon: MapIcon },
    { label: "RERA registration", value: phases(p), icon: DocumentIcon },
  ];
  while (list.length % 3 && more.length) list.push(more.shift()!);
  return list;
}

const menu = [
  { id: "overview", label: "Overview" },
  { id: "sizes", label: "Prices and plans" },
  { id: "pictures", label: "Pictures" },
  { id: "amenities", label: "Amenities" },
  { id: "location", label: "Location" },
  { id: "cost", label: "EMI" },
  { id: "rera", label: "RERA" },
  { id: "faq", label: "Questions" },
];

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const { photos, plans } = getMedia(p.slug);
  const card = projectCards.find((c) => c.slug === p.slug)!;
  const area = areas.find((a) => a.id === p.area)!;
  const faq = projectFaq(p);
  const price = fromPrice(p.startingPrice, p.approximatePrice);
  const agent = company.agentRera[p.state];
  const top = photos.length ? [photos[0], ...(p.topPictures ?? []).map((file) => photos.find((x) => x.src.includes(file))).filter((x): x is Photo => Boolean(x))] : [];
  top.push(...photos.filter((x) => !top.includes(x)).slice(0, 3 - top.length));
  // First the pictures that are not already at the top of the page
  const strip = [...photos.filter((x) => !top.includes(x)), ...top].slice(0, 4);
  const names = p.homes.map((h) => h.name);
  const homes = p.homes.map((h) => ({
    name: homeLabel(h.name),
    short: h.price === null ? "On request" : formatPrice(h.price),
    price: h.price === null ? "On request" : (h.priceText ?? formatPrice(h.price)),
    detail: h.priceDetail,
    carpet: formatCarpet(h.carpet, h.about),
    plans: plansForHome(h.name, names, plans),
  }));

  const priced = p.homes.flatMap((h) => (h.price === null ? [] : [{ tag: h.name, label: homeLabel(h.name), from: h.price }]));

  return (
    <>
      <ProjectVisit slug={p.slug} name={p.name} />
      <div className="wrap">
        <Breadcrumbs
          trail={[
            { name: "Projects", path: "/projects" },
            { name: p.name, path: `/projects/${p.slug}` },
          ]}
        />
        <div className="project-first">
          <div className="project-top">
            <div className="min-w-0">
              <h1>
                {p.name}
                {p.rera.length > 0 && (
                  <span className="registered">
                    <CheckIcon /> RERA registered
                  </span>
                )}
              </h1>
              <p className="by">By {p.developer}</p>
              <p className="place num">
                <MapIcon /> {p.address}
              </p>
            </div>
            <div className="project-price num">
              <b>{keepPrices(price)}</b>
              <small>
                {keepPrices(p.priceNote)}.{" "}
                <a href="#cost" className="more">
                  Check EMI
                </a>
              </small>
              <EnquireButton source="Project page" project={p.name}>
                Enquire now
              </EnquireButton>
            </div>
          </div>
          {photos.length > 0 && (
            <TopGallery name={p.name} photos={photos} top={top}>
              <ShareButton name={p.name} text={`${p.name}, ${p.locality}. ${p.homesSummary}. ${price}.`} />
              <SaveButton slug={p.slug} name={p.name} look="button" />
            </TopGallery>
          )}
          <div className="key-facts num" data-key-facts>
            {keyFacts(p, card.carpet, area.name).map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <Icon />
                <dl>
                  <dt>{label}</dt>
                  <dd>{keepUnits(value)}</dd>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PageMenu items={menu} />

      <div className="project-body">
        <div className="wrap project-columns">
          <div className="min-w-0">
            <section id="overview" aria-labelledby="overview-title" className="panel">
              <h2 id="overview-title">Overview</h2>
              <div className="read-more">
                <p>{keepPrices(keepUnits(p.summary))}</p>
                <details>
                  <summary className="more">
                    <span>Read more</span>
                    <span>Show less</span>
                  </summary>
                  <p>{keepPrices(keepUnits(p.intro))}</p>
                </details>
              </div>
              <dl className="fact-grid num">
                {overviewFacts(p, area.name).map(({ label, value, icon: Icon }) => (
                  <div key={label}>
                    <Icon />
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="sizes" aria-labelledby="sizes-title" className="panel">
              <h2 id="sizes-title">
                <span id="plans" className="anchor" />
                Prices and floor plans
              </h2>
              <HomeTabs project={p.name} homes={homes}>
                <WhatsAppLink project={p.name} message={`${messages.project(p.name)} Please send me the floor plans.`} place="floor_plans" className="btn btn-line btn-s">
                  Ask for floor plans
                </WhatsAppLink>
              </HomeTabs>
              <noscript>
                <ul className="mt-4">
                  {homes.map((h) => (
                    <li key={h.name}>
                      {h.name}: {h.price}, {h.carpet} carpet
                    </li>
                  ))}
                </ul>
              </noscript>
              <p className="mt-3 text-soft">
                {homes.every((h) => h.short === "On request") && `${price}. `}
                {p.priceNote}. Ask for the complete cost sheet before you decide.
              </p>
              {p.plansNote && <p className="mt-2 text-soft">{p.plansNote}</p>}
            </section>

            {photos.length > 1 && (
              <section id="pictures" aria-labelledby="pictures-title" className="panel">
                <h2 id="pictures-title">Pictures</h2>
                <PictureStrip name={p.name} photos={photos} first={strip} />
              </section>
            )}

            <section id="amenities" aria-labelledby="amenities-title" className="panel">
              <h2 id="amenities-title">Amenities</h2>
              <ul className="amenities num">
                {p.amenities.map((a) => {
                  const Icon = iconFor(amenityIcons, a, CheckIcon);
                  return (
                    <li key={a}>
                      <Icon /> {keepUnits(a)}
                    </li>
                  );
                })}
              </ul>
              {p.amenitiesNote && <p className="mt-3 text-soft">{p.amenitiesNote}</p>}
            </section>

            <section id="location" aria-labelledby="location-title" className="panel">
              <h2 id="location-title">Location</h2>
              <div className="location">
                <div className="min-w-0">
                  <p className="num mb-3.5">{p.address}</p>
                  <MapBox query={p.mapQuery} name={p.name} />
                </div>
                <Art name="premium/services/book-a-visit" sizes="130px" className="h-auto w-full" />
              </div>
              {/* One place is a line of text. More than one is a row of small cards. Only confirmed places are in the data. */}
              {p.nearby?.length === 1 && (
                <p className="mt-4">
                  Nearby: <b className="font-semibold">{p.nearby[0].name}</b>, {p.nearby[0].note.charAt(0).toLowerCase() + p.nearby[0].note.slice(1)}.
                </p>
              )}
              {p.nearby && p.nearby.length > 1 && (
                <ul className="amenities mt-4" aria-label="Nearby places">
                  {p.nearby.map((n) => (
                    <li key={n.name}>
                      <MapIcon />
                      <span>
                        {n.name}
                        <small className="block text-soft">{n.note}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section id="cost" aria-labelledby="cost-title" className="panel">
              <h2 id="cost-title">Full cost and EMI</h2>
              <CostPlanner homes={[priced.length ? { ...card, homePrices: priced } : card]} start={p.slug} />
            </section>

            <section id="rera" aria-labelledby="rera-title" className="panel">
              <h2 id="rera-title">{p.possession.length ? "RERA and possession" : "RERA registration"}</h2>
              {p.possession.length > 0 && (
                <dl className="possession num">
                  {p.possession.map((d) => (
                    <div key={d.label}>
                      <dt>{d.label}</dt>
                      <dd>{d.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {/* Two different numbers: the project's, and ours as its agent */}
              <div className="registrations">
                <div data-project-rera>
                  <p>Project registration</p>
                  <dl>
                    {p.rera.map((r) => (
                      <div key={r.number}>
                        {r.phase ? <dt>{r.phase}</dt> : <dt className="sr-only">RERA number</dt>}
                        <dd>
                          <Rera value={r.number} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <a href={reraSites[p.state].url} target="_blank" rel="noopener noreferrer" className="more mt-2">
                    Check on the RERA website
                  </a>
                </div>
                <div data-our-rera>
                  <p>Our agent registration</p>
                  <p className="font-semibold">
                    <Rera value={agent.number} />
                  </p>
                  <small className="num block">
                    Agent RERA, {agent.state}. Registered to {agent.registeredTo}. Valid until {formatDay(agent.validUntil)}.
                  </small>
                </div>
              </div>
              <p className="mt-3 text-soft">
                We are a channel partner, not the developer.{" "}
                <a href={p.website} target="_blank" rel="noopener" className="link">
                  See the project&apos;s own website
                </a>
              </p>
            </section>

            <section id="faq" aria-labelledby="faq-title" className="panel">
              <h2 id="faq-title">Common questions</h2>
              <Faq items={faq} />
              <JsonLd data={faqLd(faq)} />
            </section>

            {/* Phones and tablets have no card at the side */}
            <section aria-labelledby="ask-title" className="panel enquiry-short">
              <h2 id="ask-title">Interested in {p.name}?</h2>
              <p>Get the cost sheet, floor plans and visit times.</p>
              <EnquireButton source="Project page" project={p.name} className="btn mt-4">
                Get details
              </EnquireButton>
            </section>
          </div>

          <aside className="enquiry-card" aria-labelledby="card-title">
            <h2 id="card-title">Interested in {p.name}?</h2>
            <p>Get the cost sheet, floor plans and visit times.</p>
            <LeadForm
              source="Project page"
              fields={["name", "mobile"]}
              known={{ interest: p.name }}
              look="stack"
              submit="Get details"
              after={
                <WhatsAppLink project={p.name} place="project_card" className="btn btn-line mt-2.5 w-full">
                  WhatsApp
                </WhatsAppLink>
              }
            />
            {founderPhoto && (
              <div className="who">
                <Picture photo={founderPhoto} alt="" sizes="52px" />
                <p>
                  <b>{company.founder}</b>
                  <small>{company.founderRole}</small>
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>

      <section aria-labelledby="similar" className="section">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="similar" className="h2">
              Similar homes
            </h2>
          </div>
          <ul className="cards">
            {similarProjects(p).map((s) => (
              <li key={s.slug}>
                <HomeCard home={s} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
