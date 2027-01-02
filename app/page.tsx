import Link from "next/link";
import type { CSSProperties } from "react";
import { areas } from "@/content/areas";
import { company, journey } from "@/content/company";
import { faqLd, homeFaq } from "@/lib/faq";
import { suggestions } from "@/lib/filters";
import { interestGroups } from "@/lib/interests";
import { propertyTypes, SELL } from "@/lib/lead-options";
import { founderPhoto, projectCards } from "@/lib/projects";
import { JsonLd, pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Banner, type Slide } from "@/components/Banner";
import { Benefits, Brokerage, BuyerUpdates, Developers, OffersBanner } from "@/components/HomeHighlights";
import { CallLink } from "@/components/CallLink";
import { CostPlanner } from "@/components/CostPlanner";
import { EnquireButton } from "@/components/EnquireButton";
import { Explore } from "@/components/Explore";
import { Faq } from "@/components/Faq";
import { FounderPhoto } from "@/components/FounderPhoto";
import { LeadForm } from "@/components/LeadForm";
import { Awards } from "@/components/Awards";
import { awards, showAwards } from "@/content/highlights";
import { HomeMotion } from "@/components/HomeMotion";
import { AreaConverter, Affordability } from "@/components/OtherTools";
import { SearchPanel } from "@/components/SearchPanel";
import { SelectedHomes } from "@/components/SelectedHomes";
import { Tabs } from "@/components/Tabs";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { BuildingIcon, ChatIcon, CheckIcon, HouseIcon, MapIcon, PhoneIcon, PlotIcon, ShopIcon } from "@/components/icons";

export const metadata = pageMeta({
  title: "Sarkar Realty: Trusted Property Advisor in Kolkata and Pune",
  description: "Compare homes in Kolkata and Pune with Sarkar Realty. Get personal advice on prices, home loans, site visits and registration for your new home.",
  path: "/",
  image: "home",
});

const START = "srijan-spacia";

const slideOrder = ["crown-at-aquaview", START, "srijan-orizon", "srijan-nirvana", "dtc-good-earth", "majestique-rhythm-county"];
const slides = [...projectCards]
  .sort((a, b) => slideOrder.indexOf(a.slug) - slideOrder.indexOf(b.slug))
  .flatMap(({ slug, name, homes, priceText, registered, photo }): Slide[] => (photo ? [{ slug, name, homes, priceText, registered, photo }] : []));

const picks = [
  { art: "premium/quick-access/buy-a-home", label: "Buy a home", href: "/projects" },
  { art: "premium/quick-access/new-projects", label: "New projects", href: "/#homes" },
  { art: "premium/quick-access/bungalows", label: "Bungalows", href: "/projects?type=bungalow" },
  { art: "premium/quick-access/sell-property", label: "Sell property", href: "/sell" },
  { art: "premium/quick-access/emi-and-loan", label: "EMI and loan", href: "/#cost" },
  { art: "premium/quick-access/compare-homes", label: "Compare homes", href: "/compare" },
  { art: "premium/quick-access/from-abroad", label: "From abroad", href: "/guides/buying-from-abroad" },
  { art: "premium/quick-access/buyer-guides", label: "Buyer guides", href: "/buyers-guide" },
];

const sellIcons = [BuildingIcon, HouseIcon, PlotIcon, ShopIcon];

const founderFacts = [
  { icon: MapIcon, title: "Knows Kolkata", text: "New Town, Rajarhat, Madhyamgram, EM Bypass" },
  { icon: BuildingIcon, title: "Knows Pune", text: "Kharadi, Hadapsar, Koregaon Park, Wagholi" },
  { icon: HouseIcon, title: "Helps you buy", text: "Family, luxury and investment homes, also from abroad" },
  { icon: CheckIcon, title: "RERA registered agent", text: "West Bengal and Maharashtra" },
];

const steps = [
  { title: "Tell us what you need", text: "Your area, budget and home size", art: "premium/services/callback" },
  { title: "Compare the right homes", text: "Price, size and location together", art: "premium/quick-access/compare-homes" },
  { title: "Visit with us", text: "In person or on a video call", art: "premium/services/book-a-visit" },
  { title: "Know the full cost", text: "Taxes, charges and EMI", art: "premium/tools/emi-full-cost" },
  { title: "Move ahead with support", text: "We help you compare and book", art: "premium/quick-access/sell-property" },
];

const places = [...new Set([...projectCards.map((p) => (p.city === "Pune" ? "Hadapsar, Pune" : p.locality.replace(/, Kolkata$/, ""))), ...areas.map((a) => a.name)])];
const costHomes = projectCards.map(({ slug, name, homePrices, priceNote, taxNote }) => ({ slug, name, homePrices, priceNote, taxNote }));

