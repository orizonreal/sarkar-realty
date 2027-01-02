import { notFound } from "next/navigation";
import { awards, showAwards } from "@/content/highlights";
import { Awards } from "@/components/Awards";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = { title: "Awards | Sarkar Realty", alternates: { canonical: "/awards" } };

export default function AwardsPage() {
  if (!showAwards) notFound();
  return (
    <div className="wrap section">
      <Breadcrumbs trail={[{ name: "Awards", path: "/awards" }]} />
      <h1 className="h1 my-6">Awards</h1>
      <Awards items={awards} />
    </div>
  );
}
