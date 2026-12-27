/** Questions that open one by one. The first is open, so it is clear how the list works. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div>
      {items.map((f, i) => (
        <details key={f.q} open={i === 0} className="group border-t border-line last:border-b">
          <summary className="flex min-h-14 items-center justify-between gap-5 py-3.5 text-lg md:min-h-16 md:py-4 leading-snug font-medium lg:text-xl">
            <span>{f.q}</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" className="flex-none text-banyan">
              <path d="M1 9h16" />
              <path d="M9 1v16" className="group-open:hidden" />
            </svg>
          </summary>
          <p className="num max-w-2xl pb-5 md:pb-7">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
