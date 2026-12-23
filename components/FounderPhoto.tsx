import Image from "next/image";
import { company } from "@/content/company";

export const FounderPhoto = ({ photo, sizes, eager }: { photo: { src: string; width: number; height: number }; sizes: string; eager?: boolean }) => (
  <Image src={photo.src} width={photo.width} height={photo.height} alt={`${company.founder}, ${company.founderRole} of ${company.name}`} sizes={sizes} quality={70} preload={eager} className="h-auto w-full" />
);
