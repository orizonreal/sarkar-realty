import Link from "next/link";
import type { ProjectCard } from "@/lib/cards";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { SaveButton } from "@/components/SaveButton";
import { ArrowIcon } from "@/components/icons";

/** Picture, area, homes, price, price note, save and "View home". The whole card is one link; the heart sits above it. */
export function HomeCard({
  home: p,
  sizes,
  shape = "aspect-[4/3]",
  large = false,
  beside,
  eager,
  level: H = "h3",
}: {
  home: ProjectCard;
  sizes: string;
  /** Classes that give the picture its shape. */
  shape?: string;
  large?: boolean;
  /** Put the words beside the picture on large screens. */
  beside?: "left" | "right";
  eager?: boolean;
  level?: "h2" | "h3";
}) {
  return (
    <article className={`group relative ${beside ? "lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-12" : ""}`} data-home={p.slug}>
      <div className={`relative ${beside ? `lg:row-start-1 ${beside === "right" ? "lg:col-span-8 lg:col-start-1" : "lg:col-span-8 lg:col-start-5"}` : ""}`}>
        <ProjectPhoto name={p.name} photo={p.photo} sizes={sizes} className={shape} eager={eager} />
        <SaveButton slug={p.slug} name={p.name} />
      </div>
      <div className={`pt-5 ${beside ? `lg:row-start-1 lg:pt-0 ${beside === "right" ? "lg:col-span-4 lg:col-start-9" : "lg:col-span-4 lg:col-start-1"}` : ""}`}>
        <H className={large ? "text-[clamp(1.875rem,1.4rem+1.7vw,3rem)] leading-[1.1]" : "h3"}>
          <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </H>
        <p className={`mt-2 leading-snug ${large ? "lg:mt-4 lg:text-xl" : ""}`}>{p.locality}</p>
        <p className={`leading-snug text-soft ${large ? "lg:text-xl" : ""}`}>{p.homes}</p>
        <p className={`price mt-3 border-t border-line pt-3 ${large ? "text-[1.75rem] lg:mt-6 lg:pt-6 lg:text-[2.125rem]" : "text-2xl"}`}>{p.priceText}</p>
        <p className="mt-1 text-base leading-snug text-soft">{p.priceNote}</p>
        <span aria-hidden="true" className="mt-3 inline-flex items-center gap-2 font-medium text-banyan underline decoration-1 underline-offset-[5px] group-hover:decoration-2">
          View home <ArrowIcon width={18} height={18} />
        </span>
      </div>
    </article>
  );
}
