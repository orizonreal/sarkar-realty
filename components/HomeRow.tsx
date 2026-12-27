import Link from "next/link";
import type { ReactNode } from "react";
import type { ProjectCard } from "@/lib/cards";
import { EnquireButton } from "@/components/EnquireButton";
import { CardPicture, Sizes } from "@/components/HomeCard";
import { BrochureIcon, MapIcon } from "@/components/icons";

/** One project in a list: the picture with the words beside it. `more` stands after its three buttons. */
export function HomeRow({ home: p, eager, more, level: H = "h2" }: { home: ProjectCard; eager?: boolean; more?: ReactNode; level?: "h2" | "h3" }) {
  return (
    <article className="row" data-home={p.slug}>
      <CardPicture home={p} eager={eager} sizes="(min-width: 761px) 480px, 100vw" />
      <div className="row-body">
        <H className="h3">
          <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </H>
        <p className="by">By {p.developer}</p>
        <p className="place">
          <MapIcon /> {p.locality}
        </p>
        <Sizes prices={p.prices} />
        <p className="note num">
          {p.carpet} carpet. {p.priceNote}.
        </p>
        <div className="row-actions">
          <Link href={`/projects/${p.slug}`} className="btn btn-s z-1">
            View home<span className="sr-only">: {p.name}</span>
          </Link>
          <EnquireButton project={p.name} className="btn btn-line btn-s z-1">
            Enquire<span className="sr-only"> about {p.name}</span>
          </EnquireButton>
          <EnquireButton project={p.name} brochure className="btn btn-line btn-s z-1">
            <BrochureIcon width={18} height={18} /> Brochure<span className="sr-only"> of {p.name}</span>
          </EnquireButton>
          {more}
        </div>
      </div>
    </article>
  );
}
