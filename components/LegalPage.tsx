import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  return (
    <div className="bg-paper">
      <div className="wrap pb-16">
        <Breadcrumbs trail={[{ name: title, path }]} />
        <div className="page-head">
          <div>
            <h1 className="h1">{title}</h1>
            <p>Last updated {updated}</p>
          </div>
        </div>
        <div className="panel legal">{children}</div>
      </div>
    </div>
  );
}
