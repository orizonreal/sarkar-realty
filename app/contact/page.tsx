import { interestGroups } from "@/lib/interests";
import { pageMeta } from "@/lib/seo";
import { AgentRera } from "@/components/AgentRera";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactDetails } from "@/components/ContactDetails";
import { LeadForm } from "@/components/LeadForm";

export const metadata = pageMeta({
  title: "Contact Sarkar Realty | Call, WhatsApp or book a visit",
  description: "Call or WhatsApp +91 84449 11007, or send the form to ask for a site visit or a video call about a home in Kolkata or Pune.",
  path: "/contact",
  image: "contact",
});

export default function Contact() {
  return (
    <div className="wrap pt-3 pb-20">
      <Breadcrumbs trail={[{ name: "Contact", path: "/contact" }]} />
      <div className="mt-6 grid gap-x-16 gap-y-12 lg:mt-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="h1">Talk to Monotosh</h1>
          <p className="lead mt-4 mb-8 max-w-lg">Call, send a WhatsApp message, or fill in the form.</p>
          <ContactDetails place="contact" full />
          <Art name="tool-contact" eager sizes="(min-width: 1024px) 420px, 240px" className="mt-12 h-auto w-[240px] max-lg:hidden lg:w-[400px]" />
        </div>
        <section id="visit" aria-labelledby="visit-title" className="lg:col-span-7">
          <div id="video-call" className="border border-line p-5 sm:p-9 lg:p-11">
            <h2 id="visit-title" className="h2 mb-3">
              Book a visit
            </h2>
            <p className="mb-7 text-soft">See a home in person or on a video call, or ask us to call you back.</p>
            <LeadForm form="contact" groups={interestGroups} />
          </div>
          <h2 className="h3 mt-12 mb-4">Our agent registration</h2>
          <AgentRera />
        </section>
      </div>
    </div>
  );
}
