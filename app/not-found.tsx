import type { Metadata } from "next";
import Link from "next/link";
import { projectCards } from "@/lib/projects";
import { HomeCard } from "@/components/HomeCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export const metadata: Metadata = { title: "Page not found | Sarkar Realty", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="bg-paper">
      <div className="wrap pt-9 pb-16">
        <div className="page-head">
          <div>
            <h1 className="h1">We could not find that page</h1>
            <p>The link may be old or mistyped. You may be looking for one of these projects.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="btn">
              Go to the home page
            </Link>
            <WhatsAppLink place="not_found">Ask on WhatsApp</WhatsAppLink>
          </div>
        </div>
        <ul className="cards">
          {projectCards.map((p) => (
            <li key={p.slug}>
              <HomeCard home={p} level="h2" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
