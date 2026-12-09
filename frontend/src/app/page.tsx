"use client";

import React, { lazy, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, CheckCircle2, MapPin, ChevronDown, Clock, ShieldCheck } from "lucide-react";
import SplitPaneBookingBuilder from "@/components/SplitPaneBookingBuilder";
import StoreStatusText from "@/components/StoreStatusText";
import { openBookingDrawer } from "@/components/InteractiveBookingModal";
import { BUSINESS_INFO } from "@/lib/businessInfo";
import { PhoneHeroShowcase } from "@/components/three/PhoneHeroShowcase";
import { HowItWorks3D } from "@/components/three/HowItWorks3D";
import { WhyChooseFamous3D } from "@/components/three/WhyChooseFamous3D";
import { Lazy3DWrapper } from "@/components/three/Lazy3DWrapper";

const ExplodedRepair3D = lazy(() => import("@/components/three/ExplodedRepair3D"));

export default function HomePage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const handleOpenReviews = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fm_open_reviews_modal"));
    }
  };

  return (
    <>
      {/* Local SEO FAQPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Which areas are covered under your 6 km doorstep pickup and delivery?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "We cover all neighborhoods within 6 km of our Shaikpet Main Road / Puppalaguda store, including Manikonda, Alkapur Township, Lanco Hills, OU Colony, Shaikpet, Tolichowki, Narsingi, Kokapet, Raidurg, Gachibowli, Film Nagar, Jubilee Hills, and Mehdipatnam.",
                },
              },
              {
                "@type": "Question",
                name: "What are your store timings? Are you open late at night?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Famous Mobiles is open daily from 10:00 AM to 1:00 AM at Opp Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda, allowing emergency late-night screen, battery, and charging repairs.",
                },
              },
              {
                "@type": "Question",
                name: "How fast can my phone be repaired?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Most screen, battery, and charging port replacements take 30 to 60 minutes for walk-in customers and 2 to 3 hours round-trip for 6 km doorstep pickup orders.",
                },
              },
              {
                "@type": "Question",
                name: "Do you offer original screens and batteries?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. We provide upfront quotes for both Original/Service-Pack parts and budget-friendly compatible options with clear warranty terms.",
                },
              },
              {
                "@type": "Question",
                name: "How does doorstep pickup work for gated communities like Lanco Hills or Alkapur Township?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Upon slot confirmation via website or WhatsApp (+91 90637 86751), we share our rider's details immediately for MyGate, NoBrokerHood, or security gate approval.",
                },
              },
            ],
          }),
        }}
      />

      <div className="space-y-10 pb-20">
        {/* ================================================================= */}
        {/* 1. 3D HERO SHOWCASE + SPLIT-PANE BOOKING BUILDER                  */}
        {/* ================================================================= */}
        <section className="bg-white border-b border-[#EBEBEB] pt-5 pb-8 sm:py-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            {/* Hero Header + Interactive 3D Phone */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F97316] bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
                  Doorstep Repair • 6 km Around Shaikpet Hub
                </span>

                <h1 className="text-2xl sm:text-4xl leading-tight font-extrabold tracking-tight text-slate-950">
                  Doorstep Mobile Repair{" "}
                  <span className="text-[#F97316]">in Manikonda, Shaikpet &amp; Gachibowli</span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
                  Cracked OLED display, weak battery, or charging port issue? Pick your device below and our certified technician arrives in 15–45 mins — watch live at your doorstep with zero passcode sharing.
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 font-medium pt-0.5">
                  <button
                    type="button"
                    onClick={handleOpenReviews}
                    className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-[#F97316] cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>4.9 (1k+ Reviews)</span>
                  </button>
                  <span>•</span>
                  <StoreStatusText />
                  <span>•</span>
                  <span>₹0 First Visit</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline">Zero Passcode</span>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center">
                <PhoneHeroShowcase />
              </div>
            </div>

            {/* Interactive Split-Pane Booking Builder */}
            <div id="booking-builder">
              <SplitPaneBookingBuilder />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. HOW IT WORKS (4-STEP 3D TIMELINE)                              */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-950">
              How Doorstep Repair Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Zero advance payment, upfront quotation, and in-house technician dispatch.
            </p>
          </div>

          <HowItWorks3D />
        </section>

        {/* ================================================================= */}
        {/* 2B. INTERACTIVE REPAIR EXPLODED VIEW                              */}
        {/* ================================================================= */}
        <Lazy3DWrapper heightClass="min-h-[520px]" label="Loading Interactive Repair Explorer...">
          <ExplodedRepair3D />
        </Lazy3DWrapper>

        {/* ================================================================= */}
        {/* 3. WHY CHOOSE FAMOUS MOBILES (3D TRUST BADGES)                    */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-950">
              Why Choose Famous Mobiles
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Transparent doorstep craftsmanship backed by 10,000+ successful repairs across West Hyderabad.
            </p>
          </div>

          <WhyChooseFamous3D />
        </section>

        {/* ================================================================= */}
        {/* 3B. FLAGSHIP STOREFRONT & WALK-IN HUB                             */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0F172A]">
              <Image
                src="/images/famoumobiles.webp"
                alt="Famous Mobiles Service Centre and Accessories storefront at Shaikpet Main Road, Manikonda"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A]/90 border border-slate-700 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#F97316]" />
                <span>Shaikpet Main Road • Open 10 AM – 1 AM</span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block rounded-full border border-[#F97316]/30 bg-orange-50 px-3 py-1 text-[11px] font-bold tracking-wide text-[#F97316] uppercase">
                Flagship Service Centre &amp; Accessories
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Walk-In Express Store &amp; Doorstep Dispatch Hub
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Visit our physical workshop at{" "}
                <strong className="text-[#0F172A]">
                  Opp Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda
                </strong>{" "}
                for 30-minute walk-in repairs &amp; genuine accessories—or book our 6 km free doorstep pickup.
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 font-semibold text-[#0F172A]">
                  <Clock className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span>30-Min Walk-In Fix</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 font-semibold text-[#0F172A]">
                  <ShieldCheck className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span>Genuine Accessories</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openBookingDrawer("Express Doorstep Visit", "15–45 mins", "₹0 Inspection Fee")}
                  className="bg-[#F97316] hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Book ₹0 Doorstep Visit →
                </button>
                <a
                  href={BUSINESS_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition"
                >
                  Get Directions ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. TESTIMONIAL + 6 KM LOCALITY LINKS                              */}
        {/* ================================================================= */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-3 shadow-card">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F97316]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Strict 6 km Radius from Shaikpet Main Road</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-950">
              Serving 13 Localities Across West Hyderabad
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              <Link href="/mobile-repair-manikonda" className="font-semibold text-slate-800 hover:text-[#F97316] underline">
                Manikonda
              </Link>{" "}
              •{" "}
              <Link href="/mobile-repair-shaikpet-puppalaguda" className="font-semibold text-slate-800 hover:text-[#F97316] underline">
                Puppalaguda &amp; Shaikpet
              </Link>{" "}
              •{" "}
              <Link href="/mobile-repair-manikonda" className="hover:text-[#F97316] underline">
                Alkapur Township &amp; Lanco Hills
              </Link>{" "}
              •{" "}
              <Link href="/mobile-repair-shaikpet-puppalaguda" className="hover:text-[#F97316] underline">
                OU Colony
              </Link>{" "}
              •{" "}
              <Link href="/mobile-repair-tolichowki" className="font-semibold text-slate-800 hover:text-[#F97316] underline">
                Tolichowki
              </Link>{" "}
              •{" "}
              <Link href="/mobile-repair-narsingi-kokapet" className="font-semibold text-slate-800 hover:text-[#F97316] underline">
                Narsingi &amp; Kokapet
              </Link>{" "}
              •{" "}
              <Link href="/doorstep-mobile-repair-gachibowli" className="font-semibold text-slate-800 hover:text-[#F97316] underline">
                Gachibowli &amp; Raidurg
              </Link>{" "}
              • Film Nagar • Jubilee Hills
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openBookingDrawer("Express Doorstep Visit", "15–45 mins", "₹0 Inspection Fee")}
                className="bg-[#F97316] hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                Book Doorstep Repair →
              </button>
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-xs px-4 py-2.5 rounded-xl border border-slate-200 transition"
              >
                Google Maps ↗
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-3">
            <p className="text-xs sm:text-sm text-slate-800 italic leading-relaxed">
              &ldquo;Fixed my iPhone screen in 20 minutes right at my office desk in Manikonda. Super transparent process and genuine quality!&rdquo;
            </p>
            <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-slate-200/70">
              <div>
                <span className="font-bold text-slate-950 block">Rahul M., Lanco Hills</span>
                <span className="text-[11px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Doorstep Screen Repair
                </span>
              </div>
              <Link
                href="/reviews"
                className="text-xs font-bold bg-white border border-slate-200 text-slate-800 px-3 py-2 rounded-xl hover:bg-slate-100 transition shrink-0"
              >
                All Stories →
              </Link>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. LOCAL FAQS                                                     */}
        {/* ================================================================= */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg sm:text-2xl font-bold text-slate-950">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500">
              Doorstep coverage, late-night hours, and warranty details.
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              {
                q: "Which areas are covered under your 6 km doorstep pickup and delivery?",
                a: "We cover all neighborhoods within 6 km of our Shaikpet Main Road / Puppalaguda store, including Manikonda, Alkapur Township, Lanco Hills, OU Colony, Shaikpet, Tolichowki, Narsingi, Kokapet, Raidurg, Gachibowli, Film Nagar, Jubilee Hills, and Mehdipatnam.",
              },
              {
                q: "What are your store timings? Are you open late at night?",
                a: "Yes. Famous Mobiles is open daily from 10:00 AM to 1:00 AM at Opp Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda, allowing emergency late-night screen, battery, and charging repairs.",
              },
              {
                q: "How fast can my phone be repaired?",
                a: "Most screen, battery, and charging port replacements take 30 to 60 minutes (both walk-in and doorstep); complex motherboard or pickup jobs take 2 to 3 hours round-trip.",
              },
              {
                q: "Do you offer original screens and batteries?",
                a: "Yes. We provide upfront quotes for both Original/Service-Pack parts and budget-friendly compatible options with clear warranty terms.",
              },
              {
                q: "How does doorstep pickup work for gated communities like Lanco Hills or Alkapur Township?",
                a: "Upon slot confirmation via website or WhatsApp (+91 90637 86751), we share our rider's details immediately for MyGate, NoBrokerHood, or security gate approval.",
              },
            ].map((faq, i) => {
              const isOpen = openFaqIndex === i;
              return (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/70 transition"
                  >
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">{faq.q}</h3>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#F97316]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 text-xs text-slate-500 leading-relaxed border-t border-slate-100/80">
                      <p className="pt-2.5">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
