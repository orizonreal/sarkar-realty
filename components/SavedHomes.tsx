"use client";

import Link from "next/link";
import type { ProjectCard } from "@/lib/cards";
import { plural } from "@/lib/format";
import { shareShortlist } from "@/lib/share";
import { shortlist } from "@/lib/shortlist";
import { track } from "@/lib/track";
import { messages } from "@/lib/whatsapp";
import { HomeCard } from "@/components/HomeCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { HeartIcon, ShareIcon } from "@/components/icons";

/** The homes this visitor saved with the heart, newest first. */
export function SavedHomes({ homes }: { homes: ProjectCard[] }) {
  const saved = shortlist
    .use()
    .map((slug) => homes.find((h) => h.slug === slug))
    .filter((h): h is ProjectCard => Boolean(h))
    .toReversed();
  if (!saved.length)
    return (
      <div className="nothing" data-nothing>
        <HeartIcon className="mx-auto mb-3 h-8 w-8 text-banyan" />
        <h2 className="h3">No saved homes yet</h2>
        <p className="mt-1.5 text-soft">Tap the heart on a home to keep it here.</p>
        <Link href="/projects" className="btn mt-5">
          See all projects
        </Link>
      </div>
    );
  return (
    <>
      <p role="status" className="mb-4 text-soft">
        {plural(saved.length, "home")} saved
      </p>
      <ul className="cards">
        {saved.map((h) => (
          <li key={h.slug}>
            <HomeCard home={h} level="h2" />
          </li>
        ))}
      </ul>
      <div className="mt-7 flex flex-wrap gap-3">
        {saved.length > 1 && (
          <Link
            href={`/compare?homes=${saved
              .slice(0, 3)
              .map((h) => h.slug)
              .join(",")}`}
            className="btn"
          >
            {saved.length > 3 ? "Compare the first three" : "Compare these"}
          </Link>
        )}
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            track("shortlist_share", { place: "saved" });
            window.open(shareShortlist(saved), "_blank", "noopener");
          }}
        >
          <ShareIcon /> Share on WhatsApp
        </button>
        <WhatsAppLink place="saved" message={saved.length > 1 ? messages.compare(saved.map((h) => h.name)) : messages.project(saved[0].name)}>
          Ask Monotosh
        </WhatsAppLink>
      </div>
    </>
  );
}
