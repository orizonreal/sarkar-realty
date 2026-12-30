import type { CSSProperties } from "react";
import media from "@/content/media.generated.json";

const art = media.art as Record<string, number[] | undefined>;
export const hasArt = (name: string) => Boolean(art[name]);

/**
 * Decorative art uses pre-optimised files. Premium illustrations have one
 * transparent WebP, while the original set has multiple widths and formats.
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
  const premium = name.startsWith("premium/");
  const widths = premium ? [512] : art[name];
  if (!widths) return null;
  const set = (type: string) => widths.map((w) => `/art/${name}-${w}.${type} ${w}w`).join(", ");
  const largest = widths[widths.length - 1];
  return (
    <picture className="contents">
      {!premium && <source type="image/avif" srcSet={set("avif")} sizes={sizes} />}
      <img
        src={premium ? `/art/${name}.webp` : `/art/${name}-${widths[0]}.webp`}
        srcSet={premium ? undefined : set("webp")}
        sizes={premium ? undefined : sizes}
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
