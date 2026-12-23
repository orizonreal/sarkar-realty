import Link from "next/link";
import { services } from "@/content/services";
import { pageMeta } from "@/lib/seo";
import { Art, hasArt } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { ArrowIcon } from "@/components/icons";

export const metadata = pageMeta({
  title: "Property advisory services in Kolkata and Pune | Sarkar Realty",
  description:
    "Residential advisory, luxury homes, new launches, NRI help, investment consultation, site visits and buying assistance in Kolkata and Pune.",
  path: "/services",
  image: "services",
});

// Side and size of the art change from one service to the next.
const layouts = [
  { art: "md:col-span-6 md:col-start-7", text: "md:col-span-5", width: "w-[300px] md:w-full max-w-[560px]" },
  { art: "md:col-span-4", text: "md:col-span-6 md:col-start-6", width: "w-[280px] md:w-full max-w-[380px]" },
  { art: "md:col-span-5 md:col-start-8", text: "md:col-span-6", width: "w-[290px] md:w-full max-w-[460px]" },
  { art: "md:col-span-6", text: "md:col-span-5 md:col-start-8", width: "w-[290px] md:w-full max-w-[500px]" },
];

export default function Services() {
  let shown = 0;
  return (
    <>
      <div className="wrap pt-3 pb-12 lg:pb-16">
        <Breadcrumbs trail={[{ name: "Services", path: "/services" }]} />
        <h1 className="h1 mt-5 max-w-4xl lg:mt-8">Help at every step of buying a home</h1>
        <p className="mt-5 max-w-2xl lg:text-xl">
          Use one of these or all of them. We start with what you need, before we suggest a property.
        </p>
      </div>
      {services.map((s, i) => {
        const withArt = hasArt(s.art);
        const l = layouts[withArt ? shown++ % layouts.length : 0];
        const artFirst = l.art.startsWith("md:col-span-4") || l.art === "md:col-span-6";
        const heading = (
          <h2 id={`${s.id}-title`} className="h2">
            {s.name}
          </h2>
        );
        const link = (
          <Link href={s.link.href} className="link link-row mt-4 gap-2">
            {s.link.label} <ArrowIcon width={18} height={18} />
          </Link>
        );
        const points = (
          <ul>
            {s.points.map((p) => (
              <li key={p} className="border-t border-line py-2.5">
                {p}
              </li>
            ))}
          </ul>
        );
        if (withArt && s.artTouchesSides) {
          // Both sleeves are cut in the file, so each cut meets an edge: the screen on the left, and on the right the
          // screen (phones) or the start of the Mist area (larger screens).
          return (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="relative bg-mist">
              <div className="flex items-center overflow-hidden bg-white pb-10 md:absolute md:inset-y-0 md:left-0 md:w-[min(46vw,680px)] md:py-0">
                <Art name={s.art} sizes="(min-width: 1480px) 710px, (min-width: 768px) 48vw, 104vw" className="-ml-[2.4%] h-auto w-[104.8%] max-w-none flex-none" />
              </div>
              <div className="wrap py-12 md:grid md:min-h-[calc(min(46vw,680px)+3rem)] md:grid-cols-12 md:items-center md:gap-8">
                <div className="md:col-span-6 md:col-start-7 xl:col-span-5 xl:col-start-8">
                  {heading}
                  <p className="mt-4 mb-6">{s.text}</p>
                  {points}
                  {link}
                </div>
              </div>
            </section>
          );
        }
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={`py-14 md:py-20 ${i % 2 === 0 ? "bg-mist" : ""}`}>
            {withArt ? (
              <div className="wrap grid gap-6 md:grid-cols-12 md:items-center md:gap-8">
                <div className={`${l.art} md:row-start-1`}>
                  <Art name={s.art} sizes="(min-width: 768px) 45vw, 300px" className={`h-auto ${l.width} ${artFirst ? "" : "md:ml-auto"}`} />
                </div>
                <div className={`${l.text} md:row-start-1`}>
                  {heading}
                  <p className="mt-4 mb-6">{s.text}</p>
                  {points}
                  {link}
                </div>
              </div>
            ) : (
              <div className="wrap grid gap-6 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-5">{heading}</div>
                <div className="md:col-span-7">
                  <p className="mb-7 text-xl leading-[1.5] lg:text-2xl lg:leading-[1.45]">{s.text}</p>
                  {points}
                  {link}
                </div>
              </div>
            )}
          </section>
        );
      })}
      <section className="section" aria-labelledby="talk">
        <div className="wrap">
          <h2 id="talk" className="h2 max-w-2xl">
            Not sure which one you need? Just call.
          </h2>
          <div className="mt-7 flex flex-wrap gap-3">
            <CallLink place="services" className="btn btn-solid num" />
            <WhatsAppLink place="services">WhatsApp Monotosh</WhatsAppLink>
          </div>
        </div>
      </section>
    </>
  );
}
