import { guideItemCount } from "@/content/guide";
import { pageMeta } from "@/lib/seo";
import { Art } from "@/components/Art";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Checklist } from "@/components/Checklist";

export const metadata = pageMeta({
  title: "Home buyer's checklist for Kolkata and Pune | Sarkar Realty",
  description: `A ${guideItemCount}-point checklist to tick before you book a flat: full budget, location, developer, RERA and legal papers, and comparing projects.`,
  path: "/buyers-guide",
  image: "buyers-guide",
});

export default function BuyersGuide() {
  return (
    <div className="wrap pt-3 pb-20">
      <Breadcrumbs trail={[{ name: "Buyer's guide", path: "/buyers-guide" }]} />
      <div className="mt-5 mb-10 grid items-center gap-x-12 gap-y-4 md:grid-cols-12 lg:mt-8 lg:mb-14">
        <div className="md:col-span-7">
          <h1 className="h1">Before you book, tick these off</h1>
          <p className="mt-5 max-w-xl lg:text-xl">
            Buying a home is one of the biggest financial decisions you will make. This checklist has seven parts. Work through it
            with your family and keep it open on your phone during site visits.
          </p>
        </div>
        <Art name="tool-buyers-guide" eager sizes="(min-width: 768px) 420px, 230px" className="h-auto w-[230px] md:col-span-5 md:w-full md:max-w-[420px] md:justify-self-end" />
      </div>
      <Checklist />
    </div>
  );
}
