import { company } from "@/content/company";
import type { Photo } from "@/lib/cards";
import { Picture } from "@/components/Picture";

/**
 * Monotosh in a tall doorway. The plain backdrop of the photograph (#fefefe) carries on above it, so there is room
 * over the hair and no edge to see. The photograph itself is only made smaller, never changed.
 */
export const FounderPhoto = ({ photo, sizes, eager, className = "" }: { photo: Photo; sizes: string; eager?: boolean; className?: string }) => (
  <div className={`arch ${className}`} data-founder>
    <div>
      <Picture photo={photo} alt={`${company.founder}, ${company.founderRole} of ${company.name}`} sizes={sizes} eager={eager} />
    </div>
  </div>
);
