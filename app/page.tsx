import Link from "next/link";
import { company } from "@/content/company";
import { guideItemCount } from "@/content/guide";
import { areaSummaries, founderPhoto, projectCards } from "@/lib/projects";
import { interestGroups } from "@/lib/interests";
import { fromPrice, plural } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { BudgetLine, BudgetMatches, BudgetProvider } from "@/components/BudgetLine";
import { CallLink } from "@/components/CallLink";
import { CompareMadhyamgram } from "@/components/CompareMadhyamgram";
import { ContactDetails } from "@/components/ContactDetails";
import { EmiCalculator } from "@/components/EmiCalculator";
import { FounderPhoto } from "@/components/FounderPhoto";
import { LeadForm } from "@/components/LeadForm";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { ArrowIcon } from "@/components/icons";

export const metadata = pageMeta({
  title: "Sarkar Realty | Homes in Kolkata and Pune at your budget",
  description:
    "Set your budget and see which homes in Madhyamgram, EM Bypass, Rajpur, Sector V and Hadapsar fit it. Compare prices, then call, WhatsApp or book a site visit.",
  path: "/",
  image: "home",
});

// Uneven rows on large screens: 7 + 5, 5 + 7, a wide row with text beside it, then one full-width picture.
const spans = [
  { cell: "md:col-span-7", photo: "aspect-[4/3] md:aspect-[8/5]", sizes: "(min-width: 768px) 58vw, 100vw" },
  { cell: "md:col-span-5", photo: "aspect-[4/3] md:aspect-auto md:flex-1", sizes: "(min-width: 768px) 50vw, 100vw" },
  { cell: "md:col-span-5", photo: "aspect-[4/3] md:aspect-auto md:flex-1", sizes: "(min-width: 768px) 50vw, 100vw" },
  { cell: "md:col-span-7", photo: "aspect-[4/3] md:aspect-[8/5]", sizes: "(min-width: 768px) 58vw, 100vw" },
  { cell: "md:col-span-12", photo: "aspect-[4/3] md:aspect-[16/9]", sizes: "(min-width: 768px) 66vw, 100vw", beside: true },
  { cell: "md:col-span-12", photo: "aspect-[4/3] md:aspect-[21/9]", sizes: "(min-width: 1344px) 1280px, 100vw" },
];

const steps = [
  { title: "Understand your need", text: "Your budget, your area, who will live there and when you want to move." },
  { title: "Shortlist", text: "A few projects that suit your budget and area." },
  { title: "Site visit", text: "We arrange the visit and the project presentation." },
  { title: "Compare costs", text: "Look at the complete cost: charges, parking, GST and registration." },
  { title: "Booking support", text: "Help with negotiation, booking and the transaction steps." },
];

const previewChecks = [
  { title: "Ask for the complete cost sheet", text: "Floor-rise, parking, GST, stamp duty and deposits sit on top of the advertised price." },
  { title: "Look up the RERA number yourself", text: "Check the registration and the completion date on the state RERA website." },
  { title: "Compare carpet area, not just BHK", text: "Two 3 BHK flats can differ by more than 200 sq ft inside the walls." },
];

