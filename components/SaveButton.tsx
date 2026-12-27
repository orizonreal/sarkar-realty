"use client";

import { shortlist, toggleSaved } from "@/lib/shortlist";
import { track } from "@/lib/track";
import { HeartIcon } from "@/components/icons";

/** The heart. `plate` sits on a picture corner, `button` stands beside other buttons. */
export function SaveButton({ slug, name, look = "plate" }: { slug: string; name: string; look?: "plate" | "button" }) {
  const saved = shortlist.use().includes(slug);
  const onClick = () => {
    if (toggleSaved(slug)) track("home_saved", { project: name });
  };
  if (look === "button")
    return (
      <button type="button" aria-pressed={saved} onClick={onClick} className="btn btn-line" data-save={slug}>
        <HeartIcon filled={saved} /> {saved ? "Saved" : "Save"}
        <span className="sr-only"> {name}</span>
      </button>
    );
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      onClick={onClick}
      className="absolute top-0 right-0 z-10 flex size-12 items-center justify-center bg-white text-banyan hover:bg-mist"
      data-save={slug}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
