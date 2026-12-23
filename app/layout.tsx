import type { Metadata, Viewport } from "next";
import "./globals.css";
import { anek, rupee } from "./fonts";
import { company } from "@/content/company";
import { projects } from "@/lib/projects";
import { businessLd, JsonLd } from "@/lib/seo";
import { Analytics } from "@/components/Analytics";
import { BottomBar } from "@/components/BottomBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: company.name,
  applicationName: company.name,
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/brand/app-icon.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/app-icon-180.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

// Without JavaScript the budget line hides and all six projects are listed.
const noScript = `.budget-tool,[data-filters],[data-filters-phone]{display:none!important}[data-matches]{display:block!important}[data-matches]>li{display:block!important;width:auto!important;max-width:none!important;margin-bottom:2rem}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${rupee.variable} ${anek.variable}`}>
      <head>
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: noScript }} />
        </noscript>
      </head>
      <body className="font-sans antialiased">
        <a href="#main" className="btn btn-solid absolute top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <BottomBar names={Object.fromEntries(projects.map((p) => [p.slug, p.name]))} />
        <Analytics />
        <JsonLd data={businessLd} />
      </body>
    </html>
  );
}
