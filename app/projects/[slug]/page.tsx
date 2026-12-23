import Link from "next/link";
import { notFound } from "next/navigation";
import { areas } from "@/content/areas";
import { disclaimers, reraSites } from "@/content/company";
import { formatCarpet, formatPrice, fromPrice } from "@/lib/format";
import { projectFaq } from "@/lib/faq";
import { interestGroups } from "@/lib/interests";
import { getMedia, getProject, projects, similarProjects } from "@/lib/projects";
import { JsonLd, pageMeta } from "@/lib/seo";
import { messages } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Rera } from "@/components/CompareMadhyamgram";
import { PhotoGallery, PlanGallery } from "@/components/Gallery";
import { LeadForm } from "@/components/LeadForm";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";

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

const block = "border-t border-line py-10 md:py-14";

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const { photos, plans } = getMedia(p.slug);
  const faq = projectFaq(p);
  const rera = reraSites[p.state];
  const area = areas.find((a) => a.id === p.area)!;
  const price = fromPrice(p.startingPrice, p.approximatePrice);
  const facts = [
    { label: "Homes", value: p.homesSummary },
    { label: "Developer", value: p.developer },
    { label: "Area", value: area.name },
    ...p.facts,
  ];

  const heading = (
    <div className="wrap grid gap-x-10 gap-y-5 pt-6 pb-8 lg:grid-cols-12 lg:pt-8 lg:pb-12">
      <div className="lg:col-span-8">
        <h1 className="h1">{p.name}</h1>
        <p className="mt-3 text-lg leading-snug lg:mt-4 lg:text-xl">
          {p.locality}. {p.homesSummary}
        </p>
        <p className="text-soft">By {p.developer}</p>
      </div>
      <div className="lg:col-span-4">
        <p className="num text-3xl leading-tight font-semibold [font-stretch:88%] lg:text-4xl">{price}</p>
        <p className="mt-1 text-base leading-snug text-soft">{p.priceNote}</p>
        <div className="mt-5 flex flex-wrap gap-3 max-md:hidden">
          <a href="#visit" className="btn btn-solid">
            Book a site visit
          </a>
          <WhatsAppLink project={p.name} place="project_top">
            WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="wrap pt-1 md:pt-2">
        <Breadcrumbs
          trail={[
            { name: "Projects", path: "/projects" },
            { name: p.name, path: `/projects/${p.slug}` },
          ]}
        />
      </div>
      {photos.length ? (
        <PhotoGallery name={p.name} photos={photos}>
          {heading}
        </PhotoGallery>
      ) : (
        heading
      )}

      <div className="wrap grid gap-x-16 pt-10 lg:grid-cols-12 lg:pt-16">
        <div className="lg:col-span-7">
          <section aria-label={`About ${p.name}`} className="pb-10 md:pb-14">
            <p className="text-xl leading-[1.55] lg:text-[1.375rem]">{p.intro}</p>
            <dl className="mt-9 grid gap-x-10 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="border-t border-line py-3">
                  <dt className="text-base text-soft">{f.label}</dt>
                  <dd className="num text-xl leading-snug font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="sizes" className={block}>
            <h2 id="sizes" className="h3">
              Homes and sizes
            </h2>
            <table className="num mt-5 w-full table-fixed text-left align-top leading-snug">
              <thead>
                <tr className="border-b-2 border-banyan text-base">
                  <th scope="col" className="w-[31%] py-2 pr-3 font-medium">
                    Home
                  </th>
                  <th scope="col" className="w-[29%] py-2 pr-3 font-medium">
                    Carpet area
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Starting price
                  </th>
                </tr>
              </thead>
              <tbody>
                {p.homes.map((h) => (
                  <tr key={h.name} className="border-b border-line align-top">
                    <th scope="row" className="py-3.5 pr-3 font-semibold">
                      {h.name}
                    </th>
                    <td className="py-3.5 pr-3">{formatCarpet(h.carpet, h.about)}</td>
                    <td className="py-3.5">
                      {h.price === null ? "On request" : (h.priceText ?? formatPrice(h.price))}
                      {h.priceDetail && <span className="mt-1 block text-base text-soft">{h.priceDetail}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-base text-soft">
              {p.homes.every((h) => h.price === null) && `${price}. `}
              {p.priceNote}.
            </p>
          </section>

          <section aria-labelledby="plans" className={block}>
            <h2 id="plans" className="h3">
              Floor plans
            </h2>
            {plans.length ? (
              <div className="mt-5">
                {p.plansNote && <p className="mb-5">{p.plansNote}</p>}
                <PlanGallery name={p.name} plans={plans} />
              </div>
            ) : (
              <p className="mt-3">
                <WhatsAppLink
                  project={p.name}
                  message={`${messages.project(p.name)} Please send me the floor plans.`}
                  place="floor_plans"
                  className="link"
                >
                  Ask for floor plans on WhatsApp
                </WhatsAppLink>
              </p>
            )}
            {/* The brochure stays behind the enquiry form, as on the project's own website. */}
            <a href="#brochure" data-track="brochure_click" data-place="project" data-project={p.name} className="btn btn-line mt-5">
              Ask for the brochure
            </a>
          </section>

          <section aria-labelledby="amenities" className={block}>
            <h2 id="amenities" className="h3">
              Amenities
            </h2>
            <ul className="mt-4 gap-x-10 sm:columns-2">
              {p.amenities.map((a) => (
                <li key={a} className="break-inside-avoid border-b border-line py-2.5">
                  {a}
                </li>
              ))}
            </ul>
            {p.amenitiesNote && <p className="mt-4 text-soft">{p.amenitiesNote}</p>}
          </section>

          <section aria-labelledby="location" className={block}>
            <h2 id="location" className="h3">
              Location
            </h2>
            <p className="mt-3 max-w-md">{p.address}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line mt-5"
            >
              Open in Google Maps
            </a>
          </section>

          <section aria-labelledby="rera" className={block}>
            <h2 id="rera" className="h3">
              {p.possession.length ? "Possession and RERA" : "RERA registration"}
            </h2>
            <dl className="mt-4">
              {[
                ...p.possession.map((d) => ({ label: d.label, value: <>{d.value}</> })),
                ...p.rera.map((r) => ({ label: r.phase ? `RERA number, ${r.phase}` : "RERA number", value: <Rera value={r.number} /> })),
              ].map((r) => (
                <div key={r.label} className="border-t border-line py-3 sm:grid sm:grid-cols-[2fr_3fr] sm:gap-6">
                  <dt className="text-soft">{r.label}</dt>
                  <dd className="font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
            <a href={rera.url} target="_blank" rel="noopener noreferrer" className="link link-row mt-2">
              Check it on the {rera.name} website
            </a>
            <p className="mt-4 border-l-4 border-leaf pl-4 font-medium">{disclaimers.channelPartner}</p>
          </section>

          <section aria-labelledby="faq" className={block}>
            <h2 id="faq" className="h3">
              Common questions
            </h2>
            <div className="mt-4">
              {faq.map((f, i) => (
                <details key={f.q} open={i === 0} className="group border-t border-line">
                  <summary className="flex min-h-14 items-center justify-between gap-4 py-3 leading-snug font-semibold">
                    <span>{f.q}</span>
                    <span aria-hidden="true" className="flex-none text-2xl leading-none text-banyan group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="num pb-5">{f.a}</p>
                </details>
              ))}
            </div>
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
              }}
            />
          </section>
        </div>

        <aside aria-labelledby="visit-title" className="lg:col-span-5 xl:col-span-4 xl:col-start-9">
          <div id="visit" className="border-t-4 border-banyan pt-6 pb-16 lg:sticky lg:top-24">
            <h2 id="visit-title" className="h3">
              Ask about {p.name}
            </h2>
            <p className="mt-2 mb-6">Ask for the cost sheet or the brochure, or book a site visit.</p>
            <div id="brochure">
              <LeadForm form="project-enquiry" groups={interestGroups} project={p.name} submit="Send my enquiry" />
            </div>
            <a href={p.website} target="_blank" rel="noopener" className="link link-row mt-4">
              See the full project website
            </a>
          </div>
        </aside>
      </div>

      <section aria-labelledby="similar" className="section border-t border-line">
        <div className="wrap">
          <h2 id="similar" className="h2">
            Compare with these
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-12">
            {similarProjects(p).map((s, i) => (
              <li key={s.slug} className={`group relative ${i === 0 ? "md:col-span-7" : "md:col-span-5"}`}>
                <ProjectPhoto name={s.name} photo={s.photo} sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[4/3] max-md:-mx-5 md:aspect-auto md:h-[clamp(280px,32vw,430px)]" />
                <h3 className="h3 mt-4">
                  <Link href={`/projects/${s.slug}`} className="after:absolute after:inset-0">
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-1">
                  {s.locality}. {s.homes}
                </p>
                <p className="num mt-1 text-2xl leading-tight font-semibold">{s.priceText}</p>
                <p className="text-base leading-snug text-soft">{s.priceNote}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
