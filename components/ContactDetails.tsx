import { company } from "@/content/company";
import { CallLink } from "@/components/CallLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export function ContactDetails({ place, project, gst = false }: { place: string; project?: string; gst?: boolean }) {
  const row = "border-b border-line py-3";
  return (
    <dl className="border-t border-line">
      <div className={row}>
        <dt className="text-soft">Phone</dt>
        <dd>
          <CallLink place={place} project={project} className="link link-row num text-xl font-semibold" />
        </dd>
      </div>
      <div className={row}>
        <dt className="text-soft">WhatsApp</dt>
        <dd>
          <WhatsAppLink place={place} project={project} className="link link-row num text-xl font-semibold">
            {company.phoneDisplay}
          </WhatsAppLink>
        </dd>
      </div>
      {company.email && (
        <div className={row}>
          <dt className="text-soft">Email</dt>
          <dd>
            <a href={`mailto:${company.email}`} className="link link-row">
              {company.email}
            </a>
          </dd>
        </div>
      )}
      {company.address && (
        <div className={row}>
          <dt className="text-soft">Office</dt>
          <dd>{company.address}</dd>
        </div>
      )}
      {gst && (
        <div className={row}>
          <dt className="text-soft">GST details</dt>
          <dd>
            <span className="num">GSTIN {company.gstin}</span>
            <br />
            Registered name: {company.registeredName}
          </dd>
        </div>
      )}
    </dl>
  );
}
