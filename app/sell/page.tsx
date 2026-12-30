import { company } from "@/content/company";
import { SELL } from "@/lib/lead-options";
import { faqLd } from "@/lib/faq";
import { JsonLd, pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallLink } from "@/components/CallLink";
import { Faq } from "@/components/Faq";
import { LeadForm } from "@/components/LeadForm";
import { PropertyFromAddress } from "@/components/PropertyFromAddress";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { BuildingIcon, CalculatorIcon, ChatIcon, DocumentIcon, PeopleIcon, PlotIcon, RupeeIcon } from "@/components/icons";

export const metadata = pageMeta({
  title: "Sell your property in Kolkata or Pune | Sarkar Realty",
  description: "Want to sell an apartment, house, plot, shop or office? Share the details and our team will call you to discuss the next steps.",
  path: "/sell",
  image: "sell",
});

const steps = [
  { icon: ChatIcon, title: "Share the details", text: "Send the form with the type of property and where it is." },
  { icon: RupeeIcon, title: "Discuss the price", text: "Our team calls you to talk about the property and the price you have in mind." },
  { icon: PeopleIcon, title: "Meet interested buyers", text: "When someone is interested, we help to arrange a visit." },
  { icon: DocumentIcon, title: "Complete the paperwork", text: "We help you with the steps that follow. Consider your own legal advice before you sign." },
];
const papers = [
  { icon: DocumentIcon, text: "Ownership document" },
  { icon: RupeeIcon, text: "Latest property tax receipt" },
  { icon: PlotIcon, text: "Approved plan" },
  { icon: BuildingIcon, text: "Society or builder papers" },
  { icon: CalculatorIcon, text: "Loan details, if there is a loan" },
];
/** Nothing here may promise a sale, a price, a buyer, a time or a fee. */
const questions = [
  { q: "What happens after I send the form?", a: "Our team will call you to ask about the property and discuss the next steps." },
  { q: "What will it cost me?", a: "Our team will explain this before you decide." },
  { q: "Can you tell me what my property is worth?", a: "Our team will discuss the price with you. We do not promise a price, a buyer or a date." },
  { q: "Can I sell a home that is rented or has a loan?", a: "Tell us in the form. Our team will explain this before you decide." },
];

export default function Sell() {
  return (
    <>
      <div className="bg-mist">
        <div className="wrap pb-14">
          <Breadcrumbs trail={[{ name: "Sell property", path: "/sell" }]} />
          <div className="form-page">
            <div>
              <h1 className="h1">Sell your property</h1>
              <p className="mt-2.5 max-w-md">Share the details and our team will call you to discuss the next steps.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <CallLink place="sell" className="btn btn-line num">
                  Call {company.phoneDisplay}
                </CallLink>
                <WhatsAppLink place="sell" message="Hello Sarkar Realty, I want to sell my property. Please tell me the next steps.">
                  WhatsApp
                </WhatsAppLink>
              </div>
              <Art name="premium/services/seller-assistance" eager sizes="300px" className="mt-8 h-auto w-[300px] max-w-full max-lg:hidden" />
            </div>
            <section aria-labelledby="form-title" className="box">
              <h2 id="form-title" className="h3 mb-4">
                Tell us about the property
              </h2>
              <LeadForm source="Sell page" fields={["name", "mobile", "propertyType", "locality", "propertySize", "expectedPrice", "propertyStatus", "message"]} known={{ need: SELL }} submit="Send the details" />
              <PropertyFromAddress />
            </section>
          </div>
        </div>
      </div>

      <section id="how" className="section" aria-labelledby="how-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="how-title" className="h2">
              How selling works
            </h2>
          </div>
          <ol className="four">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="tile">
                <Icon className="icon-l" />
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section pt-0">
        <div className="wrap two">
          <div id="documents">
            <h2 className="h2-s mb-4">Keep these ready</h2>
            <ul className="papers">
              {papers.map(({ icon: Icon, text }) => (
                <li key={text}>
                  <Icon /> {text}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-soft">The exact documents depend on the property. You do not need to send or upload any of them here.</p>
          </div>
          <div>
            <h2 className="h2-s mb-4">Common questions</h2>
            <Faq items={questions} />
          </div>
        </div>
        <JsonLd data={faqLd(questions)} />
      </section>
    </>
  );
}
