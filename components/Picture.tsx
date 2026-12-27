import type { CSSProperties, ImgHTMLAttributes } from "react";
import type { Photo } from "@/lib/cards";

export const sourceSet = (name: string, widths: number[], type: string) => widths.map((w) => `/media/${name}-${w}.${type} ${w}w`).join(", ");

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "alt"> {
  photo: Pick<Photo, "name" | "widths" | "width" | "height"> & { preview?: string };
  alt: string;
  /** Width of the frame, as in the sizes attribute. */
  sizes: string;
  /** Shape of the frame, width / height. A wider picture is cropped to fill it, so it needs a larger file. */
  frame?: number;
  /** Loads at once and first. For the main picture of a page only. */
  eager?: boolean;
}

/** Every width in a sizes list, made larger by the same share. */
const enlarge = (sizes: string, by: number) =>
  by <= 1.02
    ? sizes
    : sizes
        .split(",")
        .map((s) => s.trim().replace(/(\S+)$/, `calc($1 * ${by.toFixed(2)})`))
        .join(", ");

/** A frame no wider and no taller than the picture itself, so the picture is never enlarged. */
export const realSize = (photo: Pick<Photo, "width" | "height">): CSSProperties => ({ maxWidth: photo.width, maxHeight: photo.height });

/**
 * A picture from the ready-made sizes in public/media. Nothing is resized while a visitor waits, and a soft
 * preview fills the space until the picture arrives.
 */
export function Picture({ photo, alt, sizes: frameSizes, frame, eager, className = "", style, ...rest }: Props) {
  const { name, widths, width, height, preview } = photo;
  const sizes = frame ? enlarge(frameSizes, width / height / frame) : frameSizes;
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
