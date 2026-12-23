import Link from "next/link";
import type { ProjectCard } from "@/lib/projects";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { ArrowIcon } from "@/components/icons";

/** One large picture per row. */
export function ProjectList({ items, headingLevel: H = "h2" }: { items: ProjectCard[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul>
      {items.map((p, i) => (
        <li key={p.slug} className="pb-12 md:border-t md:border-line md:py-9">
          <article className="group relative grid gap-4 md:grid-cols-12 md:gap-8 lg:gap-10">
            <ProjectPhoto
              name={p.name}
              photo={p.photo}
              eager={i === 0}
              sizes="(min-width: 1344px) 850px, (min-width: 768px) 64vw, 100vw"
              className="aspect-[4/3] max-md:-mx-5 md:col-span-7 md:aspect-[3/2] lg:col-span-8 lg:aspect-[16/9]"
            />
            <div className="md:col-span-5 md:self-end lg:col-span-4">
              <H className="h3 lg:text-4xl">
                <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
                  {p.name}
                </Link>
              </H>
              <p className="mt-1">{p.locality}</p>
              <p className="text-soft">{p.homes}</p>
              <p className="num mt-4 text-[1.75rem] leading-tight font-semibold">{p.priceText}</p>
              <p className="mt-1 text-base leading-snug text-soft">{p.priceNote}</p>
              <span aria-hidden="true" className="mt-4 inline-flex items-center gap-2 font-medium text-banyan group-hover:underline">
                View project <ArrowIcon width={18} height={18} />
              </span>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
