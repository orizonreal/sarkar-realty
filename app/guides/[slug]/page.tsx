import Link from "next/link";
import { notFound } from "next/navigation";
import { checkedOn, guideBySlug, guides } from "@/content/guides";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquireButton } from "@/components/EnquireButton";
import { GuideTiles } from "@/components/GuideTiles";
import { guideIcons } from "@/components/guideIcons";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">) {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return pageMeta({ title: `${g.name}: a short guide | Sarkar Realty`, description: `${g.line}. ${g.summary[0]}`, path: `/guides/${g.slug}`, image: `guide-${g.slug}` });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const Icon = guideIcons[g.icon];
  // The same kind first, so property words lead to property words
  const others = [...guides.filter((x) => x.kind === g.kind), ...guides.filter((x) => x.kind !== g.kind)].filter((x) => x.slug !== g.slug).slice(0, 6);
  return (
    <>
      <div className="bg-paper">
        <div className="wrap pb-14">
          <Breadcrumbs
            trail={[
              { name: "Buyer's guide", path: "/buyers-guide" },
              { name: g.name, path: `/guides/${g.slug}` },
            ]}
          />
          <div className="guide-page">
            <article className="panel guide">
              <div className="flex items-center gap-4">
                <Icon className="icon-l h-10 w-10" />
                <div>
                  <h1 className="h1">{g.name}</h1>
                  <p className="text-soft">{g.line}</p>
                </div>
              </div>
              <div className="guide-short">
                {g.summary.map((s) => (
                  <p key={s}>{s}</p>
                ))}
              </div>
              {g.parts.map((part) => {
                const List = part.steps ? "ol" : "ul";
                return (
                  <section key={part.title}>
                    <h2>{part.title}</h2>
                    {part.list && (
                      <List>
                        {part.list.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </List>
                    )}
                    {part.text?.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </section>
                );
              })}
              <footer>
                {g.sources.length > 0 && (
                  <>
                    <h2>Where this comes from</h2>
                    <ul>
                      {g.sources.map((s) => (
                        <li key={s.url}>
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                            {s.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  {g.sources.length > 0 && `Checked on ${checkedOn}. `}Rules and rates can change, so confirm them before you pay. This is general information, not legal, tax or financial advice.
                </p>
              </footer>
            </article>
            <aside className="panel" aria-labelledby="next-title">
              <h2 id="next-title">What next?</h2>
              <Link href={g.next.href} className="btn w-full">
                {g.next.label}
              </Link>
              <EnquireButton need="Call back" message={`I have a question about: ${g.name}.`} className="btn btn-line mt-2.5 w-full">
                Ask Monotosh
              </EnquireButton>
            </aside>
          </div>
        </div>
      </div>
      <section className="section" aria-labelledby="other-guides">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="other-guides" className="h2">
              More short guides
            </h2>
            <Link href="/buyers-guide" className="more">
              All guides
            </Link>
          </div>
          <GuideTiles guides={others} />
        </div>
      </section>
    </>
  );
}
