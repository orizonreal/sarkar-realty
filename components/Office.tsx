import { company } from "@/content/company";
import { officeMapUrl } from "@/lib/format";

/** The office address, with a link to the map. */
export const Office = ({ link = "link link-row", className = "" }: { link?: string; className?: string }) => (
  <address className={`not-italic ${className}`} data-office>
    <span className="num block">{company.address}</span>
    <a href={officeMapUrl} target="_blank" rel="noopener noreferrer" className={link}>
      Open in Google Maps
    </a>
  </address>
);
