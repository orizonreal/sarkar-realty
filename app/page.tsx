import Link from "next/link";
import { company } from "@/content/company";
import { guideItemCount } from "@/content/guide";
import { areaSummaries, founderPhoto, projectCards } from "@/lib/projects";
import { faqLd, homeFaq } from "@/lib/faq";
import { interestGroups } from "@/lib/interests";
import { fromPrice, plural } from "@/lib/format";
import { JsonLd, pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { CallLink } from "@/components/CallLink";
import { ContactDetails } from "@/components/ContactDetails";
import { CostPlanner } from "@/components/CostPlanner";
import { Faq } from "@/components/Faq";
import { FounderPhoto } from "@/components/FounderPhoto";
import { Hero } from "@/components/Hero";
import { HomesChosen } from "@/components/HomesChosen";
import { Journey } from "@/components/Journey";
import { LeadForm } from "@/components/LeadForm";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { ServicePanels } from "@/components/ServicePanels";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export const metadata = pageMeta({
  title: "Sarkar Realty | Homes in Kolkata and Pune at your budget",
  description:
    "Find a home that feels right in Madhyamgram, EM Bypass, Rajpur, Sector V or Hadapsar. Set your budget, compare prices, then call, WhatsApp or book a visit.",
  path: "/",
  image: "home",
});

// The feature comes first. The rest run from the lowest starting price up.
const FEATURE = "srijan-spacia";
const homes = [...projectCards].sort((a, b) => Number(b.slug === FEATURE) - Number(a.slug === FEATURE) || a.price - b.price);

const checks = [
  { title: "Ask for the complete cost sheet", text: "Floor-rise, parking, GST, stamp duty and deposits sit on top of the advertised price." },
  { title: "Look up the RERA number yourself", text: "Check the registration and the completion date on the state RERA website." },
  { title: "Compare carpet area, not just BHK", text: "Two 3 BHK flats can differ by more than 200 sq ft inside the walls." },
];

export default function Home() {
  return (
    <div className="home">
      <Hero />

      <section aria-label="Sarkar Realty in short" className="border-b border-line">
        <ul className="wrap flex flex-wrap items-center gap-x-5 gap-y-0.5 py-4 leading-snug text-balance sm:gap-x-7 sm:text-lg sm:py-6 sm:[&>li+li]:border-l sm:[&>li+li]:border-line sm:[&>li+li]:pl-7">
          <li>{company.founderSince}</li>
          <li>Kolkata and Pune</li>
          <li>{projectCards.length === 6 ? "Six" : projectCards.length} current projects</li>
        </ul>
      </section>

      <HomesChosen projects={homes} />

      <ServicePanels />

      <section aria-labelledby="area-title" data-areas>
        <div className="wrap pb-6 md:pb-9 lg:pb-12" data-rise>
          <h2 id="area-title" className="h2">
            Browse by area
          </h2>
        </div>
        <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-7 md:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {areaSummaries.map((a) => (
            <li key={a.id} className="group relative flex flex-col bg-white">
              <ProjectPhoto name={a.from?.name ?? a.name} photo={a.photo} position={a.picture.position} sizes="(min-width: 1344px) 302px, (min-width: 1024px) 23vw, 46vw" frame={2 / 3} className="aspect-[3/4] lg:aspect-[5/8]" />
              <div className="pt-4 lg:pt-6">
                <h3 className="h3">
                  <Link href={`/projects?area=${a.id}`} className="underline-offset-[6px] group-hover:underline group-hover:decoration-1 after:absolute after:inset-0">
                    {a.name}
                  </Link>
                </h3>
                <p className="mt-1.5 leading-snug text-soft">{a.places}</p>
                <p className="num mt-2 leading-snug">
                  {plural(a.count, "project")}
                  <br />
                  {fromPrice(a.lowest.startingPrice, a.lowest.approximatePrice)}
                </p>
                <p className="mt-2 text-base leading-snug text-soft">Picture: {a.from?.name}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-green mt-(--space) bg-banyan py-[min(var(--space),clamp(4.75rem,9vw,8.5rem))] text-white" aria-labelledby="founder-title">
        <div className="wrap grid gap-x-16 gap-y-6 md:gap-y-10 lg:grid-cols-12" data-rise>
          {founderPhoto ? (
            <div className="lg:col-span-5">
              <FounderPhoto photo={founderPhoto} sizes="(min-width: 1024px) 42vw, 100vw" />
            </div>
          ) : (
            <div className="lg:col-span-5">
              <h2 id="founder-title" className="h2">
                Meet Monotosh Sarkar
              </h2>
              <p className="lead mt-5">
                {company.founderRole}
                <br />
                {company.since}
              </p>
            </div>
          )}
          <div className={founderPhoto ? "lg:col-span-7 lg:self-center" : "lg:col-span-7"}>
            {founderPhoto && (
              <h2 id="founder-title" className="h2 mb-6">
                Meet Monotosh Sarkar
              </h2>
            )}
            <p className="font-display text-[clamp(1.5rem,1.25rem+1.15vw,2.25rem)] leading-[1.32]">
              Monotosh founded Sarkar Realty to help buyers in Kolkata and Pune. His approach is simple: understand what you need, match it to your budget and give you
              clear information.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/35 pt-6 md:mt-9 md:pt-8">
              <CallLink place="founder" className="btn btn-white num">
                Call {company.phoneDisplay}
              </CallLink>
              <WhatsAppLink place="founder" className="btn btn-ghost">
                WhatsApp
              </WhatsAppLink>
              <Link href="/about" className="inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
                His career and our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Journey />

      <section id="cost" className="section bg-mist" aria-labelledby="cost-title">
        <div className="wrap">
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-12 lg:items-end" data-rise>
            <h2 id="cost-title" className="h2 lg:col-span-7">
              Know the full cost, then the EMI
            </h2>
            <p className="lead text-soft lg:col-span-5">The advertised price is only the start. Add what applies to your home and see the total.</p>
          </div>
          <div className="mt-7 md:mt-10 lg:mt-14">
            <CostPlanner homes={homes} start={FEATURE} short />
            <noscript>
              <p>The cost planner needs JavaScript. Call {company.phoneDisplay} and we can go through the cost sheet with you.</p>
            </noscript>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="guide-title">
        <div className="wrap grid gap-x-16 gap-y-7 md:gap-y-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6" data-rise>
            <h2 id="guide-title" className="h2">
              Three checks before you book
            </h2>
            <ol className="mt-6 md:mt-8">
              {checks.map((c) => (
                <li key={c.title} className="border-t border-line py-4 md:py-6">
                  <h3 className="h3">{c.title}</h3>
                  <p className="mt-2 max-w-xl text-soft">{c.text}</p>
                </li>
              ))}
            </ol>
            <Link href="/buyers-guide" className="btn btn-solid mt-3">
              Open the {guideItemCount}-point guide
            </Link>
          </div>
          {/* Left out on phones, where the page is long enough. The guide itself shows it. */}
          <div className="max-md:hidden lg:col-span-6">
            <Art name="tool-buyers-guide" sizes="(min-width: 1024px) 560px, 420px" className="mx-auto h-auto w-[420px] lg:w-full lg:max-w-[560px]" />
          </div>
        </div>
      </section>

      <section className="section border-t border-line" aria-labelledby="faq-title">
        <div className="wrap grid gap-x-16 gap-y-6 md:gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4" data-rise>
            <h2 id="faq-title" className="h2">
              Common questions
            </h2>
            <button type="button" data-open="ask" className="btn btn-line mt-5 md:mt-7">
              Ask your own
            </button>
          </div>
          <div className="lg:col-span-8">
            <Faq items={homeFaq} />
          </div>
        </div>
        <JsonLd data={faqLd(homeFaq)} />
      </section>

      <section id="visit" className="section bg-mist" aria-labelledby="visit-title">
        <div className="wrap grid gap-x-16 gap-y-7 md:gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-rise>
            <h2 id="visit-title" className="h2">
              Book a visit
            </h2>
            <p className="lead mt-4 max-w-md text-soft">See the home in person or on a video call. Tell us which one, and when it suits you.</p>
            <div className="mt-9 max-lg:hidden">
              <ContactDetails place="home_visit" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <div id="video-call" className="border border-line bg-white p-5 sm:p-9 lg:p-11">
              <LeadForm form="home-visit" groups={interestGroups} />
            </div>
            <div className="mt-7 md:mt-10 lg:hidden">
              <ContactDetails place="home_visit" short />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
