import Link from "next/link";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { company, disclaimers, reraSites } from "@/content/company";
import { formatCarpet, formatPrice, fromPrice, keepUnits } from "@/lib/format";
import { faqLd, projectFaq } from "@/lib/faq";
import { interestGroups } from "@/lib/interests";
import { plansByHome } from "@/lib/plans";
import { getMedia, getProject, projectCards, projects, similarProjects } from "@/lib/projects";
import { JsonLd, pageMeta } from "@/lib/seo";
import { messages } from "@/lib/whatsapp";
import { agentNote } from "@/components/AgentRera";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactDetails } from "@/components/ContactDetails";
import { CostPlanner } from "@/components/CostPlanner";
import { Faq } from "@/components/Faq";
import { OpeningPicture, PhotoGallery, PlanGallery } from "@/components/Gallery";
import { HomeCard } from "@/components/HomeCard";
import { LeadForm } from "@/components/LeadForm";
import { MapBox } from "@/components/MapBox";
import { PriceBar } from "@/components/PriceBar";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { Rera } from "@/components/Rera";
import { SaveButton } from "@/components/SaveButton";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { AskIcon, CompareIcon } from "@/components/icons";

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

const section = "border-t border-line py-[clamp(3.75rem,7.5vw,7rem)]";
/** A picture that shows one of the amenities, for the amenities section. */
const showsAmenity = /pool|garden|lawn|pond|clubhouse|gym|court|play|park|walk/i;

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const { photos, plans } = getMedia(p.slug);
  const card = projectCards.find((c) => c.slug === p.slug)!;
  const similar = similarProjects(p);
  const faq = projectFaq(p);
  const rera = reraSites[p.state];
  const area = areas.find((a) => a.id === p.area)!;
  const price = fromPrice(p.startingPrice, p.approximatePrice);
  const facts = [{ label: "Homes", value: p.homesSummary }, { label: "Developer", value: p.developer }, { label: "Area", value: area.name }, ...p.facts];
  // Rather one that is not already in the picture wall
  const amenityPhotos = photos.slice(1).filter((x) => showsAmenity.test(x.caption));
  // Shown large, so it must be a large file. One from the end of the gallery first, because those are seen least.
  const amenityPhoto = amenityPhotos.find((x) => photos.indexOf(x) > 5 && x.width >= 1000) ?? amenityPhotos.toReversed().toSorted((a, b) => b.width - a.width)[0] ?? null;

  return (
    <>
      <div className="wrap py-1 md:py-2">
        <Breadcrumbs
          trail={[
            { name: "Projects", path: "/projects" },
            { name: p.name, path: `/projects/${p.slug}` },
          ]}
        />
      </div>
      {photos.length > 0 && <OpeningPicture name={p.name} photos={photos} />}

      <div className="wrap grid gap-x-16 gap-y-8 pt-9 pb-10 lg:grid-cols-12 lg:pt-14 lg:pb-14">
        <div className="lg:col-span-7">
          <h1 className="h1">{p.name}</h1>
          <p className="lead mt-4">
            {p.locality}. {p.homesSummary}
          </p>
          <p className="text-soft">By {p.developer}</p>
        </div>
        <div className="lg:col-span-5">
          <p className="price text-[1.875rem] lg:text-[2.25rem]">{price}</p>
          <p className="mt-1.5 leading-snug text-soft">{p.priceNote}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#visit" className="btn btn-solid max-md:w-full">
              Book a visit
            </a>
            <button type="button" data-open="ask" data-project={p.slug} className="btn btn-line max-md:w-full">
              <AskIcon /> Ask about this home
            </button>
            <SaveButton slug={p.slug} name={p.name} look="button" />
            <Link href={`/compare?homes=${p.slug},${similar[0].slug}`} className="btn btn-line">
              <CompareIcon /> Compare
            </Link>
          </div>
        </div>
      </div>

      <PriceBar name={p.name} price={price} note={p.priceNote} />

      <div className="border-t border-line">
        <div className="wrap">
          <section aria-label={`About ${p.name}`} className="grid gap-x-16 gap-y-10 py-[clamp(3.25rem,6vw,5.5rem)] lg:grid-cols-12">
            <p className="text-xl leading-[1.6] lg:col-span-7 lg:text-[1.375rem]">{keepUnits(p.intro)}</p>
            <dl className="lg:col-span-5 lg:pt-2">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-6 border-t border-line py-3.5 last:border-b">
                  <dt className="flex-none text-soft">{f.label}</dt>
                  <dd className="num text-right leading-snug font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {photos.length > 1 && (
            <section aria-labelledby="pictures" className={section}>
              <h2 id="pictures" className="h2 mb-8 lg:mb-12">
                Pictures
              </h2>
              <PhotoGallery name={p.name} photos={photos} skip={amenityPhoto?.src} />
            </section>
          )}

          <section aria-labelledby="sizes" className={`${section} grid gap-x-16 gap-y-7 lg:grid-cols-12`}>
            <div className="lg:col-span-4">
              <h2 id="sizes" className="h2">
                Homes and prices
              </h2>
              <p className="mt-4 max-w-sm text-soft">
                {p.homes.every((h) => h.price === null) && `${price}. `}
                {p.priceNote}. Ask for the complete cost sheet before you decide.
              </p>
            </div>
            <table className="num w-full table-fixed self-start text-left align-top leading-snug lg:col-span-8">
              <thead>
                <tr className="border-b border-banyan text-base text-soft">
                  <th scope="col" className="w-[28%] py-3 pr-3 font-normal sm:w-[30%]">
                    Home
                  </th>
                  <th scope="col" className="w-[39%] py-3 pr-3 font-normal sm:w-[30%]">
                    Carpet area
                  </th>
                  <th scope="col" className="py-3 font-normal">
                    Starting price
                  </th>
                </tr>
              </thead>
              <tbody className="lg:text-xl">
                {p.homes.map((h) => (
                  <tr key={h.name} className="border-b border-line align-top">
                    <th scope="row" className="py-5 pr-3 font-medium">
                      {h.name}
                    </th>
                    <td className="py-5 pr-3">{formatCarpet(h.carpet, h.about)}</td>
                    <td className="py-5 font-semibold">
                      {h.price === null ? "On request" : (h.priceText ?? formatPrice(h.price))}
                      {h.priceDetail && <span className="mt-1 block text-base font-normal text-soft">{h.priceDetail}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="plans" className={section}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
              <h2 id="plans" className="h2">
                Floor plans
              </h2>
              {/* The brochure stays behind the enquiry form, as on the project's own website. */}
              <a href="#brochure" data-track="brochure_click" data-place="project" data-project={p.name} className="btn btn-line">
                Ask for the brochure
              </a>
            </div>
            {plans.length ? (
              <>
                {p.plansNote && <p className="mb-6 max-w-2xl text-soft">{p.plansNote}</p>}
                <PlanGallery name={p.name} groups={plansByHome(plans)} />
              </>
            ) : (
              <WhatsAppLink project={p.name} message={`${messages.project(p.name)} Please send me the floor plans.`} place="floor_plans" className="link">
                Ask for floor plans on WhatsApp
              </WhatsAppLink>
            )}
          </section>

          <section aria-labelledby="amenities" className={`${section} grid gap-x-16 gap-y-9 lg:grid-cols-12 lg:items-center`}>
            {amenityPhoto && (
              <figure className="lg:col-span-7">
                <ProjectPhoto name={p.name} photo={amenityPhoto} sizes="(min-width: 1344px) 720px, (min-width: 1024px) 56vw, 100vw" className="aspect-[4/3] max-md:-mx-5" />
                <figcaption className="mt-2.5 text-base leading-snug">{amenityPhoto.caption}</figcaption>
              </figure>
            )}
            <div className={amenityPhoto ? "lg:col-span-5" : "lg:col-span-12"}>
              <h2 id="amenities" className="h2">
                Amenities
              </h2>
              <ul className="mt-6">
                {p.amenities.map((a) => (
                  <li key={a} className="num border-t border-line py-4 text-xl leading-tight last:border-b">
                    {keepUnits(a)}
                  </li>
                ))}
              </ul>
              {p.amenitiesNote && <p className="mt-4 text-soft">{p.amenitiesNote}</p>}
            </div>
          </section>

          <section aria-labelledby="location" className={`${section} grid gap-x-16 gap-y-7 lg:grid-cols-12`}>
            <div className="lg:col-span-4">
              <h2 id="location" className="h2">
                Location
              </h2>
              <p className="lead mt-5 max-w-sm">{p.address}</p>
            </div>
            <div className="lg:col-span-8">
              <MapBox query={p.mapQuery} name={p.name} />
            </div>
          </section>
        </div>

        <section id="cost" aria-labelledby="cost-title" className="section bg-mist">
          <div className="wrap">
            <h2 id="cost-title" className="h2 mb-10">
              Know the full cost
            </h2>
            <CostPlanner homes={[card]} start={p.slug} />
          </div>
        </section>

        <div className="wrap">
          <section aria-labelledby="rera" className="grid gap-x-16 gap-y-7 py-[clamp(3.75rem,7.5vw,7rem)] lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="rera" className="h2">
                {p.possession.length ? "Possession and RERA" : "RERA registration"}
              </h2>
              <p className="mt-5 max-w-sm font-medium">{disclaimers.channelPartner}</p>
            </div>
            <div className="lg:col-span-8">
              {p.possession.length > 0 && (
                <dl className="mb-10">
                  {p.possession.map((d) => (
                    <div key={d.label} className="border-t border-line py-4 last:border-b sm:grid sm:grid-cols-[2fr_3fr] sm:gap-6">
                      <dt className="text-soft">{d.label}</dt>
                      <dd className="font-medium">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {/* Two different numbers: the project's, and ours as its agent */}
              <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                <div data-project-rera>
                  <h3 className="h3">Project registration</h3>
                  <dl className="mt-4">
                    {p.rera.map((r) => (
                      <div key={r.number} className="border-t border-line py-3.5 last:border-b">
                        <dt className="text-soft">{r.phase ? `RERA number, ${r.phase}` : "RERA number"}</dt>
                        <dd className="font-medium">
                          <Rera value={r.number} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <a href={rera.url} target="_blank" rel="noopener noreferrer" className="link link-row mt-2">
                    Check it on the {rera.name} website
                  </a>
                </div>
                <div className="self-start bg-mist p-5 md:p-6" data-our-rera>
                  <h3 className="h3">Our agent registration</h3>
                  <dl className="mt-4">
                    <dt className="text-soft">Agent RERA, {company.agentRera[p.state].state}</dt>
                    <dd className="font-medium">
                      <Rera value={company.agentRera[p.state].number} />
                    </dd>
                  </dl>
                  <p className="num mt-2 text-base leading-snug text-soft">{agentNote(p.state)} This is Sarkar Realty&apos;s number, not the project&apos;s.</p>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="faq" className={`${section} grid gap-x-16 gap-y-7 lg:grid-cols-12`}>
            <h2 id="faq" className="h2 lg:col-span-4">
              Common questions
            </h2>
            <div className="lg:col-span-8">
              <Faq items={faq} />
            </div>
            <JsonLd data={faqLd(faq)} />
          </section>
        </div>

        <section id="visit" aria-labelledby="visit-title" className="section bg-mist">
          <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="visit-title" className="h2">
                Visit {p.name}
              </h2>
              <p className="lead mt-4 max-w-md text-soft">See it in person or on a video call. You can ask for the cost sheet and the brochure too.</p>
              <div className="mt-9 max-lg:hidden">
                <ContactDetails place="project_visit" project={p.name} />
              </div>
              <a href={p.website} target="_blank" rel="noopener" className="link link-row mt-4 max-lg:hidden">
                See the project&apos;s own website
              </a>
            </div>
            <div className="lg:col-span-7">
              <div id="brochure" className="border border-line bg-white p-5 sm:p-9 lg:p-11">
                <LeadForm form="project-enquiry" groups={interestGroups} project={p.name} />
              </div>
              <a href={p.website} target="_blank" rel="noopener" className="link link-row mt-4 lg:hidden">
                See the project&apos;s own website
              </a>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="similar" className="section">
        <div className="wrap">
          <h2 id="similar" className="h2">
            You could also look at
          </h2>
          <ul className="mt-9 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-12">
            {similar.map((s) => (
              <li key={s.slug}>
                <HomeCard home={s} shape="aspect-[4/3] lg:aspect-[3/2]" sizes="(min-width: 1344px) 624px, (min-width: 768px) 48vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
