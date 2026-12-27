import Link from "next/link";
import { areasKnown, company, disclaimers, experience, timeline } from "@/content/company";
import { founderPhoto } from "@/lib/projects";
import { JsonLd, pageMeta, personLd } from "@/lib/seo";
import { AgentRera } from "@/components/AgentRera";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallLink } from "@/components/CallLink";
import { FounderPhoto } from "@/components/FounderPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export const metadata = pageMeta({
  title: "About Monotosh Sarkar and Sarkar Realty",
  description:
    "Sarkar Realty is an independent real estate advisory in Kolkata and Pune, founded by Monotosh Sarkar, who has been in real estate since 2012.",
  path: "/about",
  image: "about",
});

const mission = [
  "Give transparent, professional real estate advice",
  "Understand what you need before recommending a property",
  "Connect buyers with reputed developers and quality residential projects",
  "Offer carefully evaluated options across budgets and lifestyles",
  "Make the whole buying journey simpler",
  "Build relationships that last beyond the transaction",
];

export default function About() {
  return (
    <>
      <div>
        <div className="wrap pt-3 pb-14 lg:pb-24">
          <Breadcrumbs trail={[{ name: "About", path: "/about" }]} />
          <h1 className="h1 mt-6 max-w-5xl lg:mt-14">Buying a home deserves honest advice, not a sales pitch</h1>
          <div className="mt-8 grid gap-6 border-t border-line pt-8 md:grid-cols-2 md:gap-16 lg:mt-16 lg:pt-10">
            <p className="text-xl leading-[1.55]">
              Sarkar Realty is an independent real estate advisory and channel partner working in Kolkata and Pune. We are not a developer.
              We help you compare projects from different developers and choose the one that suits you.
            </p>
            <p>
              Some of our clients are buying a first home. Some are moving to a bigger one. Others want a long-term investment or a home
              for their family. The right property is not always the most expensive one. It is the one that fits your needs, your budget
              and how you plan to live.
            </p>
          </div>
        </div>
      </div>

      <section className="section bg-mist" aria-labelledby="founder">
        <div className="wrap grid gap-x-12 gap-y-8 md:grid-cols-12 md:items-center lg:gap-x-16">
          {founderPhoto && (
            <div className="md:col-span-5">
              <FounderPhoto photo={founderPhoto} sizes="(min-width: 1024px) 480px, (min-width: 768px) 38vw, 270px" className="w-[288px] max-w-full md:w-full md:max-w-[504px]" />
            </div>
          )}
          <div className={`grid content-start gap-4 ${founderPhoto ? "md:col-span-7" : "md:col-span-12"}`}>
            <h2 id="founder" className="h1 text-banyan">
              {company.founder}
            </h2>
            <p className="mb-2 text-xl">
              <span className="block font-medium">{company.founderRole}</span>
              {company.since}
            </p>
            <p>
              Monotosh started in real estate in 2012. He has worked with 3B, Square Yards and 360, set up his own venture, VLJ, in 2018 and
              handled Pune market operations at PropMart Realty before founding Sarkar Realty.
            </p>
            <p>
              His work covers residential sales, luxury property, developer relationships and negotiation, as well as buyers who live
              abroad and high-net-worth clients.
            </p>
            <p>His approach is simple: understand the requirement, match it to the budget, give clear information, and make the process comfortable.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <CallLink place="about" className="btn btn-solid num">
                Call {company.phoneDisplay}
              </CallLink>
              <WhatsAppLink place="about">WhatsApp</WhatsAppLink>
            </div>
          </div>
        </div>

        <div className="wrap mt-16 grid gap-x-16 gap-y-6 md:grid-cols-12 lg:mt-24">
          <div className="md:col-span-5">
            <h2 className="h2">Our agent registration</h2>
            <p className="mt-4 max-w-sm text-soft">Our own RERA numbers as a real estate agent. Each project has a separate number on its page.</p>
          </div>
          <AgentRera className="md:col-span-7" />
        </div>

        <div className="wrap mt-16 lg:mt-24">
          <h2 className="h2">Career so far</h2>
          <ol className="mt-6">
            {timeline.map((t) => (
              <li key={t.what} className="grid grid-cols-[7.2rem_1fr] gap-4 border-t border-line py-5 md:grid-cols-12 md:gap-12">
                <span className="num text-xl font-medium text-banyan md:col-span-3">{t.when}</span>
                <span className="text-xl leading-snug md:col-span-9">{t.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-label="Vision and mission">
        <div className="wrap grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="h3">Our vision</h2>
            <p className="mt-4">
              To be one of the most trusted real estate advisory brands in India, known for professionalism, transparency and long
              relationships with the people we serve.
            </p>
            <h2 className="h3 mt-12">Our motto</h2>
            <p className="mt-4 font-display text-[1.75rem] leading-[1.3] text-banyan lg:text-[2.125rem]">
              {company.motto.split(". ").map((line, i, all) => (
                <span key={line} className="block">
                  {line}
                  {i < all.length - 1 && "."}
                </span>
              ))}
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h2 className="h3">Our mission</h2>
            <ul className="mt-4">
              {mission.map((m) => (
                <li key={m} className="border-t border-line py-3.5">
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section border-t border-line" aria-labelledby="areas">
        <div className="wrap">
          <h2 id="areas" className="h2">
            Areas we know
          </h2>
          <dl className="mt-8 grid gap-x-12 md:grid-cols-2">
            {Object.entries(areasKnown).map(([city, places]) => (
              <div key={city} className="border-t border-line py-5">
                <dt className="font-display text-2xl">{city}</dt>
                <dd className="mt-2">{places.join(", ")}</dd>
              </div>
            ))}
          </dl>

          <h2 className="h2 mt-20">Developer and project experience</h2>
          <p className="lead mt-5 max-w-3xl">{disclaimers.experience}</p>
          <div className="mt-9 grid gap-12 md:grid-cols-[3fr_2fr]">
            {experience.map((e) => (
              <div key={e.city}>
                <h3 className="h3">{e.city}</h3>
                <ul className="mt-4">
                  {e.groups.map((g) => (
                    <li key={g.name} className="border-t border-line py-2.5">
                      <span className="font-medium">{g.name}</span>
                      {g.projects.length > 0 && <span className="block text-soft">{g.projects.join(", ")}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link href="/projects" className="btn btn-solid mt-12">
            See the projects we show now
          </Link>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", ...personLd, knowsAbout: ["Residential real estate", "Property advisory"] }} />
    </>
  );
}
