import Link from "next/link";
import { areasKnown, company, disclaimers, experience, timeline } from "@/content/company";
import { founderPhoto } from "@/lib/projects";
import { JsonLd, pageMeta, personLd } from "@/lib/seo";
import { AgentRera } from "@/components/AgentRera";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallLink } from "@/components/CallLink";
import { FounderPhoto } from "@/components/FounderPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CheckIcon } from "@/components/icons";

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
      <div className="wrap pb-12">
        <Breadcrumbs trail={[{ name: "About", path: "/about" }]} />
        <h1 className="h1 mt-1.5">Buying a home deserves honest advice, not a sales pitch</h1>
        <div className="two mt-4">
          <p>
            Sarkar Realty is an independent real estate advisory and channel partner working in Kolkata and Pune. We are not a developer. We help you compare projects from different
            developers and choose the one that suits you.
          </p>
          <p>
            Some of our clients are buying a first home. Some are moving to a bigger one. Others want a long-term investment or a home for their family. The right property is not always
            the most expensive one. It is the one that fits your needs, your budget and how you plan to live.
          </p>
        </div>
      </div>

      <section className="section bg-mist" aria-labelledby="founder">
        <div className="wrap founder">
          {founderPhoto && <FounderPhoto photo={founderPhoto} sizes="270px" />}
          <div>
            <h2 id="founder" className="h2">
              {company.founder}
            </h2>
            <p className="mt-1.5 text-soft">
              {company.founderRole}. {company.since}.
            </p>
            <div className="mt-3 grid max-w-[46rem] gap-3">
              <p>
                Monotosh started in real estate in 2012. He has worked with 3B, Square Yards and 360, set up his own venture, VLJ, in 2018 and handled Pune market operations at PropMart
                Realty before founding Sarkar Realty.
              </p>
              <p>His work covers residential sales, luxury property, developer relationships and negotiation, as well as buyers who live abroad and high-net-worth clients.</p>
              <p>His approach is simple: understand the requirement, match it to the budget, give clear information, and make the process comfortable.</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <CallLink place="about" className="btn num">
                Call {company.phoneDisplay}
              </CallLink>
              <WhatsAppLink place="about">WhatsApp</WhatsAppLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <div>
            <h2 className="h2-s mb-4">Career so far</h2>
            <dl className="fact-list num">
              {timeline.map((t) => (
                <div key={t.what}>
                  <dt>{t.when || <span className="sr-only">Next</span>}</dt>
                  <dd>{t.what}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="h2-s mb-4">Our mission</h2>
            <ul className="ticks">
              {mission.map((m) => (
                <li key={m}>
                  <CheckIcon /> {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap two mt-10">
          <div>
            <h2 className="h2-s mb-3">Our vision</h2>
            <p>To be one of the most trusted real estate advisory brands in India, known for professionalism, transparency and long relationships with the people we serve.</p>
          </div>
          <div>
            <h2 className="h2-s mb-3">Our motto</h2>
            <p className="font-display text-xl text-banyan">{company.motto}</p>
          </div>
        </div>
      </section>

      <section className="section bg-paper" aria-labelledby="areas">
        <div className="wrap">
          <div className="two">
            {Object.entries(areasKnown).map(([city, places], i) => (
              <div key={city}>
                <h2 id={i === 0 ? "areas" : undefined} className="h2-s mb-3">
                  Areas we know in {city}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {places.map((p) => (
                    <li key={p} className="tile rounded-lg px-3 pt-1.5 pb-1">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <h2 className="h2 mt-12">Developer and project experience</h2>
          <p className="mt-2 max-w-3xl text-soft">{disclaimers.experience}</p>
          <div className="two mt-6">
            {experience.map((e) => (
              <div key={e.city} className="panel mb-0">
                <h3 className="h3 mb-3">{e.city}</h3>
                <dl className="fact-list">
                  {e.groups.map((g) => (
                    <div key={g.name}>
                      <dt className="font-medium text-ink">{g.name}</dt>
                      <dd className="text-soft">{g.projects.join(", ")}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <div className="panel mt-7 mb-0">
            <h2>Our agent registration</h2>
            <p className="mb-3 text-soft">Our own RERA numbers as a real estate agent. Each project has a separate number on its page.</p>
            <AgentRera className="grid gap-x-10 md:grid-cols-2" />
          </div>
          <Link href="/projects" className="btn mt-7">
            See the projects we show now
          </Link>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", ...personLd, knowsAbout: ["Residential real estate", "Property advisory"] }} />
    </>
  );
}
