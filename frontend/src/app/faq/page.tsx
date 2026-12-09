import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Mobile Repair FAQs | Famous Mobiles Hyderabad" },
  description: "Common questions about doorstep mobile repair in Manikonda, Shaikpet & Gachibowli, Hyderabad. Pricing, warranty, parts quality, and turnaround times.",
  alternates: {
    canonical: "https://famousmobiles.com/faq",
  },
};

const FAQS = [
  {
    q: "Which areas are covered under your 6 km doorstep pickup and delivery?",
    a: "We cover all neighborhoods within 6 km of our Shaikpet Main Road / Puppalaguda store, including Manikonda, Alkapur Township, Lanco Hills, OU Colony, Shaikpet, Tolichowki, Narsingi, Kokapet, Raidurg, Gachibowli, Film Nagar, Jubilee Hills, and Mehdipatnam.",
  },
  {
    q: "What are your store timings? Are you open late at night?",
    a: "Yes. Famous Mobiles is open daily from 10:00 AM to 1:00 AM at Opp Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda, allowing emergency late-night screen, battery, and charging repairs.",
  },
  {
    q: "How does the 'First Home Visit is FREE' offer work?",
    a: "For all eligible new customers located within our 6 km service perimeter, our technician visits your doorstep for ₹0. If you decline the repair after diagnosis, you pay ₹0. Subsequent visits cost ₹69, which is 100% adjusted against your final repair bill if the repair proceeds.",
  },
  {
    q: "How fast can my phone be repaired?",
    a: "Most screen, battery, and charging port replacements take 30 to 60 minutes for walk-in customers and 2 to 3 hours round-trip for 6 km doorstep pickup orders.",
  },
  {
    q: "Do you offer original screens and batteries?",
    a: "Yes. We provide upfront quotes for both Original/Service-Pack parts and budget-friendly compatible options with clear warranty terms.",
  },
  {
    q: "How does doorstep pickup work for gated communities like Lanco Hills or Alkapur Township?",
    a: "Upon slot confirmation via website or WhatsApp (+91 9063786751), we share our rider's details immediately for MyGate, NoBrokerHood, or security gate approval.",
  },
  {
    q: "Do I need to give my phone passcode / PIN to the technician?",
    a: "Never! All repairs are performed in front of you. We test touch functionality, camera, and display without unlocking your private apps. Your personal photos, chats, and banking apps remain completely private.",
  },
  {
    q: "What warranty do you provide on replacement parts?",
    a: "Display panels carry up to 6 Months Warranty, while battery replacements carry an extended up to 8 Months Warranty. Charging ports and secondary board repairs carry 3 Months Warranty. If any covered defect arises, our technician revisits your doorstep to replace it free of charge.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="text-center space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F97316] bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#FFEDD5]">
          Clear Answers
        </span>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#121212]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-[#767676]">
          Everything you need to know about doorstep repair, pricing, and warranty policies.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((faq, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 space-y-2 shadow-card">
            <h2 className="text-sm font-bold text-[#121212] flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <span>{faq.q}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed pl-6">
              {faq.a}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#EBEBEB] rounded-2xl p-6 text-center space-y-3 shadow-card">
        <h3 className="text-base font-bold text-[#121212]">Have a specific repair question?</h3>
        <p className="text-xs text-[#767676]">Call our Manikonda workshop desk directly at +91 90637 86751 or claim your free doorstep inspection.</p>
        <Link
          href="/book-repair"
          className="inline-flex items-center gap-1.5 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs px-5 py-3 rounded-[10px] transition shadow-xs"
        >
          <span>Book Free Doorstep Visit →</span>
        </Link>
      </div>
    </div>
  );
}
