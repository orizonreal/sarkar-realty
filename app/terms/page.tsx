import Link from "next/link";
import { company, disclaimers, reraSites } from "@/content/company";
import { pageMeta } from "@/lib/seo";
import { AgentRera } from "@/components/AgentRera";
import { CallLink } from "@/components/CallLink";
import { LegalPage } from "@/components/LegalPage";
import { Office } from "@/components/Office";

export const metadata = pageMeta({
  title: "Terms of use | Sarkar Realty",
  description: "How to use the project information on this website, our role as a channel partner, and what to confirm before you book a home.",
  path: "/terms",
  image: "terms",
});

export default function Terms() {
  return (
    <LegalPage title="Terms of use" path="/terms" updated="28 December 2026">
      <h2>Who we are</h2>
      <p>
        {company.name} is an independent real estate advisory. {disclaimers.channelPartner}
      </p>
      <p>
        <span className="num">GSTIN {company.gstin}</span>
        <br />
        Registered name: {company.registeredName}
      </p>
      <Office className="mt-3" />
      <h2>Our registration as an agent</h2>
      <p>These are our own numbers. Each project has a separate RERA number, shown on its page.</p>
      <AgentRera className="mt-4" />
      <h2>Project information</h2>
      <p>
        Prices, sizes, amenities and dates come from developers and public records and can change without notice. Prices on different projects
        include different things, which is why each one carries a note. Nothing here is an offer, a contract or a promise that a home is
        available.
      </p>
      <p>
        Before booking, ask the developer for a written cost sheet and check the project on{" "}
        <a className="link" href={reraSites.WB.url} target="_blank" rel="noopener noreferrer">
          {reraSites.WB.name}
        </a>{" "}
        or{" "}
        <a className="link" href={reraSites.MH.url} target="_blank" rel="noopener noreferrer">
          {reraSites.MH.name}
        </a>
        .
      </p>
      <h2>Pictures</h2>
      <p>
        Pictures marked &ldquo;Artist&apos;s impression&rdquo; are not photographs. The finished building may look different. The 3D
        illustrations on this site are decoration and do not show any real project.
      </p>
      <h2>Cost planner, assistant and guide</h2>
      <p>
        The cost planner gives an estimate only. Sara, the assistant on this website, is automated and answers from the project details
        here. She and the buyer&apos;s guide give general information, not legal, tax or financial advice. {disclaimers.returns}
      </p>
      <h2>Names and trademarks</h2>
      <p>Project and developer names belong to their owners. We use them to describe the projects.</p>
      <h2>Privacy and contact</h2>
      <p>
        Our{" "}
        <Link className="link" href="/privacy">
          privacy policy
        </Link>{" "}
        explains what we collect. For any question, call <CallLink place="terms" className="link num" />.
      </p>
    </LegalPage>
  );
}
