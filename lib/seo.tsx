import type { Metadata } from "next";
import { company, disclaimers } from "@/content/company";
import { officeMapUrl } from "@/lib/format";
import { founderPhoto } from "@/lib/projects";

/** Title and description for a page. The share image comes from app/og/[image]. */
export function pageMeta({ title, description, path, image }: { title: string; description: string; path: string; image: string }): Metadata {
  const images = [{ url: `/og/${image}.jpg`, width: 1200, height: 630, alt: company.name + " — " + company.motto }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: company.name, locale: "en_IN", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images: [images[0].url] },
  };
}

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);

const abs = (path: string) => `${company.url}${path === "/" ? "" : path}`;

export const personLd = {
  "@type": "Person",
  "@id": `${company.url}/about#founder`,
  name: company.founder,
  jobTitle: company.founderRole,
  url: `${company.url}/about`,
  worksFor: { "@id": `${company.url}/#business` },
  ...(founderPhoto && { image: abs(founderPhoto.src) }),
};

export const businessLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": `${company.url}/#business`,
  name: company.name,
  url: company.url,
  slogan: company.motto,
  description: `Independent real estate advisory and channel partner in Kolkata and Pune. ${disclaimers.channelPartner.split(".")[0]}.`,
  telephone: company.phone,
  logo: `${company.url}/brand/horizontal-original.webp`,
  image: `${company.url}/og/home.jpg`,
  taxID: company.gstin,
  areaServed: ["Kolkata", "Pune"].map((name) => ({ "@type": "City", name })),
  founder: personLd,
  ...(company.email && { email: company.email }),
  address: {
    "@type": "PostalAddress",
    streetAddress: company.addressParts.street,
    addressLocality: company.addressParts.city,
    postalCode: company.addressParts.postcode,
    addressRegion: company.addressParts.state,
    addressCountry: "IN",
  },
  hasMap: officeMapUrl,
  ...(company.social.length > 0 && { sameAs: company.social.map((s) => s.url) }),
};

export const breadcrumbLd = (trail: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
});
