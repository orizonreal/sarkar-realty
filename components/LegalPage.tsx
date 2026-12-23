import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  return (
    <div className="wrap pt-3 pb-20">
      <Breadcrumbs trail={[{ name: title, path }]} />
      <h1 className="h1 mt-5 lg:mt-8">{title}</h1>
      <p className="mt-3 text-soft">Last updated {updated}</p>
      <div className="mt-8 max-w-[44rem] [&_h2]:mt-11 [&_h2]:mb-3 [&_h2]:text-[1.7rem] [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </div>
  );
}
