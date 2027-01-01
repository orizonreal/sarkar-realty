import { propertyNews } from "@/content/property-news";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function PropertyNews() {
  return (
    <ul className="updates-row property-news mb-6">
      {propertyNews.map(item => (
        <li key={item.url} className="flex flex-col rounded-lg bg-mist p-5 md:p-6">
          <div className="flex items-center justify-between gap-2 text-sm">
            <b className="rounded-full bg-banyan px-3 py-1 text-white">{item.city}</b>
            <time className="text-soft" dateTime={item.date}>{dateFormat.format(new Date(item.date))}</time>
          </div>
          <h3 className="mt-4 text-xl leading-tight md:text-2xl">{item.title}</h3>
          <p className="mt-2 mb-4 text-soft">{item.summary}</p>
          <a href={item.url} className="more mt-auto self-start" target="_blank" rel="noopener noreferrer">
            {item.publisher} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (source, opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
