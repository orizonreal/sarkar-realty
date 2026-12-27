import { company } from "@/content/company";
import type { Photo } from "@/lib/cards";
import { Picture } from "@/components/Picture";

/**
 * Monotosh in a tall doorway. The plain backdrop of the photograph (#fefefe) carries on above it, so there is room
 * over the hair and no edge to see. The photograph itself is only made smaller, never changed.
 */
export const FounderPhoto = ({ photo, sizes, eager, className = "" }: { photo: Photo; sizes: string; eager?: boolean; className?: string }) => (
  <div className={`rounded-t-full border border-leaf p-2 md:p-3 ${className}`} data-founder>
    <div className="overflow-hidden rounded-t-full bg-[#fefefe] pt-[9%]">
      <Picture photo={photo} alt={`${company.founder}, ${company.founderRole} of ${company.name}`} sizes={sizes} eager={eager} className="block h-auto w-full" />
    </div>
  </div>
);
