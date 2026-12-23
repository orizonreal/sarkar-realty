import type { ReactNode } from "react";
import { messages, whatsappUrl } from "@/lib/whatsapp";

export function WhatsAppLink({
  project,
  message,
  className = "btn btn-line",
  children,
  place,
}: {
  project?: string;
  message?: string;
  className?: string;
  children: ReactNode;
  place: string;
}) {
  return (
    <a
      href={whatsappUrl(message ?? (project ? messages.project(project) : messages.general))}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      data-track="whatsapp_click"
      data-place={place}
      data-project={project}
    >
      {children}
    </a>
  );
}
