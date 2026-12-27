import type { CSSProperties, ImgHTMLAttributes } from "react";
import type { Photo } from "@/lib/cards";

export const sourceSet = (name: string, widths: number[], type: string) => widths.map((w) => `/media/${name}-${w}.${type} ${w}w`).join(", ");

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "alt"> {
  photo: Pick<Photo, "name" | "widths" | "width" | "height"> & { preview?: string };
  alt: string;
  sizes: string;
  /** Loads at once and first. For the main picture of a page only. */
  eager?: boolean;
}

/**
 * A picture from the ready-made sizes in public/media. Nothing is resized while a visitor waits, and a soft
 * preview fills the space until the picture arrives.
 */
export function Picture({ photo, alt, sizes, eager, className = "", style, ...rest }: Props) {
  const { name, widths, width, height, preview } = photo;
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={sourceSet(name, widths, "avif")} sizes={sizes} />
      { }
      <img
        {...rest}
        src={`/media/${name}-${widths[Math.min(1, widths.length - 1)]}.webp`}
        srcSet={sourceSet(name, widths, "webp")}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding={eager ? "sync" : "async"}
        className={`bg-cover bg-center ${className}`}
        style={preview ? ({ backgroundImage: `url(${preview})`, ...style } as CSSProperties) : style}
      />
    </picture>
  );
}
