import type { Metadata } from "next";
import Link from "next/link";
import { projectCards } from "@/lib/projects";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export const metadata: Metadata = { title: "Page not found | Sarkar Realty", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap pt-12 pb-20 lg:pt-20">
      <h1 className="h1 max-w-3xl">We could not find that page</h1>
      <p className="mt-4 max-w-xl">The link may be old or mistyped. You may be looking for one of these projects.</p>
      <ul className="mt-8 max-w-3xl border-b border-line">
        {projectCards.map((p) => (
          <li key={p.slug} className="border-t border-line">
            <Link href={`/projects/${p.slug}`} className="group flex min-h-14 flex-wrap items-center justify-between gap-x-6 py-3">
              <span className="font-display text-[1.375rem] text-banyan group-hover:underline">{p.name}</span>
              <span className="num text-soft">
                {p.locality}. {p.priceText}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-solid">
          Go to the home page
        </Link>
        <WhatsAppLink place="not_found">Ask on WhatsApp</WhatsAppLink>
      </div>
    </div>
  );
}
