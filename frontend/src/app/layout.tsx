import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import GoogleReviewsModal from "@/components/GoogleReviewsModal";
import ToastBanner from "@/components/ToastBanner";
import InteractiveBookingModal from "@/components/InteractiveBookingModal";
import TrackOrderModal from "@/components/TrackOrderModal";
import FloatingWhatsAppButton from "@/components/FloatingWhatsAppButton";
import FloatingAIAssistant from "@/components/FloatingAIAssistant";
import Script from "next/script";
import {
  BUSINESS_INFO,
  buildLocalBusinessJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/businessInfo";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_INFO.url),
  title: {
    default: "Mobile Repair Open Till 1 AM in Manikonda | Famous Mobiles",
    template: "%s | Famous Mobiles Manikonda",
  },
  description:
    "Late-night mobile repair in Manikonda, Shaikpet & Gachibowli—open 10 AM to 1 AM! 60-min screen & battery repair + 6 km doorstep pickup. Call +91 9063786751.",
  keywords: [
    "mobile repair open till 1 am Hyderabad",
    "late night phone repair Manikonda",
    "doorstep mobile repair Manikonda",
    "doorstep phone screen replacement Gachibowli",
    "mobile repair Shaikpet",
    "mobile pickup and drop repair Narsingi",
    "doorstep iPhone repair Tolichowki",
    "mobile repair Lanco Hills",
    "mobile repair Alkapur Township",
    "iPhone screen repair Manikonda",
    "Samsung screen repair Gachibowli",
  ],
  authors: [{ name: BUSINESS_INFO.name }],
  creator: BUSINESS_INFO.name,
  publisher: BUSINESS_INFO.name,
  alternates: {
    canonical: BUSINESS_INFO.url,
  },
  formatDetection: {
    telephone: true,
    address: true,
  },
  openGraph: {
    title: "Mobile Repair Open Till 1 AM in Manikonda | Famous Mobiles",
    description:
      "Late-night mobile repair in Manikonda, Shaikpet & Gachibowli—open 10 AM to 1 AM! 60-min screen & battery repair + 6 km doorstep pickup. Call +91 9063786751.",
    url: BUSINESS_INFO.url,
    siteName: BUSINESS_INFO.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/famoumobiles.webp",
        width: 1200,
        height: 900,
        alt: "Famous Mobiles Service Centre & Doorstep Repair Hub in Manikonda, Hyderabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mobile Repair Open Till 1 AM in Manikonda | Famous Mobiles",
    description:
      "60-min doorstep screen & battery repair in Manikonda, Shaikpet & Gachibowli (10 AM – 1 AM). Call +91 9063786751.",
    images: ["/images/famoumobiles.webp"],
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildLocalBusinessJsonLd();
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebSiteJsonLd();
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F8F9FA] text-[#121212] antialiased min-h-screen flex flex-col selection:bg-orange-500 selection:text-white"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#121212] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ToastBanner />
        <Header />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <Footer />
        <FloatingWhatsAppButton />
        <FloatingAIAssistant />
        <MobileBottomNav />
        <GoogleReviewsModal />
        <InteractiveBookingModal />
        <TrackOrderModal />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
