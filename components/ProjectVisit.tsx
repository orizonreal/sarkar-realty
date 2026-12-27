"use client";

import { useEffect } from "react";
import { openOverlay } from "@/lib/overlay";
import { rememberVisit } from "@/lib/recent";
import { useHash } from "@/lib/useHash";

/** Remembers the page for "Recently viewed". Links to #visit and #brochure open the enquiry window ready filled in. */
export function ProjectVisit({ slug, name }: { slug: string; name: string }) {
  useEffect(() => rememberVisit(slug), [slug]);
  useHash((hash) => {
    if (hash !== "visit" && hash !== "brochure") return;
    openOverlay({ what: "enquire", source: "Project page", brochure: hash === "brochure", start: { interest: name, ...(hash === "visit" && { need: "Site visit" }) } });
  });
  return null;
}
