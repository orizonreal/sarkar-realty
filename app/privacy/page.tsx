import { company } from "@/content/company";
import { pageMeta } from "@/lib/seo";
import { CallLink } from "@/components/CallLink";
import { LegalPage } from "@/components/LegalPage";

export const metadata = pageMeta({
  title: "Privacy policy | Sarkar Realty",
  description: "What Sarkar Realty collects when you use this website or send an enquiry, why we need it, and where it goes.",
  path: "/privacy",
  image: "privacy",
});

// The analytics section follows the same settings that switch the tools on, so the page always matches the site.
const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID);
const pixel = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID);

export default function Privacy() {
  const tools = [ga && "Google Analytics", pixel && "Meta Pixel"].filter(Boolean).join(" and ");
  return (
    <LegalPage title="Privacy policy" path="/privacy" updated="24 December 2026">
      <p>
        This website is run by {company.name}, registered as {company.registeredName}. This page says what we collect here,
        why, and where it goes.
      </p>
      <h2>What you send us</h2>
      <p>When you send a form, we receive:</p>
      <ul>
        <li>your name and mobile number</li>
        <li>the project or area you chose and your budget</li>
        <li>whether you asked for a brochure</li>
        <li>your preferred visit date and time, if you add them</li>
        <li>the page and form you used, and the time you sent it</li>
        <li>campaign tags from the link that brought you here, if it had any (for example, which advert it was)</li>
      </ul>
      <p>We only receive this if you tick the consent box and press the button.</p>
      <h2>Why we use it</h2>
      <p>
        To call or message you about your enquiry, suggest suitable projects and arrange visits. Campaign tags tell us which adverts are
        useful.
      </p>
      <h2>Who else sees it</h2>
      <p>
        Your enquiry passes through the company that hosts this website and is saved in a Google Sheet that we use to manage enquiries. Google
        also emails us an alert with the same details. If you ask us to arrange a site visit or a booking, we may share your name and number with that project&apos;s developer so
        they can arrange it.
      </p>
      <h2>What stays in your browser</h2>
      <ul>
        <li>Ticks in the buyer&apos;s guide are saved on your own device. We cannot see them unless you send them to us.</li>
        <li>Campaign tags are kept until you close the tab.</li>
      </ul>
      <h2>Analytics and cookies</h2>
      {tools ? (
        <p>
          We use {tools} to count visits and see which buttons are used, such as call, WhatsApp, form sent and brochure. These tools set
          cookies and receive technical details such as your IP address and device type. We do not send them your name, number or anything you
          type in a form. You can block cookies in your browser and the site will still work.
        </p>
      ) : (
        <p>This website does not use analytics or advertising cookies.</p>
      )}
      <h2>Security checks</h2>
      <p>
        To stop spam, the server briefly keeps the internet address of anyone who sends a form in memory and counts recent attempts. The hosting
        company may also keep standard technical logs.
      </p>
      <h2>Other websites</h2>
      <p>WhatsApp, Google Maps, RERA and project websites open only when you tap their links. They follow their own privacy policies.</p>
      <h2>Questions about your details</h2>
      <p>
        For any question about the details you sent, or to stop our calls and messages, contact {company.founder} on{" "}
        <CallLink place="privacy" className="link num" />
        {company.email && (
          <>
            {" "}
            or at{" "}
            <a className="link" href={`mailto:${company.email}`}>
              {company.email}
            </a>
          </>
        )}
        .
      </p>
    </LegalPage>
  );
}
