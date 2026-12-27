import { Arch } from "@/components/Arch";

const steps = [
  { art: "tool-contact", title: "Tell us what you need", text: "Your budget, your area, who will live there and when you want to move." },
  { art: "tool-compare", title: "Compare the right homes", text: "A few projects that suit you, side by side." },
  { art: "service-site-visit", title: "Visit with us", text: "We arrange the site visit and the project presentation." },
  { art: "tool-emi", title: "Know the full cost", text: "Charges, parking, GST, stamp duty and registration, not only the price." },
  { art: "service-buying-help", title: "Move ahead with support", text: "Help with negotiation, booking and the transaction steps." },
];

/**
 * Five steps on one fine line. On wide screens the line runs across the whole screen and rises into five
 * connected doorways. On tablets the doorways stand in rows, with the heading in the first space. On phones the
 * line runs down the page from one small doorway to the next, with the words beside each.
 */
export function Journey() {
  return (
    <section className="section overflow-hidden" aria-labelledby="journey-title" data-journey>
      <div className="tablet:grid tablet:grid-cols-2 tablet:gap-y-14 tablet:px-8 tablet:lg:grid-cols-3">
        <div className="wrap tablet:flex tablet:aspect-[260/335] tablet:items-end tablet:border-b tablet:border-leaf tablet:px-0 tablet:pr-8 tablet:pb-7" data-rise>
          <h2 id="journey-title" className="h2 max-w-2xl">
            From first call to front door
          </h2>
        </div>
        <ol role="list" className="relative justify-center max-md:mt-7 tablet:contents min-[1320px]:mt-16 min-[1320px]:grid min-[1320px]:grid-cols-[repeat(5,260px)]">
          {steps.map((s, i) => (
            <li key={s.title} className="max-md:grid max-md:grid-cols-[120px_minmax(0,1fr)] max-md:gap-x-4 max-md:px-5 md:flex md:flex-col">
              <Arch
                art={s.art}
                sizes="(min-width: 1320px) 260px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 120px"
                className="flex-none border-leaf max-[1319px]:border-b max-md:min-h-[150px] max-md:w-[120px] md:-mr-px tablet:aspect-[260/335] min-[1320px]:h-[340px]"
                door="border border-b-0 border-leaf"
                artClass="w-full"
              />
              <div className="self-center md:max-w-[300px] md:self-auto md:pt-7 md:pr-6 md:pl-[10px]">
                <h3 className="text-[1.375rem] leading-[1.15] md:text-[1.625rem]">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-1.5 leading-snug text-soft md:mt-2 md:leading-normal">{s.text}</p>
              </div>
              {i < steps.length - 1 && <span aria-hidden="true" className="ml-[60px] h-4 w-px bg-leaf md:hidden" />}
            </li>
          ))}
          {/* The ground, from one side of the screen to the other */}
          <li aria-hidden="true" role="presentation" className="absolute inset-x-0 top-[340px] h-px bg-leaf max-[1319px]:hidden" />
        </ol>
      </div>
    </section>
  );
}
