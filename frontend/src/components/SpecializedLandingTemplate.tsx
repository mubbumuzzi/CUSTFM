import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck, ArrowRight, MessageSquare, Phone, MapPin } from "lucide-react";
import { BUSINESS_INFO, NEIGHBORHOOD_LINKS } from "@/lib/businessInfo";

export interface SpecializedLandingConfig {
  slugPath: string;
  breadcrumbParent?: { label: string; href: string };
  badge: string;
  h1: string;
  intro: string;
  serviceType: string;
  turnaround: string;
  warranty: string;
  modelsTitle: string;
  models: string[];
  repairsTitle: string;
  repairs: { title: string; detail: string }[];
  faqs: { q: string; a: string }[];
  bookingBrandParam?: string;
}

export default function SpecializedLandingTemplate({
  config,
}: {
  config: SpecializedLandingConfig;
}) {
  const canonicalUrl = `${BUSINESS_INFO.url}${config.slugPath}`;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    name: config.h1,
    description: config.intro,
    serviceType: config.serviceType,
    url: canonicalUrl,
    provider: { "@id": BUSINESS_INFO.orgId },
    areaServed: [
      { "@type": "Place", name: "Hyderabad, Telangana" },
      { "@type": "Place", name: "Manikonda, Hyderabad" },
      { "@type": "Place", name: "Shaikpet, Hyderabad" },
      { "@type": "Place", name: "Gachibowli, Hyderabad" },
      { "@type": "Place", name: "Narsingi & Kokapet, Hyderabad" },
      { "@type": "Place", name: "Tolichowki, Hyderabad" },
    ],
  };

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: BUSINESS_INFO.url },
    ...(config.breadcrumbParent
      ? [
          {
            "@type": "ListItem",
            position: 2,
            name: config.breadcrumbParent.label,
            item: `${BUSINESS_INFO.url}${config.breadcrumbParent.href}`,
          },
        ]
      : []),
    {
      "@type": "ListItem",
      position: config.breadcrumbParent ? 3 : 2,
      name: config.h1,
      item: canonicalUrl,
    },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const bookHref = config.bookingBrandParam
    ? `/book-repair?brand=${encodeURIComponent(config.bookingBrandParam)}`
    : "/book-repair";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#767676]">
        <Link href="/" className="hover:text-[#121212] transition">
          Home
        </Link>
        {config.breadcrumbParent && (
          <>
            <span>/</span>
            <Link href={config.breadcrumbParent.href} className="hover:text-[#121212] transition">
              {config.breadcrumbParent.label}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-[#121212]">{config.h1}</span>
      </nav>

      {/* Hero Card */}
      <section className="bg-white rounded-2xl border border-[#EBEBEB] p-6 sm:p-8 space-y-5 shadow-card">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#F97316] bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#FFEDD5]">
          {config.badge}
        </span>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#121212]">
          {config.h1}
        </h1>

        <p className="text-sm sm:text-base text-[#555555] leading-relaxed">{config.intro}</p>

        <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 bg-[#F8F9FA] border border-[#EBEBEB] px-3 py-1.5 rounded-lg text-[#121212]">
            <Clock className="w-3.5 h-3.5 text-[#F97316]" />
            {config.turnaround}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            {config.warranty}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-[#F8F9FA] border border-[#EBEBEB] px-3 py-1.5 rounded-lg text-[#121212]">
            <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
            Open Daily {BUSINESS_INFO.hoursDisplay}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={bookHref}
            className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition"
          >
            <span>Book ₹0 Doorstep Visit</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={`${BUSINESS_INFO.whatsappBase}?text=${encodeURIComponent(
              `Hi Famous Mobiles, I need a quote for ${config.h1}.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-[#15803D] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp Quote</span>
          </a>
          <a
            href={`tel:${BUSINESS_INFO.phoneE164}`}
            className="inline-flex items-center gap-2 bg-[#121212] hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl transition"
          >
            <Phone className="w-4 h-4" />
            <span>{BUSINESS_INFO.phoneDisplay}</span>
          </a>
        </div>
      </section>

      {/* Supported Models / Coverage */}
      <section className="bg-white rounded-2xl border border-[#EBEBEB] p-6 sm:p-8 space-y-4 shadow-card">
        <h2 className="text-lg sm:text-xl font-bold text-[#121212]">{config.modelsTitle}</h2>
        <div className="flex flex-wrap gap-2">
          {config.models.map((model) => (
            <span
              key={model}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#F8F9FA] border border-[#EBEBEB] text-[#121212] px-3 py-1.5 rounded-lg"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              {model}
            </span>
          ))}
        </div>
      </section>

      {/* Repairs Breakdown */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#121212]">{config.repairsTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {config.repairs.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-[#EBEBEB] p-5 space-y-1.5 shadow-card"
            >
              <h3 className="text-sm sm:text-base font-bold text-[#121212]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white rounded-2xl border border-[#EBEBEB] p-6 sm:p-8 space-y-4 shadow-card">
        <h2 className="text-lg sm:text-xl font-bold text-[#121212]">Frequently Asked Questions</h2>
        <div className="space-y-4 divide-y divide-slate-100">
          {config.faqs.map((faq) => (
            <div key={faq.q} className="pt-4 first:pt-0 space-y-1">
              <h3 className="text-sm font-bold text-[#121212]">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Localities */}
      <section className="bg-[#F8F9FA] rounded-2xl border border-[#EBEBEB] p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-[#121212]">
          6 km Doorstep Service Areas from Shaikpet / Manikonda Hub
        </h2>
        <div className="flex flex-wrap gap-2">
          {NEIGHBORHOOD_LINKS.map((loc) => (
            <Link
              key={loc.href}
              href={loc.href}
              className="text-xs font-semibold text-[#121212] bg-white border border-[#EBEBEB] hover:border-[#F97316] px-3 py-1.5 rounded-lg transition"
            >
              {loc.shortName} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
