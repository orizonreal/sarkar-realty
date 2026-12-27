import Link from "next/link";
import { company, disclaimers } from "@/content/company";
import { projects } from "@/lib/projects";
import { nav } from "@/lib/nav";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";

const link = "inline-flex min-h-11 items-center hover:underline underline-offset-4";

export function Footer() {
  const agent = [
    company.agentRera.WB && `West Bengal agent RERA: ${company.agentRera.WB}`,
    company.agentRera.MH && `Maharashtra agent RERA: ${company.agentRera.MH}`,
  ].filter(Boolean);
  return (
    <footer className="on-green bg-banyan text-white">
      <div className="wrap pt-12 pb-8 md:pt-14 md:pb-10 lg:pt-20">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-x-5 gap-y-9 md:grid-cols-2 md:gap-x-10 md:gap-y-10 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-md:col-span-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-white.svg" alt="Sarkar Realty" width={228} height={56} className="h-14 w-auto" loading="lazy" />
            <p className="mt-6 max-w-sm">{company.tagline}</p>
            <p className="mt-4 max-w-sm">An independent real estate advisory and channel partner in Kolkata and Pune. We are not a developer.</p>
            <p className="mt-6 flex flex-wrap gap-x-7">
              <CallLink place="footer" className={`${link} num text-xl font-semibold`} />
              <WhatsAppLink place="footer" className={`${link} text-xl font-semibold`}>
                WhatsApp
              </WhatsAppLink>
            </p>
            {company.email && (
              <a href={`mailto:${company.email}`} className={link}>
                {company.email}
              </a>
            )}
            {company.address && <p className="mt-2 max-w-sm">{company.address}</p>}
          </div>
          <nav aria-label="Projects">
            <h2 className="text-2xl">Projects</h2>
            <ul className="mt-3">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className={link}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Site pages">
            <h2 className="text-2xl">Sarkar Realty</h2>
            <ul className="mt-3">
              {[...nav, { href: "/privacy", label: "Privacy" }, { href: "/terms", label: "Terms" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={link}>
                    {n.label}
                  </Link>
                </li>
              ))}
              {company.social.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener noreferrer" target="_blank" className={link}>
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-9 grid gap-x-10 gap-y-4 md:mt-12 border-t border-white/35 pt-6 text-base leading-normal lg:grid-cols-[1.5fr_2fr]">
          <p>
            <span className="num">GSTIN {company.gstin}</span>
            <br />
            Registered name: {company.registeredName}
            {agent.map((a) => (
              <span key={String(a)} className="block">
                {a}
              </span>
            ))}
          </p>
          <p>{disclaimers.channelPartner}</p>
        </div>
      </div>
    </footer>
  );
}
