import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquireButton } from "@/components/EnquireButton";
import { NewsDate } from "@/components/PropertyNews";
import { propertyNews } from "@/content/property-news";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

async function getArticle(params: Props["params"]) {
  const { slug } = await params;
  const article = propertyNews.find(item => item.slug === slug);
  if (!article) notFound();
  return article;
}

export function generateStaticParams() {
  return propertyNews.map(item => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const article = await getArticle(params);
  return pageMeta({
    title: `${article.title} | Sarkar Realty`,
    description: article.summary,
    path: `/articles/${article.slug}`,
    image: "home",
  });
}

export default async function Article({ params }: Props) {
  const article = await getArticle(params);
  return (
    <article className="wrap section">
      <Breadcrumbs trail={[{ name: "All articles", path: "/articles" }, { name: article.title, path: `/articles/${article.slug}` }]} />
      <div className="mx-auto mt-6 max-w-4xl">
        <NewsDate date={article.date} />
        <h1 className="h1 mt-2 mb-5">{article.title}</h1>
        <figure>
          <div className="relative aspect-8/5 overflow-hidden rounded-xl bg-mist">
            <Image src={article.photo} alt={article.caption} fill sizes="(max-width: 960px) 95vw, 896px" className="object-cover" />
          </div>
          <figcaption className="mt-2 text-sm text-soft">
            {article.caption} Photo by <a href={article.photoSource} className="underline">{article.photographer}, Wikimedia Commons</a>.
            {" "}<a href={article.licenseUrl} className="underline">{article.license}</a>. Resized and cropped for display.
          </figcaption>
        </figure>
        <p className="mt-6 text-lg">{article.summary}</p>
        {"buyerAdvice" in article && (
          <>
            <h2 className="h2 mt-6">What this means for home buyers</h2>
            <p className="mt-2 text-lg">{article.buyerAdvice}</p>
          </>
        )}
        <p className="mt-5"><a href={article.url} className="more">Read the source at {article.publisher}</a></p>
        <div className="mt-6"><EnquireButton>Enquire</EnquireButton></div>
      </div>
    </article>
  );
}
