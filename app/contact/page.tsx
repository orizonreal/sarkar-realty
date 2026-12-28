import { interestGroups } from "@/lib/interests";
import { pageMeta } from "@/lib/seo";
import { AgentRera } from "@/components/AgentRera";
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
    <div className="bg-paper">
      <div className="wrap pb-14">
        <Breadcrumbs trail={[{ name: "Contact", path: "/contact" }]} />
        <div className="form-page">
          <div>
            <h1 className="h1">Talk to our team</h1>
            <p className="mt-2.5 mb-5 text-soft">Call, send a WhatsApp message, or fill in the form.</p>
            <ContactDetails place="contact" full short />
          </div>
          <section id="visit" aria-labelledby="visit-title" className="box">
            <h2 id="visit-title" className="h3">
              Book a visit
            </h2>
            <p className="mt-1 mb-5 text-soft">See a home in person or on a video call, or ask us to call you back.</p>
            <div id="video-call">
              <LeadForm source="Contact form" fields={["interest", "budget", "visitDate", "visitTime", "name", "mobile", "message"]} groups={interestGroups} submit="Send my request" />
            </div>
          </section>
        </div>
        <section aria-labelledby="agent-title" className="panel mt-7 mb-0">
          <h2 id="agent-title">Our agent registration</h2>
          <AgentRera className="grid gap-x-10 md:grid-cols-2" />
        </section>
      </div>
    </div>
  );
}
