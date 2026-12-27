import Link from "next/link";
import { services } from "@/content/services";
import { pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CheckIcon } from "@/components/icons";

export const metadata = pageMeta({
  title: "Property advisory services in Kolkata and Pune | Sarkar Realty",
  description:
    "Residential advisory, luxury homes, new launches, NRI help, investment consultation, site visits and buying assistance in Kolkata and Pune.",
  path: "/services",
  image: "services",
});

export default function Services() {
  return (
    <div className="bg-paper">
      <div className="wrap pb-14">
        <Breadcrumbs trail={[{ name: "Services", path: "/services" }]} />
        <div className="page-head">
          <div>
            <h1 className="h1">Help at every step of buying a home</h1>
            <p>Use one of these or all of them. We start with what you need, before we suggest a property.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <CallLink place="services" className="btn num" />
            <WhatsAppLink place="services">WhatsApp Monotosh</WhatsAppLink>
          </div>
        </div>
        {services.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="service-row">
            <Art name={s.art} sizes="200px" eager={i < 3} />
            <div>
              <h2 id={`${s.id}-title`} className="h3">
                {s.name}
              </h2>
              <p>{s.text}</p>
              <Link href={s.link.href} className="more">
                {s.link.label}
              </Link>
            </div>
            <ul className="ticks">
              {s.points.map((p) => (
                <li key={p}>
                  <CheckIcon /> {p}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
