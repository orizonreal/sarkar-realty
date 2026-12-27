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
 * connected doorways. On smaller screens it runs down the page from one doorway to the next.
 */
export function Journey() {
  return (
    <section className="section overflow-hidden" aria-labelledby="journey-title" data-journey>
      <div className="wrap" data-rise>
        <h2 id="journey-title" className="h2 max-w-2xl">
          From first call to front door
        </h2>
      </div>
      <ol className="relative mt-12 justify-center xl:mt-16 min-[1320px]:grid min-[1320px]:grid-cols-[repeat(5,260px)]">
        {steps.map((s, i) => (
          <li key={s.title} className="flex flex-col items-center min-[1320px]:items-stretch">
            <Arch art={s.art} sizes="260px" className="h-[328px] w-[260px] flex-none border-b border-leaf min-[1320px]:-mr-px min-[1320px]:h-[340px] min-[1320px]:w-[261px] min-[1320px]:border-0" door="border border-b-0 border-leaf" />
            <div className="mx-auto max-w-[300px] px-3 pt-6 text-center min-[1320px]:mx-0 min-[1320px]:pt-7 min-[1320px]:pr-6 min-[1320px]:pl-[10px] min-[1320px]:text-left">
              <h3 className="text-[1.625rem] leading-[1.15]">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 leading-normal text-soft">{s.text}</p>
            </div>
            {i < steps.length - 1 && <span aria-hidden="true" className="my-5 h-16 w-px bg-leaf min-[1320px]:hidden" />}
          </li>
        ))}
        {/* The ground, from one side of the screen to the other */}
        <li aria-hidden="true" role="presentation" className="absolute inset-x-0 top-[340px] h-px bg-leaf max-[1319px]:hidden" />
      </ol>
    </section>
  );
}
