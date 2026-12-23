import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { getMedia, getProject } from "@/lib/projects";
import { formatCarpet, formatPrice, fromPrice } from "@/lib/format";
import { messages } from "@/lib/whatsapp";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";

/** Long registration numbers may only break after a slash. */
export const Rera = ({ value }: { value: string }) => (
  <span className="num">
    {value.split("/").map((part, i, all) => (
      <Fragment key={i}>
        {part}
        {i < all.length - 1 && (
          <>
            /<wbr />
          </>
        )}
      </Fragment>
    ))}
  </span>
);

export function CompareMadhyamgram() {
  const pair = [getProject("dtc-good-earth"), getProject("srijan-spacia")].filter((p) => p !== undefined);
  if (pair.length < 2) return null;
  const rows: { label: string; cell: (p: (typeof pair)[number]) => ReactNode }[] = [
    { label: "Homes", cell: (p) => p.homesSummary },
    {
      label: "Carpet area",
      cell: (p) => formatCarpet([Math.min(...p.homes.map((h) => h.carpet[0])), Math.max(...p.homes.map((h) => h.carpet[1]))]),
    },
    {
      label: "Starting price",
      cell: (p) => (
        <>
          <span className="num text-xl leading-tight font-semibold md:text-2xl">{fromPrice(p.startingPrice, p.approximatePrice)}</span>
          <span className="mt-0.5 block text-base leading-snug text-soft">{p.priceNote}</span>
        </>
      ),
    },
    {
      label: "3 BHK from",
      cell: (p) => {
        const home = p.homes.find((h) => h.name.startsWith("3 BHK") && h.price);
        return home?.price ? <span className="num">{formatPrice(home.price)}</span> : "On request";
      },
    },
    {
      label: "Possession",
      cell: (p) =>
        p.possession.length ? (
          p.possession.map((d) => (
            <span key={d.label} className="block leading-snug not-first:mt-1.5">
              {d.label} {d.value}
            </span>
          ))
        ) : (
          <WhatsAppLink
            place="compare"
            project={p.name}
            message={`${messages.project(p.name)} What is the latest possession date?`}
            className="link -my-2.5 inline-block py-2.5"
          >
            Ask for the latest date
          </WhatsAppLink>
        ),
    },
    {
      label: "RERA",
      cell: (p) =>
        p.rera.map((r) => (
          <span key={r.number} className="block text-base leading-snug not-first:mt-1.5">
            {r.phase && `${r.phase}: `}
            <Rera value={r.number} />
          </span>
        )),
    },
  ];
  // Explicit roles keep the table readable to screen readers when CSS turns rows into a two-column grid on phones.
  return (
    <table role="table" className="w-full table-fixed text-left align-top max-md:block">
      <caption className="sr-only">DTC Good Earth and Srijan Spacia side by side</caption>
      <thead role="rowgroup" className="max-md:block">
        <tr role="row" className="border-b-2 border-banyan max-md:grid max-md:grid-cols-2 max-md:gap-x-4">
          <td role="cell" className="w-[22%] max-md:hidden" />
          {pair.map((p) => (
            <th key={p.slug} role="columnheader" scope="col" className="pr-4 pb-3 align-bottom max-md:pr-0">
              <ProjectPhoto name={p.name} photo={getMedia(p.slug).photos[0] ?? null} sizes="(min-width: 768px) 39vw, 50vw" className="mb-3 aspect-[4/3] font-normal md:aspect-[8/5]" />
              <Link href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-end text-2xl leading-none font-semibold text-banyan underline-offset-4 [font-stretch:84%] hover:underline md:text-4xl">
                {p.name}
              </Link>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-md:block">
        {rows.map((r) => (
          <tr key={r.label} role="row" className="border-b border-line max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:py-3">
            <th role="rowheader" scope="row" className="py-4 align-top font-normal text-soft max-md:col-span-2 max-md:py-0 max-md:text-base">
              {r.label}
            </th>
            {pair.map((p) => (
              <td key={p.slug} role="cell" className="min-w-0 py-4 pr-4 align-top max-md:py-0 max-md:pr-0">
                {r.cell(p)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
