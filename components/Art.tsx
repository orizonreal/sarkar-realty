import type { CSSProperties } from "react";
import media from "@/content/media.generated.json";

const art = media.art as Record<string, number[] | undefined>;
export const hasArt = (name: string) => Boolean(art[name]);

/**
 * One piece of the supplied 3D art, always decorative. The files are already cut to
 * size in two widths, so this uses srcset directly instead of the image optimiser.
 * Decoded with the page: "async" left the space blank for a moment after a jump.
 */
export function Art({
  name,
  sizes,
  className = "",
  style,
  eager = false,
}: {
  name: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  const widths = art[name];
  if (!widths) return null;
  const set = (type: string) => widths.map((w) => `/art/${name}-${w}.${type} ${w}w`).join(", ");
  const largest = widths[widths.length - 1];
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`/art/${name}-${widths[0]}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        width={largest}
        height={largest}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="sync"
        className={`object-contain ${className}`}
        style={{ maxWidth: largest, ...style }}
      />
    </picture>
  );
}
