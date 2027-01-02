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

export function PropertyNews({ featured = false }: { featured?: boolean }) {
  return (
    <ul className={featured ? "news-editorial" : "updates-row property-news mb-6"}>
      {propertyNews.map((item, index) => (
        <li key={item.slug}>
          <Link href={`/articles/${item.slug}`} className={featured ? "tile news-editorial-card" : "tile block h-full overflow-hidden"}>
            <div className={featured ? "news-editorial-photo" : "relative aspect-8/5 overflow-hidden rounded-lg"}>
              <Image src={item.photo} alt="" fill sizes={featured ? (index === 0 ? "(max-width: 760px) 95vw, 620px" : "(max-width: 760px) 35vw, 250px") : "(max-width: 760px) 290px, (max-width: 1248px) 33vw, 388px"} className="object-cover" />
            </div>
            <div className={featured ? "news-editorial-copy" : "p-4 md:p-5"}>
              <NewsDate date={item.date} />
              <h3 className="mt-2 text-xl leading-tight font-bold md:text-2xl">{item.title}</h3>
              {featured && index === 0 && (
                <>
                  <p className="mt-3 text-soft">{item.summary.split(". ").at(-1)}</p>
                  <span className="more mt-3">Read the news <span aria-hidden="true">→</span></span>
                </>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
