import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Fraunces, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { CompareBar } from "@/components/CompareBar";
import { PageviewTracker } from "@/components/PageviewTracker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SponsorBarLoader } from "@/components/SponsorBarLoader";
import { WishListProvider } from "@/components/WishListProvider";
import { getSiteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} · Army duty stations rated by families`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${fraunces.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <WishListProvider>
          <Suspense fallback={null}>
            <PageviewTracker />
          </Suspense>
          <Suspense fallback={null}>
            <SponsorBarLoader />
          </Suspense>
          <SiteHeader />
          <div className="flex-1 pb-24 print:pb-0">{children}</div>
          <SiteFooter />
          <CompareBar />
        </WishListProvider>
        <Analytics />
      </body>
    </html>
  );
}
