"use client";

import React, { useState, useEffect } from "react";
import {
  Smartphone,
  ChevronDown,
  ShieldCheck,
  Check,
  Plus,
  ArrowRight,
  MessageSquare,
  MapPin,
  Search,
  XCircle,
  Clock,
} from "lucide-react";
import { SERVICES_DATA, ServiceItem } from "@/data/servicesData";
import {
  DEVICE_CATALOG,
  BrandKey,
  PART_GRADES,
  PartGrade,
  formatDeviceLabel,
  searchDeviceModels,
} from "@/data/deviceCatalog";
import { BUSINESS_INFO } from "@/lib/businessInfo";
import { getStoredLocation } from "@/lib/gps";
import ModelPickerModal from "./ModelPickerModal";
import ServiceDetailsDrawer from "./ServiceDetailsDrawer";
import CheckoutSheetModal from "./CheckoutSheetModal";
import { Service3DIcon } from "./three/Service3DIcon";
import { useExpressBooking } from "@/hooks/useExpressBooking";
import { ExpressCheckoutFields } from "./ExpressCheckoutFields";

const CATEGORY_TABS = [
  { id: "all", label: "All" },
  { id: "display-replacement", label: "Screen" },
  { id: "battery-replacement", label: "Battery" },
  { id: "charging-port-repair", label: "Charging" },
  { id: "software-repair", label: "Software" },
  { id: "hardware-repair", label: "Mic & Cam" },
  { id: "water-damage-diagnosis", label: "Water" },
] as const;

