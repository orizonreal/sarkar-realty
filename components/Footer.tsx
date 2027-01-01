import Link from "next/link";
import { agentStates, company } from "@/content/company";
import { officeMapUrl } from "@/lib/format";
import { footerLinks } from "@/lib/nav";
import { projects } from "@/lib/projects";
import { CallLink } from "@/components/CallLink";
import { Rera } from "@/components/Rera";

export function Footer() {
  return (
    <footer className="site-foot on-green">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/horizontal-white.webp" alt="Sarkar Realty" width={952} height={174} className="foot-logo" loading="lazy" />
            <p className="foot-motto">{company.motto}</p>
            <p className="max-w-sm">An independent real estate advisory and channel partner in Kolkata and Pune. We are not a developer.</p>
          </div>
          <nav aria-label="Projects">
            <h2>Projects</h2>
            <ul>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Site pages">
            <h2>Sarkar Realty</h2>
            <ul>
              {footerLinks.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
              {company.social.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener noreferrer" target="_blank">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2>Office</h2>
            <address className="not-italic" data-office>
              <a href={officeMapUrl} target="_blank" rel="noopener noreferrer" className="foot-link num">
                {company.address}
              </a>
            </address>
            <CallLink place="footer" className="foot-link num mt-1" />
            {company.email && (
              <a href={`mailto:${company.email}`} className="foot-link">
                {company.email}
              </a>
            )}
          </div>
        </div>
        <p className="foot-legal num">
          {agentStates.map((s) => (
            <span key={s} data-agent={s}>
              Agent RERA, {company.agentRera[s].state}: <Rera value={company.agentRera[s].number} />.{" "}
            </span>
          ))}
          GSTIN {company.gstin}. Please confirm all details with the developer and on the RERA website before booking.
        </p>
      </div>
    </footer>
  );
}
