import Link from "next/link";
import { breadcrumbLd, JsonLd } from "@/lib/seo";

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  const full = [{ name: "Home", path: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="text-base">
      <JsonLd data={breadcrumbLd(full)} />
      <ol className="flex flex-wrap items-center gap-x-2">
        {full.map((t, i) => (
          <li key={t.path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === full.length - 1 ? (
              <span aria-current="page">{t.name}</span>
            ) : (
              <Link href={t.path} className="link link-row -mr-0.5">
                {t.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
