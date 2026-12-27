import type { Metadata, Viewport } from "next";
import "./globals.css";
import { anek, marcellus, rupee } from "./fonts";
import { company } from "@/content/company";
import { launchGaps } from "@/lib/launch";
import { earlyClicks } from "@/lib/overlay";
import { projects } from "@/lib/projects";
import { businessLd, JsonLd } from "@/lib/seo";
import { Analytics } from "@/components/Analytics";
import { BottomBar } from "@/components/BottomBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Overlays } from "@/components/Overlays";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: company.name,
  applicationName: company.name,
  formatDetection: { telephone: false },
  // Hidden from search engines until everything in lib/launch.ts is filled in.
  ...(launchGaps().length > 0 && { robots: { index: false, follow: false } }),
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
  // The page shrinks when the keyboard opens, so the assistant's text box stays in view.
  interactiveWidget: "resizes-content",
};

// Without JavaScript the tools step aside and every project is listed.
const noScript = `.budget-tool,.needs-js,button[data-open],[data-save],[data-filters],[data-filters-phone]{display:none!important}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${rupee.variable} ${anek.variable} ${marcellus.variable}`} suppressHydrationWarning>
      <head>
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: noScript }} />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: earlyClicks }} />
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
        <Overlays slugs={projects.map((p) => p.slug)} ai={Boolean(process.env.ANTHROPIC_API_KEY)} />
        <Reveal />
        <Analytics />
        <JsonLd data={businessLd} />
      </body>
    </html>
  );
}
