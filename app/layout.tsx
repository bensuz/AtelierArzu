import type { Metadata } from "next";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";
import { CookieConsent } from "@/components/cookie-consent";
import { Newsletter } from "@/components/contact-form";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { siteConfig } from "@/lib/site";

const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
const container = process.env.NODE_ENV === "production" &&
  process.env.VERCEL_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true" &&
  gtmId && /^GTM-[A-Z0-9]+$/.test(gtmId) ? gtmId : null;

const defaultTitle = `${siteConfig.name} | El Örgüsü Çantalar ve El Emeği Hediyeler`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: defaultTitle,
    template: `%s | ${siteConfig.name}`
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  verification: { other: { "p:domain_verify": "b482a60b1fb72f27443eacaafb9f89d7" } },
  icons: {
    icon: { url: "/images/arzudan-monogram.png", type: "image/png" }
  },
  openGraph: {
    title: defaultTitle,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: "/images/atelier-hero.png",
        width: 1536,
        height: 1024,
        alt: "Kroşe çantalar ve iplikler"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteConfig.description,
    images: ["/images/atelier-hero.png"]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" data-header="solid" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <script
          // Sets the initial header state before hydration so the homepage hero never flashes a solid bar.
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.dataset.header=(location.pathname==="/"&&window.scrollY<40)?"transparent":"solid";'
          }}
        />
        <a
          href="#icerik"
          className="focus-ring sr-only rounded-full bg-burgundy px-4 py-2 text-sm font-semibold text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
        >
          İçeriğe atla
        </a>
        <Header />
        <main id="icerik" className="pt-[var(--site-header-height)]">{children}</main>
        <Newsletter />
        <Footer />
        <CookieConsent container={container} />
      </body>
    </html>
  );
}
