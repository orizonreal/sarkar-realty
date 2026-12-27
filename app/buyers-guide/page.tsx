import Link from "next/link";
import { guideItemCount } from "@/content/guide";
import { guides } from "@/content/guides";
import { pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Checklist } from "@/components/Checklist";
import { GuideTiles } from "@/components/GuideTiles";
import { guideIcons } from "@/components/guideIcons";

export const metadata = pageMeta({
  title: "Buyer's guide and checklist for Kolkata and Pune | Sarkar Realty",
  description: `Short answers on RERA, carpet area, stamp duty and GST, and a ${guideItemCount}-point checklist to tick before you book a flat.`,
  path: "/buyers-guide",
  image: "buyers-guide",
});

export default function BuyersGuide() {
  return (
    <>
      <div className="bg-paper">
        <div className="wrap pb-14">
          <Breadcrumbs trail={[{ name: "Buyer's guide", path: "/buyers-guide" }]} />
          <div className="page-head">
            <div>
              <h1 className="h1">Buyer&apos;s guide</h1>
              <p>Short answers to the words you will meet, and a checklist to use before you book.</p>
            </div>
            <a href="#checklist" className="btn btn-line">
              Go to the checklist
            </a>
          </div>
          <h2 id="basics" className="h2-s mb-4">
            Property basics
          </h2>
          <div className="answers">
            {guides
              .filter((g) => g.kind === "basics")
              .map((g, i) => {
                const Icon = guideIcons[g.icon];
                return (
                  <details key={g.slug} className="tile" open={i === 0}>
                    <summary>
                      <Icon />
                      <span>
                        <b>{g.name}</b>
                        <small>{g.line}</small>
                      </span>
                    </summary>
                    <div>
                      {g.summary.map((s) => (
                        <p key={s}>{s}</p>
                      ))}
                      <Link href={`/guides/${g.slug}`} className="more mt-1">
                        Read more<span className="sr-only"> about {g.name}</span>
                      </Link>
                    </div>
                  </details>
                );
              })}
          </div>
          <p className="mt-4 text-soft">Rates and rules can change. Confirm them on the official website before you pay.</p>
          <h2 id="for-you" className="h2-s mt-10 mb-4">
            Help for you
          </h2>
          <GuideTiles guides={guides.filter((g) => g.kind === "help")} />
        </div>
      </div>
      <section id="checklist" className="section" aria-labelledby="checklist-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2 id="checklist-title" className="h2">
                Before you book, tick these off
              </h2>
              <p className="max-w-2xl">This checklist has seven parts. Work through it with your family and keep it open on your phone during site visits.</p>
            </div>
            <Art name="tool-buyers-guide" sizes="150px" className="h-[110px] w-auto max-md:hidden" />
          </div>
          <Checklist />
        </div>
      </section>
    </>
  );
}
