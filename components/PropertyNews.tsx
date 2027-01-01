import Image from "next/image";
import Link from "next/link";
import { propertyNews } from "@/content/property-news";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function NewsDate({ date }: { date: string }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-banyan">
      News and updates · <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
    </p>
  );
}

export function PropertyNews() {
  return (
    <ul className="updates-row property-news mb-6">
      {propertyNews.map(item => (
        <li key={item.slug}>
          <Link href={`/articles/${item.slug}`} className="tile block h-full overflow-hidden">
            <div className="relative aspect-8/5 overflow-hidden rounded-lg">
              <Image src={item.photo} alt="" fill sizes="(max-width: 760px) 290px, (max-width: 1248px) 33vw, 388px" className="object-cover" />
            </div>
            <div className="p-4 md:p-5">
              <NewsDate date={item.date} />
              <h3 className="mt-2 text-xl leading-tight font-bold md:text-2xl">{item.title}</h3>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
