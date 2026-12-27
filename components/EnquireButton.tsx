import type { ReactNode } from "react";
import type { Need, Source } from "@/lib/lead-options";

/** Opens the enquiry window with these details already filled in. */
export function EnquireButton({
  children = "Enquire",
  className = "btn",
  source,
  need,
  project,
  propertyType,
  message,
  brochure,
  label,
}: {
  children?: ReactNode;
  className?: string;
  /** Left out: the project page or home page it is on, or the top enquiry button. */
  source?: Source;
  need?: Need;
  /** The full name of a project, or an area as the form lists it. */
  project?: string;
  propertyType?: string;
  /** Already written in the message box. */
  message?: string;
  brochure?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      data-open="enquire"
      data-source={source}
      data-need={need}
      data-project={project}
      data-property={propertyType}
      data-message={message}
      data-brochure={brochure || undefined}
      {...(brochure && { "data-track": "brochure_click" })}
    >
      {children}
    </button>
  );
}
