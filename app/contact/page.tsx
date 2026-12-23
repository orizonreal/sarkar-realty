import { interestGroups } from "@/lib/interests";
import { pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactDetails } from "@/components/ContactDetails";
import { LeadForm } from "@/components/LeadForm";

export const metadata = pageMeta({
  title: "Contact Sarkar Realty | Call, WhatsApp or book a site visit",
  description: "Call or WhatsApp +91 84449 11007, or send the form to book a site visit to a project in Kolkata or Pune.",
  path: "/contact",
  image: "contact",
});

export default function Contact() {
  return (
    <div className="wrap pt-3 pb-20">
      <Breadcrumbs trail={[{ name: "Contact", path: "/contact" }]} />
      <div className="mt-5 grid gap-x-14 gap-y-12 lg:mt-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="h1">Talk to Monotosh</h1>
          <p className="mt-4 mb-6 max-w-lg lg:text-xl">Call, send a WhatsApp message, or fill in the form.</p>
          <ContactDetails place="contact" gst />
          <Art name="tool-contact" eager sizes="(min-width: 1024px) 420px, 240px" className="mt-10 h-auto w-[240px] lg:w-[420px]" />
        </div>
        <section id="visit" aria-labelledby="visit-title" className="lg:col-span-5 lg:col-start-8">
          <h2 id="visit-title" className="h2 mb-6">
            Book a site visit
          </h2>
          <LeadForm form="contact" groups={interestGroups} />
        </section>
      </div>
    </div>
  );
}
