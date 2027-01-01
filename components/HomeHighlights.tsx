import Image from "next/image";
import logoPanels from "@/public/partners/logos.json";
import Link from "next/link";
import { projectCards } from "@/lib/cards";
import { show } from "@/content/visibility";
import { banks, offers, reviews } from "@/content/highlights";
import { EnquireButton } from "./EnquireButton";
import { Picture } from "./Picture";
import { ClientSpeak } from "./ClientSpeak";
import { PropertyNews } from "./PropertyNews";
import { Offers } from "./Offers";
import { CheckIcon, BuildingIcon, PhoneIcon, CalculatorIcon } from "./icons";

export function Brokerage() {
  if (!show.zeroBrokerage) return null;
  return (
    <section className="wrap section pt-0" aria-labelledby="zero-title">
      <div id="zero-brokerage" className="promotion zero">
        <strong aria-hidden="true">0%</strong>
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
      <section className="wrap section pb-0" aria-labelledby="partners-title">
        <h2 className="h2" id="partners-title">Our partner developers</h2>
        <p className="mt-1 mb-6 text-soft">The developers behind the homes we show.</p>
        <ul className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {partners.map(([name, logo, href]) => (
            <li key={name} className="tile flex flex-col items-center gap-3 px-2 py-5 text-center">
              <div className={`grid h-[68px] w-full place-items-center rounded-md ${panels[logo] === "dark" ? "bg-banyan-deep px-2" : ""}`}>
                {panels[logo] ? (
                  <Image src={`/partners/${logo}`} alt="" width={130} height={52} unoptimized className="h-[52px] w-[130px] max-w-full object-contain" />
                ) : <b className="font-display text-xl text-banyan">{name}</b>}
              </div>
              {panels[logo] && <b>{name}</b>}
              <Link className="more mt-auto" href={href}>{name === "Srijan Realty" ? "View 3 projects" : "View project"}<span className="sr-only"> for {name}</span></Link>
            </li>
          ))}
        </ul>
      </section>
      {show.offers && offers.length > 0 && <Offers items={offers} />}
    </>
  );
}

const benefits = [
  [CalculatorIcon, "Home loan help", "We explain the EMI, the papers and each step with the bank."],
  [PhoneIcon, "Easy to reach", "Call or WhatsApp us. Our team helps with every question."],
  [CheckIcon, "RERA registered", "Registered agent in West Bengal and Maharashtra."],
  [BuildingIcon, "Homes for each budget", "From ₹48 lakh to ₹2.75 crore in Kolkata and Pune."],
] as const;

export function Benefits() {
  return (
    <section className="wrap section pt-0" aria-labelledby="why-title">
      <h2 className="h2" id="why-title">Why buy from us</h2>
      <p className="mt-1 mb-6 text-soft">Clear advice from the first call to your new home.</p>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {benefits.map(([Icon, title, text]) => (
          <li key={title} className="rounded-xl bg-banyan px-3.5 py-5 text-white even:bg-banyan-deep md:p-7">
            <Icon className="mb-5 size-8 md:mb-7" />
            <h3 className="text-[1.125rem] md:text-[1.4375rem]">{title}</h3>
            <p className="mt-2 text-[.9375rem] text-mist md:text-base">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const articles = [
  { tag: "Buyer guide", title: "Buying your first home: what to check first", href: "/guides/first-time-buyers", project: "dtc-good-earth" },
  { tag: "RERA", title: "How to check a project on the West Bengal RERA website", href: "/guides/rera-registration", project: "srijan-spacia" },
  { tag: "Costs", title: "Stamp duty and registration: what you pay and when", href: "/guides/stamp-duty-and-registration", project: "majestique-rhythm-county" },
];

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
      <section id="guides" className="wrap section pt-0" aria-labelledby="guides-title">
        <div className="sec-head flex-wrap">
          <div>
            <h2 className="h2" id="guides-title">Latest news and updates</h2>
            <p>Property news and simple guides for buyers.</p>
          </div>
          <Link href="/articles" className="more">All articles</Link>
        </div>
        <PropertyNews />
        <h3 className="mb-3 text-2xl">Buyer guides</h3>
        <ul className="updates-row">
          {articles.map(article => {
            const photo = projectCards.find(p => p.slug === article.project)?.photo;
            return (
              <li key={article.href}>
                <Link className="tile block h-full overflow-hidden" href={article.href}>
                  {photo && <Picture photo={photo} alt="" sizes="(max-width: 760px) 290px, 388px" className="h-[178px] w-full object-cover" />}
                  <div className="p-5">
                    <b className="text-sm text-banyan">{article.tag}</b>
                    <h3 className="mt-2 text-[1.3125rem] leading-tight">{article.title}</h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
