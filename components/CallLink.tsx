import type { ReactNode } from "react";
import { company } from "@/content/company";

export function CallLink({
  children,
  className = "link",
  place,
  project,
  label,
}: {
  children?: ReactNode;
  className?: string;
  place: string;
  project?: string;
  label?: string;
}) {
  return (
    <a
      href={`tel:${company.phone}`}
      className={className}
      aria-label={label}
      data-track="call_click"
      data-place={place}
      data-project={project}
    >
      {children ?? company.phoneDisplay}
    </a>
  );
}
