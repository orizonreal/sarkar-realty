import Image from "next/image";
import logoPanels from "@/public/partners/logos.json";
import Link from "next/link";
import { guides } from "@/content/guides";
import { Art } from "./Art";
import { GuideTiles } from "./GuideTiles";
import { show } from "@/content/visibility";
import { banks, offers, reviews } from "@/content/highlights";
import { EnquireButton } from "./EnquireButton";
import { ClientSpeak } from "./ClientSpeak";
import { PropertyNews } from "./PropertyNews";
import { Offers } from "./Offers";
import { CheckIcon } from "./icons";

export function OffersBanner() {
  return (
    <section className="wrap section home-offer-stack" aria-labelledby="offers-banner-title">
      <div className="offers-banner">
        <div className="offers-banner-copy">
          <h2 className="h2" id="offers-banner-title">Latest offers on new homes</h2>
          <p className="mt-2 text-lg">Ask our team for the current offers from the builders.</p>
          <EnquireButton className="btn mt-5" source="Offers banner">Know more</EnquireButton>
        </div>
        <div className="offers-banner-art">
          <div className="offers-banner-image">
            <Image src="/deals-banner.png" alt="" fill sizes="(max-width: 760px) 185vw, (max-width: 1248px) 100vw, 1200px" className="object-cover object-right" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Brokerage() {
  if (!show.zeroBrokerage) return null;
  return (
    <section className="wrap section home-offer-stack" aria-labelledby="zero-title">
      <div id="zero-brokerage" className="promotion zero">
        <strong aria-hidden="true" data-brokerage-count>0%</strong>
        <div>
          <h2 className="h2" id="zero-title">Zero brokerage. You pay us nothing.</h2>
          <p className="mt-1 text-lg">On the new projects we show.</p>
          <ul className="mt-4">
            {["No hidden charges from us", "Full cost shown before you book", "Help from site visit to registration"].map(point => (
              <li className="flex items-center gap-2" key={point}><CheckIcon />{point}</li>
            ))}
          </ul>
        </div>
        <EnquireButton source="Zero brokerage">Talk to our team</EnquireButton>
      </div>
    </section>
  );
}

const crown = "/projects/crown-at-aquaview";
const panels: Record<string, string> = logoPanels;
const partners = [
  ["Srijan Realty", "srijan.webp", "/projects?q=Srijan"],
  ["DTC Group", "dtc.png", "/projects/dtc-good-earth"],
  ["Majestique Landmarks", "majestique-dark.png", "/projects/majestique-rhythm-county"],
  ["Sugam Homes", "sugam.webp", crown],
  ["Diamond Group", "diamond-colour.png", crown],
  ["Purti Homes", "purti-homes-dark.png", crown],
];

export function Developers() {
  return (
    <>
      <section className="wrap section home-white" aria-labelledby="partners-title">
        <h2 className="h2" id="partners-title">Our partner developers</h2>
        <p className="mt-1 mb-6 text-soft">The developers behind the homes we show.</p>
        <div className="partner-rail">
          {[false, true].map(copy => (
          <ul key={String(copy)} className="partner-group" aria-hidden={copy || undefined}>
          {partners.map(([name, logo, href]) => (
            <li key={name} className="tile flex flex-col items-center gap-3 px-2 py-5 text-center">
              <div className={`grid h-[68px] w-full place-items-center rounded-md ${panels[logo] === "dark" ? "bg-banyan-deep px-2" : ""}`}>
                {panels[logo] ? (
                  <Image src={`/partners/${logo}`} alt="" width={130} height={52} unoptimized className="h-[52px] w-[130px] max-w-full object-contain" />
                ) : <b className="font-display text-xl text-banyan">{name}</b>}
              </div>
              {panels[logo] && <b>{name}</b>}
              <Link className="more mt-auto" href={href} tabIndex={copy ? -1 : undefined}>{name === "Srijan Realty" ? "View 3 projects" : "View project"}<span className="sr-only"> for {name}</span></Link>
            </li>
          ))}
          </ul>
          ))}
        </div>
      </section>
      {show.offers && offers.length > 0 && <Offers items={offers} />}
    </>
  );
}

const benefits = [
  ["premium/quick-access/emi-and-loan", "Home loan help", "We explain the EMI, the papers and each step with the bank."],
  ["premium/services/callback", "Easy to reach", "Call or WhatsApp us. Our team helps with every question."],
  ["premium/guides/rera-registration", "RERA registered", "Registered agent in West Bengal and Maharashtra."],
  ["premium/services/premium-homes", "Homes for each budget", "From ₹48 lakh to ₹2.75 crore in Kolkata and Pune."],
] as const;

export function Benefits() {
  return (
    <section className="wrap section home-white" aria-labelledby="why-title">
      <div className="benefits-panel">
      <h2 className="h2" id="why-title">Why buy from us</h2>
      <p className="mt-1 mb-6">Clear advice from the first call to your new home.</p>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {benefits.map(([art, title, text]) => (
          <li key={title} className="benefit-card px-3.5 py-5 md:p-6">
            <div className="benefit-art"><Art name={art} sizes="76px" /></div>
            <h3 className="text-[1.125rem] md:text-[1.4375rem]">{title}</h3>
            <p className="mt-2 text-[.9375rem] md:text-base">{text}</p>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}

const homeGuides = ["first-time-buyers", "rera-registration", "stamp-duty-and-registration"]
  .flatMap(slug => guides.filter(guide => guide.slug === slug));

export function BuyerUpdates() {
  return (
    <>
      {show.banks && banks.length > 0 && (
        <section className="wrap section pt-0">
          <div className="sec-head flex-wrap">
            <div>
              <h2 className="h2">Bank and financial partners</h2>
              <p>Get help with your loan application and paperwork.</p>
            </div>
            <EnquireButton className="more" need="Home loan help">Home loan help</EnquireButton>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
            {banks.map(bank => (
              <li className="tile grid place-items-center bg-white p-3" key={bank.name}>
                <Image src={bank.logo} width={130} height={52} alt={bank.name} className="h-[52px] w-full max-w-[130px] object-contain" />
              </li>
            ))}
          </ul>
        </section>
      )}
      {show.reviews && reviews.length > 0 && <ClientSpeak items={reviews} />}
      <section id="guides" className="home-news section" aria-labelledby="guides-title">
        <div className="wrap">
          <div className="sec-head flex-wrap">
            <div>
              <h2 className="h2" id="guides-title">Latest news and updates</h2>
              <p>Property news and simple guides for buyers.</p>
            </div>
            <Link href="/articles" className="more">All articles</Link>
          </div>
          <PropertyNews featured />
          <h3 className="mb-3 text-2xl">Buyer guides</h3>
          <GuideTiles guides={homeGuides} />
        </div>
      </section>
    </>
  );
}
