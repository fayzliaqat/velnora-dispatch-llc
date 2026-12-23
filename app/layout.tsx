import localFont from "next/font/local";
const title = localFont({
  src: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2",
  weight: "700",
  variable: "--heading",
});
const body = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--body",
});
import "./style.css";
import { Header } from "@/components/site";
import { business as b, dial } from "@/lib/business";
import { headers } from "next/headers";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <html lang="en" className={title.variable + " " + body.variable}>
      <body data-metrics={process.env.ANALYTICS === "true"}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <div>
              <a href="/">
                <img width="198" height="50" src="/light.svg" alt={b.name} />
              </a>
              <a href={dial(b.phone)}>{b.phone}</a>
              {b.secondaryVerified && /^\+1\d{10}$/.test(b.secondary) && (
                <a href={dial(b.secondary)}>{b.secondaryLabel}</a>
              )}
              <address>{b.address}</address>
              <a href={"mailto:" + b.email}>{b.email}</a>
            </div>
            <div>
              <a href="/about">About</a>
              <a href="/why-velnora">Why Velnora</a>
              <a href="/how-it-works">How It Works</a>
              <a href="/contact">Contact</a>
            </div>
            <div>
              <a href="/get-started">Get Started</a>
              <a href="/resources">Trip Calculator</a>
              <a href="/faq">Carrier FAQ</a>
            </div>
            <div>
              <a href="/privacy-policy">Privacy Policy</a>
              <a href="/terms-of-use">Terms of Use</a>
              <a href="/accessibility">Accessibility</a>
            </div>
            <small>
              © {new Date().getFullYear()} {b.name} · Truck imagery is
              illustrative.
            </small>
          </div>
        </footer>
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: b.name,
              email: b.email,
              telephone: b.phone,
              address: b.address,
              areaServed: "US",
              url: process.env.SITE_URL,
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
