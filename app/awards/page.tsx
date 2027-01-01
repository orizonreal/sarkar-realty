import Image from "next/image";
import { notFound } from "next/navigation";
import { awards, showAwards } from "@/content/highlights";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = { title: "Awards | Sarkar Realty" };

export default function Awards() {
  if (!showAwards) notFound();
  return (
    <div className="wrap section">
      <Breadcrumbs trail={[{ name: "Awards", path: "/awards" }]} />
      <h1 className="h1 my-6">Awards</h1>
      <ul className="cards">
        {awards.map(award => (
          <li className="tile p-5" key={award.name + award.year}>
            <Image src={award.photo} alt="" width={600} height={400} className="aspect-3/2 w-full object-contain" />
            <h2 className="h3 mt-4">{award.name}</h2>
            <p>Given by {award.givenBy} · {award.year}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
