import { company } from "@/content/company";
import type { Photo } from "@/lib/cards";
import { Picture } from "@/components/Picture";

export const FounderPhoto = ({ photo, sizes, eager }: { photo: Photo; sizes: string; eager?: boolean }) => (
  <Picture photo={photo} alt={`${company.founder}, ${company.founderRole} of ${company.name}`} sizes={sizes} eager={eager} className="h-auto w-full" />
);
