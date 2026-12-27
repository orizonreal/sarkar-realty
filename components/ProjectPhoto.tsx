import type { Photo } from "@/lib/cards";
import { Picture, realSize } from "@/components/Picture";

/** A project picture, or a plain Mist name plate for a new project that has none yet. */
export function ProjectPhoto({
  name,
  photo,
  sizes,
  frame = 4 / 3,
  className = "",
  position,
  eager,
}: {
  name: string;
  photo: Photo | null;
  sizes: string;
  /** Shape of the frame, width / height. */
  frame?: number;
  className?: string;
  /** CSS object-position, for tight crops. */
  position?: string;
  eager?: boolean;
}) {
  if (!photo) {
    return (
      <div aria-hidden="true" className={`plate flex items-end bg-mist p-5 text-banyan ${className}`}>
        <span>{name}</span>
      </div>
    );
  }
  return (
    <div className={`zoom relative overflow-hidden bg-mist ${className}`} style={realSize(photo)}>
      <Picture photo={photo} alt={`${name}: ${photo.alt}`} sizes={sizes} frame={frame} eager={eager} className="absolute inset-0 size-full object-cover" style={position ? { objectPosition: position } : undefined} />
      {photo.impression && <Impression />}
    </div>
  );
}

export const Impression = () => (
  <span className="absolute bottom-0 left-0 bg-white px-2.5 py-1 text-sm leading-tight text-ink">Artist&apos;s impression</span>
);
