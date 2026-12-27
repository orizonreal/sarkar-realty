/** Questions that open one by one. The first is open, so it is clear how the list works. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>{f.q}</summary>
          <p className="num">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
