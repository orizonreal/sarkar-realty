"use client";

import Link from "next/link";
import { shortlist } from "@/lib/shortlist";
import { HeartIcon } from "@/components/icons";

/** Header link to the saved homes, with how many there are. */
export function SavedLink() {
  const count = shortlist.use().length;
  return (
    <Link href="/compare" aria-label={count ? `Saved homes, ${count}` : "Saved homes"} className="relative flex size-11 items-center justify-center text-banyan">
      <HeartIcon filled={count > 0} width={24} height={24} />
      {count > 0 && (
        <span aria-hidden="true" className="num absolute top-0.5 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 text-xs leading-none font-semibold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}