export default function Home() {
  return (
    <div className="home-layout">
      <HomeMotion />
      <Banner slides={slides} />
      <div className="wrap" data-search>
        <SearchPanel suggest={suggestions(projectCards, places)} />
        <ul className="picks">
          {picks.map((p) => (
            <li key={p.label}>
              <Link href={p.href}>
                <Art name={p.art} sizes="84px" />
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <section id="homes" className="section" aria-labelledby="homes-title">
        <div className="wrap">
          <SelectedHomes homes={projectCards} />
        </div>
      </section>

      <OffersBanner />
      <Brokerage />
      <section id="call-back" className="section home-offer-stack home-offer-stack-last" aria-label="Quick call back">
        <div className="wrap">
          <LeadForm look="strip" source="Quick call back" known={{ need: "Call back" }} fields={["name", "mobile"]} submit="Call me back">
            <h2>Want help choosing?</h2>
          </LeadForm>
        </div>
      </section>

      <section id="areas" className="section bg-mist py-8 md:py-10" aria-labelledby="areas-title">
        <div className="wrap">
          <Explore />
        </div>
      </section>

      <Developers />
      <section id="sell" className="section home-white" aria-labelledby="sell-title">
        <div className="wrap">
          <div className="sell-row">
            <Art name="premium/services/seller-assistance" sizes="132px" className="h-auto w-full" />
            <div>
              <h2 id="sell-title">Want to sell your property?</h2>
              <p>Share the details and our team will call you to discuss the next steps.</p>
            </div>
            <ul className="sell-types">
              {propertyTypes.map((type, i) => {
                const Icon = sellIcons[i];
                return (
                  <li key={type}>
                    <EnquireButton source="Home sell section" need={SELL} propertyType={type} className="tile">
                      <Icon className="icon-l" />
                      {type}
                    </EnquireButton>
                  </li>
                );
              })}
            </ul>
            <EnquireButton source="Home sell section" need={SELL}>
              Sell my property
            </EnquireButton>
          </div>
        </div>
      </section>

      <Benefits />
      <section id="about" className="section bg-mist py-8 md:py-10" aria-labelledby="founder-title">
        <div className="wrap meet">
          {founderPhoto && <FounderPhoto photo={founderPhoto} sizes="260px" />}
          <div>
            <h2 id="founder-title" className="h2">
              Meet Monotosh Sarkar
            </h2>
            <p className="mt-1 text-soft">
              {company.founderRole}, {company.name}
            </p>
            <p className="mt-3">
              Monotosh has worked in real estate since 2012, across Kolkata and Pune. He listens first, matches homes to your budget and gives you clear information.
            </p>
            <ul className="meet-facts">
              {founderFacts.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Icon />
                  <span>
                    <b>{title}</b>
                    <small>{text}</small>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <CallLink place="founder" className="btn num">
                Call {company.phoneDisplay}
              </CallLink>
              <WhatsAppLink place="founder">WhatsApp</WhatsAppLink>
              <Link href="/about" className="more">
                Read his full story
              </Link>
            </div>
          </div>
          <div className="journey">
            <h3 className="h3">His journey</h3>
            <ol className="num">
              {journey.map((j, i) => (
                <li key={j.name} style={{ "--motion-order": i } as CSSProperties}>
                  <span>{j.when}</span>
                  <div>
                    <b>{j.name}</b>
                    <small>{j.note}</small>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {showAwards && (
        <section className="home-awards section" aria-labelledby="home-awards-title">
          <div className="wrap">
            <h2 id="home-awards-title" className="h2 mb-5">Awards</h2>
            <Awards items={awards} carousel />
          </div>
        </section>
      )}
      <section id="steps" className="section" aria-labelledby="steps-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="steps-title" className="h2">
                From first call to front door
              </h2>
              <p>Five clear steps, with one person to call.</p>
            </div>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title} style={{ "--motion-order": i } as CSSProperties}>
                {/* The number stands on the circle. On phones it is part of the title instead. */}
                <span className="step-art">
                  <Art name={s.art} sizes="88px" />
                  <span aria-hidden className="num">
                    {i + 1}
                  </span>
                </span>
                <div>
                  <b>
                    <span className="step-number num">{i + 1}. </span>
                    {s.title}
                  </b>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="tools" className="section" aria-labelledby="tools-title">
        <div className="wrap">
          <Tabs
            title="Home buying tools"
            titleId="tools-title"
            line="Know the full cost before you decide."
            label="Choose a tool"
            tabs={[
              { id: "cost", label: "EMI and full cost", content: <CostPlanner homes={costHomes} start={START} /> },
              { id: "afford", label: "What can I afford?", content: <Affordability /> },
              { id: "converter", label: "Area converter", content: <AreaConverter /> },
            ]}
          />
          <noscript>
            <p>These tools need JavaScript. Call {company.phoneDisplay} and we can go through the cost sheet with you.</p>
          </noscript>
        </div>
      </section>

      <BuyerUpdates />
      <section id="checks" className="section" aria-labelledby="questions-title">
        <div className="wrap">
          <h2 id="questions-title" className="h2-s mb-4">Common questions</h2>
          <Faq items={homeFaq} />
        </div>
        <JsonLd data={faqLd(homeFaq)} />
      </section>

      <section id="visit" className="section bg-mist" aria-labelledby="visit-title">
        <div className="wrap visit">
          <div>
            <h2 id="visit-title" className="h2">
              Book a visit
            </h2>
            <p className="mt-2 text-soft">See the home in person or on a video call.</p>
            <ul className="reach">
              <li>
                <PhoneIcon />
                <CallLink place="home_visit" className="tap num hover:underline" />
              </li>
              <li>
                <ChatIcon />
                <WhatsAppLink place="home_visit" className="tap hover:underline">
                  WhatsApp us
                </WhatsAppLink>
              </li>
              <li>
                <MapIcon />
                <span>{company.address}</span>
              </li>
            </ul>
          </div>
          <div id="video-call" className="box">
            <LeadForm source="Home form" fields={["interest", "budget", "visitDate", "visitTime", "name", "mobile"]} groups={interestGroups} submit="Send my request" />
          </div>
        </div>
      </section>
    </div>
  );
}