export default function SplitPaneBookingBuilder() {
  const [modelInput, setModelInput] = useState<string>("");
  const [partGrade, setPartGrade] = useState<PartGrade>("OEM Service Pack");

  const [category, setCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cartSlugs, setCartSlugs] = useState<string[]>([]);

  const [activeDetailsService, setActiveDetailsService] = useState<ServiceItem | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);
  const [activeBrand, setActiveBrand] = useState<BrandKey>("apple");
  const express = useExpressBooking();

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem("fm_pending_device");
      if (pending) {
        const parsed = JSON.parse(pending) as { brandKey?: BrandKey; model?: string };
        if (parsed.model) {
          setModelInput(parsed.model);
        }
        sessionStorage.removeItem("fm_pending_device");
      }
    } catch {
      // ignore malformed storage
    }

    const handleHeaderSearch = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") {
        setSearchQuery(detail);
      }
    };
    const handleOpenSplitCheckout = () => {
      setIsCheckoutOpen(true);
    };
    const handleSelectDevice = (e: Event) => {
      const detail = (e as CustomEvent<{ brandKey: BrandKey; model: string }>).detail;
      if (detail?.model) {
        setModelInput(detail.model);
        setSearchQuery("");
        sessionStorage.removeItem("fm_pending_device");
      }
    };
    const handleSelectCategory = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail !== "all") {
        setCartSlugs((prev) => (prev.includes(detail) ? prev : [...prev, detail]));
        setSearchQuery("");
      }
    };

    window.addEventListener("fm_search_query", handleHeaderSearch);
    window.addEventListener("fm_open_split_checkout", handleOpenSplitCheckout);
    window.addEventListener("fm_select_device", handleSelectDevice);
    window.addEventListener("fm_select_category", handleSelectCategory);
    return () => {
      window.removeEventListener("fm_search_query", handleHeaderSearch);
      window.removeEventListener("fm_open_split_checkout", handleOpenSplitCheckout);
      window.removeEventListener("fm_select_device", handleSelectDevice);
      window.removeEventListener("fm_select_category", handleSelectCategory);
    };
  }, []);

  const deviceLabel = modelInput.trim() || "Phone Model Not Specified";

  const selectedServices = cartSlugs
    .map((slug) => SERVICES_DATA.find((s) => s.slug === slug))
    .filter((s): s is ServiceItem => Boolean(s));

  const servicesSummary =
    selectedServices.length > 0
      ? selectedServices.map((s) => s.title).join(", ")
      : "Free Doorstep Inspection";

  const handleInlineConfirm = () => {
    void express.submitBooking({
      brandModel: `${deviceLabel} (${partGrade})`,
      repairCategory: servicesSummary,
      partGrade,
    });
  };

  useEffect(() => {
    const titles = cartSlugs
      .map((slug) => SERVICES_DATA.find((s) => s.slug === slug)?.title)
      .filter((t): t is string => Boolean(t));
    window.dispatchEvent(
      new CustomEvent("fm_builder_context", {
        detail: {
          deviceLabel,
          partGrade,
          services: titles,
        },
      })
    );
  }, [deviceLabel, partGrade, cartSlugs]);

  const modelMatches = searchQuery.trim() ? searchDeviceModels(searchQuery, 4) : [];

  const filteredServices = SERVICES_DATA.filter((service) => {
    const matchesCat = category === "all" || service.slug === category;
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      service.title,
      service.shortDesc,
      service.tag,
      service.turnaround,
      ...service.symptoms,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });


  const handleToggleService = (slug: string) => {
    setCartSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const handleOpenWhatsApp = () => {
    const storedLoc = getStoredLocation();
    const locLabel = storedLoc?.locality || "Manikonda, Hyderabad";
    const serviceNames =
      selectedServices.length > 0
        ? selectedServices.map((s) => s.title).join(", ")
        : "Free Doorstep Inspection";
    const msg =
      `Hi Famous Mobiles (${BUSINESS_INFO.url}),\n` +
      `Device: ${deviceLabel} (${partGrade})\n` +
      `Services: ${serviceNames}\n` +
      `Locality: ${locLabel}\n` +
      `Requesting ₹0 First Home Visit & upfront quote.`;
    window.open(
      `${BUSINESS_INFO.whatsappBase}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <>
      {/* ================================================================= */}
      {/* 12-COLUMN SPLIT-PANE: URBAN COMPANY-STYLE ICON GRID + CART        */}
      {/* ================================================================= */}
      <div id="services-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start scroll-mt-20">
        {/* LEFT 7 COLUMNS: COMPACT 3x2 ICON TILE GRID */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                  What needs fixing?
                </h2>
                <p className="text-xs text-slate-500">
                  Tap one or more issues · ₹0 doorstep inspection
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                30–45 min fix
              </span>
            </div>

            {filteredServices.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  No repair services match &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCategory("all");
                  }}
                  className="text-xs font-bold text-[#C2410C] hover:underline cursor-pointer"
                >
                  Show all 6 repair services
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {filteredServices.map((service) => {
                const isAdded = cartSlugs.includes(service.slug);
                const shortLabelMap: Record<string, string> = {
                  "display-replacement": "Screen",
                  "battery-replacement": "Battery",
                  "charging-port-repair": "Charging",
                  "software-repair": "Software",
                  "hardware-repair": "Mic & Cam",
                  "water-damage-diagnosis": "Water (Lab)",
                };
                const shortLabel = shortLabelMap[service.slug] ?? service.title;
                return (
                  <button
                    key={service.slug}
                    type="button"
                    aria-pressed={isAdded}
                    onClick={() => handleToggleService(service.slug)}
                    className={`relative flex flex-col items-center justify-center text-center p-3 sm:p-4 rounded-2xl border transition cursor-pointer ${
                      isAdded
                        ? "border-[#F97316] bg-[#FFF7ED]/70 ring-1 ring-[#F97316]/30"
                        : "border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300"
                    }`}
                  >
                    {isAdded && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#F97316] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {!service.doorstepFeasible && !isAdded && (
                      <span className="absolute top-1.5 right-1.5 text-[9px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-full">
                        Lab Pickup
                      </span>
                    )}
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center mb-2">
                      <Service3DIcon slug={service.slug} size="sm" />
                    </div>
                    <span className="text-xs font-bold text-slate-900 leading-tight line-clamp-2">
                      {shortLabel}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5">
                      {service.turnaround}
                    </span>
                  </button>
                );
              })}
            </div>
            )}

            {/* Compact 1-line details strip for selected service */}
            {selectedServices.length > 0 && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <span className="font-bold text-slate-900">
                    {selectedServices[selectedServices.length - 1].title}
                  </span>
                  <span className="text-slate-500 mx-1.5">·</span>
                  <span className="text-emerald-700 font-semibold">
                    {selectedServices[selectedServices.length - 1].warranty}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveDetailsService(selectedServices[selectedServices.length - 1])
                  }
                  className="shrink-0 font-bold text-[#F97316] hover:underline cursor-pointer"
                >
                  View details
                </button>
              </div>
            )}
          </div>

          {/* Mobile Inline Summary Trigger (Opens 1-Step Bottom Sheet) */}
          <div className="lg:hidden p-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-950 truncate">
                {selectedServices.length > 0
                  ? `${selectedServices.length} selected · ₹0 First Visit`
                  : "₹0 Free Doorstep Inspection"}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {modelInput.trim() || "Doorstep Service"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="shrink-0 min-h-[42px] px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Book Free Visit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* RIGHT 5 COLUMNS: INLINE 1-SCREEN EXPRESS BOOKING CARD (DESKTOP) */}
        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <h2 className="font-bold text-base text-slate-950">
                  Instant Doorstep Booking
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {modelInput.trim() || "Doorstep Service · Pay after inspection"}
                </p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                ₹0 Visit
              </span>
            </div>

            {/* Selected Services + Compact Part Grade Switch */}
            <div className="space-y-2">
              {selectedServices.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-600">
                  Booking <strong>₹0 Doorstep Inspection</strong> (or add an issue on the left).
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedServices.map((item) => (
                    <span
                      key={item.slug}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-900"
                    >
                      <span className="truncate max-w-[165px]">{item.title}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleService(item.slug)}
                        aria-label={`Remove ${item.title}`}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Subtle inline Part Grade selector */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold text-slate-600">Part quality:</span>
                  <div className="inline-flex items-center gap-1">
                    {PART_GRADES.map((grade) => {
                      const active = partGrade === grade;
                      const label = grade === "OEM Service Pack" ? "OEM Pack" : "Premium Grade";
                      return (
                        <button
                          key={grade}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPartGrade(grade)}
                          className={`px-2 py-0.5 rounded font-bold transition cursor-pointer ${
                            active
                              ? "bg-slate-950 text-white"
                              : "text-slate-600 hover:text-slate-950"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 px-0.5">
                  {partGrade === "OEM Service Pack"
                    ? "Original factory-spec part · upfront quote before repair."
                    : "Tested budget-friendly grade · pay only after testing."}
                </p>
              </div>
            </div>

            {/* Inline Optional Phone Model Input */}
            <div className="relative flex items-center">
              <Smartphone className="w-3.5 h-3.5 text-[#F97316] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={modelInput}
                onChange={(e) => setModelInput(e.target.value)}
                placeholder="Phone model (optional, e.g. iPhone 15)"
                aria-label="Phone model (optional)"
                className="w-full h-10 pl-8 pr-20 rounded-xl border border-slate-200 bg-slate-50/70 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#F97316] transition"
              />
              <button
                type="button"
                onClick={() => setIsModelPickerOpen(true)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:border-[#F97316] hover:text-[#C2410C] transition cursor-pointer"
              >
                Browse
              </button>
            </div>

            {/* Inline Mobile-First Express Checkout (Zero Checkout Modals!) */}
            <ExpressCheckoutFields
              compact
              phoneInputId="desktopInlinePhone"
              addressInputId="desktopInlineAddress"
              mobileNumber={express.mobileNumber}
              onMobileChange={express.setMobileNumber}
              address={express.address}
              onAddressChange={express.setAddress}
              detectingGps={express.detectingGps}
              onDetectGps={express.handleUseGps}
              slots={express.slots}
              selectedSlot={express.selectedSlot}
              onSelectSlot={express.setSelectedSlot}
              mygateRequested={express.mygateRequested}
              onToggleMygate={express.setMygateRequested}
              errorMsg={express.errorMsg}
              submitting={express.submitting}
              onSubmit={handleInlineConfirm}
              submitLabel="Book ₹0 Doorstep Visit"
            />

            <p className="text-[11px] text-slate-600 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-2.5 py-1.5">
              <strong className="text-emerald-800">₹0 First Visit</strong> · Pay via UPI or cash only after testing.
            </p>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600">
              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="inline-flex items-center gap-1 font-bold text-[#15803D] hover:underline cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Quote</span>
              </button>
              <div className="inline-flex items-center gap-2">
                <span
                  title="Repairs done live in front of you without unlocking your phone"
                  className="inline-flex items-center gap-1 font-semibold text-slate-600"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Zero Passcode</span>
                </span>
                <a
                  href={BUSINESS_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-slate-600 hover:text-[#C2410C] underline"
                >
                  Shaikpet Hub
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Modals & Drawers */}

      <ServiceDetailsDrawer
        service={activeDetailsService}
        deviceLabel={deviceLabel}
        partGrade={partGrade}
        isAdded={
          activeDetailsService ? cartSlugs.includes(activeDetailsService.slug) : false
        }
        onClose={() => setActiveDetailsService(null)}
        onToggleService={handleToggleService}
        onWhatsApp={handleOpenWhatsApp}
      />

      <CheckoutSheetModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        deviceLabel={deviceLabel}
        partGrade={partGrade}
        selectedServiceTitles={selectedServices.map((s) => s.title)}
      />

      <ModelPickerModal
        isOpen={isModelPickerOpen}
        onClose={() => setIsModelPickerOpen(false)}
        activeBrand={activeBrand}
        selectedModel={modelInput}
        isCustomModel={false}
        onSelectModel={(model, brand) => {
          setActiveBrand(brand);
          setModelInput(model);
          setIsModelPickerOpen(false);
        }}
      />
    </>
  );
}