export default function Home() {
  return (
    <>
      <BudgetProvider projects={projectCards}>
        <section className="bg-mist">
          <div className="wrap grid pt-4 pb-3 sm:pt-6 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-10 lg:pt-10 lg:pb-12">
            <div className="lg:col-span-7 lg:row-start-2">
              <h1 className="h1">Find the right home in Kolkata or Pune, at your budget</h1>
              <p className="mt-2 max-w-xl leading-snug lg:mt-5 lg:text-xl">
                Set your budget to see which projects fit.
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 lg:row-span-full lg:self-center">
              <Art
                name="hero-main"
                eager
                sizes="(min-width: 1344px) 580px, (min-width: 1024px) 42vw, 240px"
                className="settle mx-auto h-[240px] w-[240px] lg:h-auto lg:w-full lg:scale-110"
              />
            </div>
            <div className="mt-1 max-w-[720px] lg:col-span-7 lg:row-start-3 lg:mt-9">
              <BudgetLine />
              <noscript>
                <a href="#matches" className="link link-row">
                  See all six projects
                </a>
              </noscript>
            </div>
          </div>
        </section>
        <BudgetMatches />
      </BudgetProvider>

      <section className="section" aria-labelledby="all-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <h2 id="all-title" className="h2">
              All {projectCards.length === 6 ? "six" : ""} projects
            </h2>
            <Link href="/projects" className="link link-row">
              Filter by area, size and budget
            </Link>
          </div>
          <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-12 md:gap-y-16">
            {projectCards.map((p, i) => {
              const s = spans[i % spans.length];
              return (
                <li key={p.slug} className={s.cell}>
                  <article className={`group relative flex h-full flex-col ${s.beside ? "md:grid md:grid-cols-12 md:items-end md:gap-8" : ""}`}>
                    <ProjectPhoto name={p.name} photo={p.showcase} sizes={s.sizes} className={`max-md:-mx-5 ${s.photo} ${s.beside ? "md:col-span-8" : ""}`} />
                    <div className={`mt-4 ${s.beside ? "md:col-span-4 md:mt-0" : ""}`}>
                      <h3 className="h3">
                        <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
                          {p.name}
                        </Link>
                      </h3>
                      <p className="mt-1">
                        {p.locality}. {p.homes}
                      </p>
                      <p className="num mt-2 text-2xl leading-tight font-semibold">{p.priceText}</p>
                      <p className="text-base leading-snug text-soft">{p.priceNote}</p>
                      <span aria-hidden="true" className="mt-2 inline-flex items-center gap-2 font-medium text-banyan group-hover:underline">
                        View project <ArrowIcon width={18} height={18} />
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* No space below: the art stands on the bottom edge of the section. */}
      <section className="section overflow-hidden bg-mist !pb-0" aria-labelledby="area-title">
        <div className="wrap">
          <h2 id="area-title" className="h2 max-w-2xl">
            Browse by area
          </h2>
          <p className="mt-4 max-w-xl text-soft">Lowest starting price in each area. What it includes differs, so see the note on each project.</p>
          <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-12 lg:mt-12 lg:grid-cols-4 lg:gap-x-8">
            {areaSummaries.map((a) => (
              <li key={a.id} className="group relative flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl lg:text-3xl">
                    <Link href={`/projects?area=${a.id}`} className="group-hover:underline underline-offset-4 decoration-2 after:absolute after:inset-0">
                      {a.name}
                    </Link>
                  </h3>
                  <p className="mt-1 leading-snug text-soft">{a.places}</p>
                  <p className="num mt-2 leading-snug">
                    {plural(a.count, "project")}
                    <br />
                    {fromPrice(a.lowest.startingPrice, a.lowest.approximatePrice)}
                  </p>
                </div>
                <Art
                  name={a.art}
                  sizes="(min-width: 1344px) 310px, (min-width: 1024px) 24vw, 45vw"
                  className="mt-2 aspect-square w-full lg:mt-4"
                  style={{ marginBottom: `-${a.ground}%`, clipPath: a.trimRight ? `inset(0 ${a.trimRight}% 0 0)` : undefined }}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="compare-title">
        <div className="wrap">
          <h2 id="compare-title" className="h2">
            Two homes in Madhyamgram
          </h2>
          <p className="mt-4 max-w-xl">
            Same part of town, different homes. Good Earth starts lower and has 2 BHK flats. Spacia starts at 3 BHK and goes up to 4 BHK.
          </p>
          <div className="mt-8">
            <CompareMadhyamgram />
          </div>
        </div>
      </section>

      <section className="section bg-mist" aria-labelledby="founder-title">
        <div className="wrap grid gap-8 md:grid-cols-12 md:gap-10">
          {founderPhoto && (
            <div className="md:col-span-5">
              <FounderPhoto photo={founderPhoto} sizes="(min-width: 768px) 42vw, 100vw" />
            </div>
          )}
          <div className={founderPhoto ? "md:col-span-7 md:self-center" : "contents"}>
            <h2
              id="founder-title"
              className={`leading-[0.88] tracking-[-0.025em] text-banyan ${founderPhoto ? "text-[clamp(3rem,7.4vw,7rem)]" : "text-[clamp(2.5rem,14.8vw,12rem)] md:col-span-12"}`}
            >
              Meet Monotosh Sarkar
            </h2>
            {!founderPhoto && (
              <p className="text-3xl leading-[1.08] font-semibold [font-stretch:84%] md:col-span-5 lg:text-4xl">{company.since}</p>
            )}
            <div className={founderPhoto ? "" : "md:col-span-7"}>
              {founderPhoto && <p className="mt-6 text-2xl font-semibold [font-stretch:84%]">{company.since}</p>}
              <p className={`max-w-xl lg:text-xl ${founderPhoto ? "mt-3" : ""}`}>
                Monotosh founded Sarkar Realty to help buyers in Kolkata and Pune. His approach is simple: understand what you need, match it
                to your budget and give you clear information.
              </p>
              <p className="mt-4 max-w-xl lg:text-xl">&ldquo;{company.motto}&rdquo;</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <CallLink place="founder" className="btn btn-solid num">
                  Call {company.phoneDisplay}
                </CallLink>
                <WhatsAppLink place="founder">WhatsApp</WhatsAppLink>
              </div>
              <Link href="/about" className="link link-row mt-3">
                His career and our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="help-title">
        <div className="wrap">
          <h2 id="help-title" className="h2">
            How we help
          </h2>
          <ol className="mt-10 ml-[18px] lg:ml-0 lg:grid lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="relative border-l-2 border-leaf pb-9 pl-8 last:border-transparent last:pb-0 lg:border-t-2 lg:border-l-0 lg:pt-9 lg:pr-6 lg:pb-0 lg:pl-0 lg:last:border-leaf">
                <span
                  aria-hidden="true"
                  className="num absolute top-0 left-0 flex size-9 -translate-x-[19px] items-center justify-center rounded-full bg-banyan font-semibold text-white lg:-translate-x-0 lg:-translate-y-[19px]"
                >
                  {i + 1}
                </span>
                <h3 className="pt-1 text-2xl lg:pt-0">{s.title}</h3>
                <p className="mt-2 max-w-md text-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/services" className="link link-row mt-8">
            See all our services
          </Link>
        </div>
      </section>

      <section className="section border-t border-line" aria-labelledby="emi-title">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 id="emi-title" className="h2">
              What would the loan cost each month?
            </h2>
            <Art name="tool-emi" sizes="(min-width: 1024px) 400px, 260px" className="mt-4 h-auto w-[260px] lg:mt-8 lg:w-full lg:max-w-[400px]" />
          </div>
          <div className="lg:col-span-8 lg:self-center">
            <EmiCalculator />
          </div>
        </div>
      </section>

      <section className="section bg-mist" aria-labelledby="guide-title">
        <div className="wrap grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
          <Art name="tool-buyers-guide" sizes="(min-width: 768px) 520px, 250px" className="h-auto w-[250px] md:col-span-5 md:w-full" />
          <div className="md:col-span-7">
            <h2 id="guide-title" className="h2">
              Three checks before you book
            </h2>
            <ul className="mt-6">
              {previewChecks.map((c) => (
                <li key={c.title} className="border-t border-line py-5">
                  <h3 className="text-2xl">{c.title}</h3>
                  <p className="mt-1.5 max-w-xl text-soft">{c.text}</p>
                </li>
              ))}
            </ul>
            <Link href="/buyers-guide" className="btn btn-solid mt-3">
              Open the full {guideItemCount}-point guide
            </Link>
          </div>
        </div>
      </section>

      <section id="visit" className="section" aria-labelledby="visit-title">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 id="visit-title" className="h2">
              Book a site visit
            </h2>
            <p className="mt-4 max-w-md">Tell us which project or area you want to see, and when it suits you.</p>
            <Art name="service-site-visit" sizes="(min-width: 1024px) 380px, 240px" className="mt-6 h-auto w-[240px] lg:w-[380px]" />
            <div className="mt-6 max-lg:hidden">
              <ContactDetails place="home_visit" />
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <LeadForm form="home-visit" groups={interestGroups} />
            <div className="mt-10 lg:hidden">
              <ContactDetails place="home_visit" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
