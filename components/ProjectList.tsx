import type { ProjectCard } from "@/lib/cards";
import { HomeCard } from "@/components/HomeCard";

/** One large picture per row, with the words beside it on large screens. */
export function ProjectList({ items }: { items: ProjectCard[] }) {
  return (
    <ul className="grid gap-y-14 md:gap-y-20">
      {items.map((p, i) => (
        <li key={p.slug} className="max-sm:-mx-5 max-sm:[&_article>div:last-child]:px-5">
          <HomeCard home={p} level="h2" large beside="right" eager={i === 0} shape="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[3/2]" sizes="(min-width: 1344px) 850px, (min-width: 1024px) 66vw, 100vw" />
        </li>
      ))}
    </ul>
  );
}
