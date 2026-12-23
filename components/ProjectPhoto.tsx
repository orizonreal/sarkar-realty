import Image from "next/image";
import type { Photo } from "@/lib/projects";

/** A project picture, or a plain Mist name plate for a new project that has none yet. */
export function ProjectPhoto({ name, photo, sizes, className = "", eager }: { name: string; photo: Photo | null; sizes: string; className?: string; eager?: boolean }) {
  if (!photo) {
    return (
      <div aria-hidden="true" className={`plate flex items-end bg-mist p-5 text-banyan ${className}`}>
        <span>{name}</span>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      <Image src={photo.src} alt={`${name}: ${photo.alt}`} fill sizes={sizes} quality={70} preload={eager} className="object-cover" />
      {photo.impression && <Impression />}
    </div>
  );
}

export const Impression = () => (
  <span className="absolute bottom-0 left-0 bg-white px-2 py-1 text-sm leading-tight text-ink">Artist&apos;s impression</span>
);
