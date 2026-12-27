import Link from "next/link";
import type { ProjectCard } from "@/lib/cards";
import { EnquireButton } from "@/components/EnquireButton";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { SaveButton } from "@/components/SaveButton";
import { CheckIcon, MapIcon } from "@/components/icons";

export const Registered = () => (
  <span className="tag">
    <CheckIcon /> RERA registered
  </span>
);

/** "3 BHK ₹81.30 lakh | 4 BHK ₹1.19 crore" */
export const Sizes = ({ prices }: Pick<ProjectCard, "prices">) => (
  <dl className="sizes num">
    {prices.map((x) => (
      <div key={x.label}>
        <dt>{x.label}</dt>
        <dd>{x.text}</dd>
      </div>
    ))}
  </dl>
);

/** The picture of a project with its labels and the heart. */
export function CardPicture({ home: p, sizes, eager }: { home: ProjectCard; sizes: string; eager?: boolean }) {
  return (
    <div className="pic">
      <ProjectPhoto name={p.name} photo={p.photo} sizes={sizes} frame={16 / 9.4} eager={eager} className="size-full" />
      {p.registered && <Registered />}
      {p.completion && <span className="completion num">RERA completion: {p.completion.text}</span>}
      <SaveButton slug={p.slug} name={p.name} />
    </div>
  );
}

/** One project: picture, builder, place, the starting price of each home size, and two buttons. The whole card opens it. */
export function HomeCard({ home: p, eager, level: H = "h3" }: { home: ProjectCard; eager?: boolean; level?: "h2" | "h3" }) {
  return (
    <article className="card" data-home={p.slug}>
      <CardPicture home={p} eager={eager} sizes="(min-width: 1248px) 384px, (min-width: 1081px) 31vw, (min-width: 761px) 46vw, 92vw" />
      <div className="card-body">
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
        <p className="note">{p.cardNote}</p>
        <div className="card-actions relative z-1">
          <Link href={`/projects/${p.slug}`} className="btn btn-s">
            View home<span className="sr-only">: {p.name}</span>
          </Link>
          <EnquireButton project={p.name} className="btn btn-line btn-s">
            Enquire<span className="sr-only"> about {p.name}</span>
          </EnquireButton>
        </div>
      </div>
    </article>
  );
}
