import Link from "next/link";
import media from "@/content/media.generated.json";
import { getProject } from "@/lib/projects";
import { HeroPicture } from "@/components/HeroPicture";
import { SearchBar } from "@/components/SearchBar";

/** One project picture from edge to edge, the promise, and the search. The picture is 1836 by 1223 and never enlarged: on wider screens it stays at the right and dark green goes on to the left. */
export function Hero() {
  const project = getProject(media.hero.slug)!;
  return (
    <section aria-labelledby="hero-title" className="on-green relative isolate flex min-h-[min(max(85svh,560px),1223px)] flex-col overflow-hidden bg-banyan-deep text-white max-md:min-h-[min(calc(100svh-60px-var(--bar)),1223px)]">
      <HeroPicture alt={`${project.name}: its towers at dawn, seen across open water`} />
      {/* Plain dark green, only behind the words. On phones the evening sky is dark enough by itself. */}
      <div aria-hidden="true" className="hero-shade absolute inset-0" />
      <div className="wrap relative flex flex-1 flex-col pt-9 pb-[4.75rem] md:justify-end md:pt-16 md:pb-[5.25rem]">
        <h1 id="hero-title" className="max-w-[11ch] text-[clamp(2.75rem,1.7rem+3.9vw,5.75rem)] leading-[1.02] tracking-[-0.015em]">
          Find a home that feels right.
        </h1>
        <p className="mt-4 max-w-[27ch] text-xl leading-snug md:mt-6 md:max-w-none md:text-[1.375rem]">Personal property advice in Kolkata and Pune.</p>

        <div className="mt-auto md:hidden">
          {/* A plain link, so it still leads somewhere before scripts load */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/projects" data-open="find" className="btn btn-white min-h-[60px] w-full text-xl">
            Find my home
          </a>
          <button type="button" data-open="ask" data-topic="find" className="mx-auto mt-1 flex min-h-12 items-center px-4 text-lg font-medium underline decoration-1 underline-offset-[6px]">
            Help me choose
          </button>
        </div>
        <div className="mt-10 max-md:hidden lg:mt-12">
          <SearchBar />
          <button type="button" data-open="ask" data-topic="find" className="mt-3 flex min-h-11 items-center text-lg font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
            Help me choose
          </button>
        </div>
      </div>
      <Link
        href={`/projects/${project.slug}`}
        className="absolute bottom-0 left-0 flex min-h-12 bg-white px-5 py-1.5 text-base leading-tight text-ink hover:text-banyan max-md:flex-col max-md:text-[0.9375rem] md:items-center md:gap-x-4 md:pr-6 md:pl-[max(2rem,calc((100%-1344px)/2+2rem))]"
      >
        <span>
          <span className="font-semibold underline decoration-1 underline-offset-4">{project.name}</span>, {project.locality.replace("Mahisbathan, ", "")}
        </span>
        <span className="md:border-l md:border-line md:pl-4">Artist&apos;s impression</span>
      </Link>
    </section>
  );
}
