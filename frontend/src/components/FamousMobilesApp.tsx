"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Smartphone,
  BatteryCharging,
  Zap,
  Camera,
  Cpu,
  Droplets,
  Check,
  ChevronDown,
  Phone,
  MessageCircle,
  MapPin,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
  AlertTriangle,
  Star,
} from "lucide-react";
import { BUSINESS_INFO } from "@/lib/businessInfo";
import {
  approveBookingQuote,
  fetchBookingStatus,
  lookupBookingsByMobile,
  submitBookingEnquiry,
} from "@/lib/api";
import {
  AREAS,
  BRANDS,
  FAQ_ITEMS,
  ISSUES,
  STAGES,
  TECHNICIANS,
  TIME_SLOTS,
  getShopOpenStatus,
  mapBackendStatusToStage,
  maskPhoneNumber,
  type BrandName,
  type IssueId,
  type JobRecord,
} from "@/data/doorstepFlowData";

const PHONE_TEL = `tel:${BUSINESS_INFO.phoneE164}`;
const WA_BASE = BUSINESS_INFO.whatsappBase;

function IssueIcon({ id }: { id: IssueId }) {
  const cls = "w-5 h-5 text-[#f97316] shrink-0";
  switch (id) {
    case "screen":
      return <Smartphone className={cls} aria-hidden="true" />;
    case "battery":
      return <BatteryCharging className={cls} aria-hidden="true" />;
    case "charging":
      return <Zap className={cls} aria-hidden="true" />;
    case "camera-audio":
      return <Camera className={cls} aria-hidden="true" />;
    case "software":
      return <Cpu className={cls} aria-hidden="true" />;
    case "water":
      return <Droplets className={cls} aria-hidden="true" />;
  }
}

export default function FamousMobilesApp() {
  // Live IST open/closed status
  const [openStatus, setOpenStatus] = useState<{ isOpen: boolean; label: string }>({
    isOpen: true,
    label: "Open now · till 1 AM",
  });

  useEffect(() => {
    setOpenStatus(getShopOpenStatus());
    const id = window.setInterval(() => setOpenStatus(getShopOpenStatus()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Live jobs loaded from customer bookings & backend lookups (no sample data)
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  // Wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedBrand, setSelectedBrand] = useState<BrandName | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<IssueId | null>(null);
  const [partChoice, setPartChoice] = useState<"Original part" | "Budget part">(
    "Original part"
  );
  const [selectedArea, setSelectedArea] = useState(AREAS[0].name);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[0]);
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [flatInput, setFlatInput] = useState("");
  const [confirmedJob, setConfirmedJob] = useState<JobRecord | null>(null);
  const [confirmedWaUrl, setConfirmedWaUrl] = useState<string>("");

  // Track section state
  const [trackInput, setTrackInput] = useState("");
  const [trackedId, setTrackedId] = useState<string | null>(null);
  const [trackNotFound, setTrackNotFound] = useState<string | null>(null);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Owner dashboard controls
  const [controls, setControls] = useState({
    acceptingBookings: true,
    freeFirstVisit: true,
    lateNightSlots: true,
    whatsappAlerts: true,
  });

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedIssue = useMemo(
    () => ISSUES.find((i) => i.id === selectedIssueId) ?? null,
    [selectedIssueId]
  );

  const areaObj = useMemo(
    () => AREAS.find((a) => a.name === selectedArea) ?? AREAS[0],
    [selectedArea]
  );

  const trackedJob = useMemo(() => {
    if (!trackedId) return null;
    return jobs.find((j) => j.id.toUpperCase() === trackedId.toUpperCase()) ?? null;
  }, [jobs, trackedId]);

  const handleStepClick = (target: 1 | 2 | 3) => {
    if (confirmedJob) {
      setConfirmedJob(null);
    }
    if (target === 1) {
      setStep(1);
      return;
    }
    if (target === 2) {
      if (!selectedBrand) {
        showToast("First tap your phone brand");
        return;
      }
      setStep(2);
      return;
    }
    if (target === 3) {
      if (!selectedBrand) {
        showToast("First tap your phone brand");
        return;
      }
      if (!selectedIssueId) {
        showToast("Tap what's wrong with your phone");
        return;
      }
      setStep(3);
    }
  };

  const handleBrandTap = (brand: BrandName) => {
    setSelectedBrand(brand);
    setConfirmedJob(null);
    setStep(2);
  };

  const handleIssueTap = (issueId: IssueId) => {
    setSelectedIssueId(issueId);
    setConfirmedJob(null);
    setStep(3);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrand) {
      showToast("First tap your phone brand");
      setStep(1);
      return;
    }
    if (!selectedIssue) {
      showToast("Tap what's wrong with your phone");
      setStep(2);
      return;
    }
    const digits = phoneInput.replace(/\D/g, "");
    if (digits.length !== 10) {
      setPhoneError("Please enter a correct 10-digit mobile number.");
      return;
    }
    setPhoneError("");
    setIsSubmitting(true);

    const brandModelValue = modelInput.trim()
      ? `${selectedBrand} ${modelInput.trim()}`
      : selectedBrand;

    const fullAddress = flatInput.trim()
      ? `${flatInput.trim()}, ${selectedArea}`
      : selectedArea;

    let bookingId = "";
    let backendStage = 0;
    let handshakeOtp: string | null = null;

    try {
      const apiRes = await submitBookingEnquiry({
        mobileNumber: digits,
        customerName: nameInput.trim() || "Customer",
        brandModel: brandModelValue,
        repairCategory: selectedIssue.title,
        issueDescription: `Part preference: ${partChoice}${
          modelInput.trim() ? ` | Model: ${modelInput.trim()}` : ""
        }`,
        address: fullAddress,
        landmark: selectedArea,
        preferredTime: selectedTime,
      });
      bookingId = apiRes.bookingId;
      backendStage = mapBackendStatusToStage(apiRes.status);
      handshakeOtp = apiRes.handshakeOtp || null;
    } catch {
      bookingId = `FM-${Date.now().toString().slice(-4)}`;
    } finally {
      setIsSubmitting(false);
    }

    const assignedTech =
      selectedIssue.id === "battery" || selectedIssue.id === "charging"
        ? "imran"
        : selectedIssue.id === "software" || selectedIssue.id === "camera-audio"
        ? "sandeep"
        : "arif";

    const newJob: JobRecord = {
      id: bookingId,
      customerName: nameInput.trim() || "Customer",
      phoneMasked: maskPhoneNumber(digits),
      phoneFull: digits,
      brand: selectedBrand,
      issueId: selectedIssue.id,
      issueTitle: selectedIssue.title,
      partType: partChoice,
      warranty: selectedIssue.warranty,
      area: selectedArea,
      slot: selectedTime,
      addressNote: flatInput.trim() || undefined,
      stage: backendStage,
      technicianId: assignedTech,
      handshakeOtp,
      ownerModel: brandModelValue,
      ownerPrice: null,
    };

    const bundledLines = [
      `New Doorstep Repair Booking — ${bookingId}`,
      `Name: ${nameInput.trim() || "Not provided"}`,
      `Mobile: ${digits}`,
      `Phone: ${brandModelValue}`,
      `Problem: ${selectedIssue.title}`,
      `Part: ${partChoice}`,
      `Area: ${selectedArea} (ETA: ${areaObj.eta})`,
      `Time: ${selectedTime}`,
      flatInput.trim() ? `Society / Flat: ${flatInput.trim()}` : null,
      ``,
      `Please confirm the exact price before starting.`,
    ].filter((line): line is string => line !== null);

    const waUrl = `${WA_BASE}?text=${encodeURIComponent(bundledLines.join("\n"))}`;

    setJobs((prev) => [newJob, ...prev.filter((j) => j.id !== bookingId)]);
    setConfirmedWaUrl(waUrl);
    setConfirmedJob(newJob);

    // Open bundled WhatsApp message draft to 9063786751
    if (typeof window !== "undefined") {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
    showToast("Booking saved & sent to owner — opening WhatsApp");
  };

  const handleBookAnother = () => {
    setConfirmedJob(null);
    setConfirmedWaUrl("");
    setSelectedBrand(null);
    setSelectedIssueId(null);
    setPartChoice("Original part");
    setPhoneInput("");
    setPhoneError("");
    setNameInput("");
    setModelInput("");
    setFlatInput("");
    setStep(1);
  };

  const mapApiToJobRecord = (item: {
    bookingId: string;
    customerName?: string;
    mobileNumber: string;
    brandModel?: string;
    repairCategory?: string;
    address?: string;
    statusCode?: string;
    technicianName?: string | null;
    handshakeOtp?: string | null;
    quoteAmount?: number | null;
    quoteApproved?: boolean;
  }): JobRecord => {
    const matchedIssue =
      ISSUES.find(
        (i) =>
          item.repairCategory &&
          item.repairCategory.toLowerCase().includes(i.title.split(" ")[0].toLowerCase())
      ) ?? ISSUES[0];
    const matchedTech =
      TECHNICIANS.find(
        (t) =>
          item.technicianName &&
          item.technicianName.toLowerCase().includes(t.name.split(" ")[0].toLowerCase())
      ) ?? TECHNICIANS[0];
    const matchedBrand =
      BRANDS.find(
        (b) =>
          item.brandModel &&
          item.brandModel.toLowerCase().includes(b.split(" ")[0].toLowerCase())
      ) ?? "Apple";

    return {
      id: item.bookingId,
      customerName: item.customerName || "Customer",
      phoneMasked: maskPhoneNumber(item.mobileNumber || ""),
      phoneFull: (item.mobileNumber || "").replace(/\D/g, "").slice(-10),
      brand: matchedBrand,
      issueId: matchedIssue.id,
      issueTitle: item.repairCategory || matchedIssue.title,
      partType: "Original part",
      warranty: matchedIssue.warranty,
      area: item.address || "Manikonda",
      slot: "Doorstep visit",
      stage: mapBackendStatusToStage(item.statusCode),
      technicianId: matchedTech.id,
      handshakeOtp: item.handshakeOtp || null,
      quoteAmount: item.quoteAmount ?? null,
      quoteApproved: Boolean(item.quoteApproved),
    };
  };

  const handleTrackSearch = async (rawId?: string) => {
    const raw = (rawId ?? trackInput).trim();
    if (!raw) return;
    const upper = raw.toUpperCase();
    const digitsOnly = raw.replace(/\D/g, "");
    const normalizedPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith("91")
        ? digitsOnly.slice(2)
        : digitsOnly;

    setTrackInput(raw);
    setIsTracking(true);
    setTrackNotFound(null);

    try {
      if (normalizedPhone.length === 10) {
        const list = await lookupBookingsByMobile(normalizedPhone);
        if (list.length > 0) {
          const latest = mapApiToJobRecord(list[0]);
          setJobs((prev) => [latest, ...prev.filter((j) => j.id !== latest.id)]);
          setTrackedId(latest.id);
          return;
        }
      } else {
        const status = await fetchBookingStatus(upper);
        if (status) {
          const mapped = mapApiToJobRecord(status);
          setJobs((prev) => [mapped, ...prev.filter((j) => j.id !== mapped.id)]);
          setTrackedId(mapped.id);
          return;
        }
      }
    } catch {
      // Fall through to local check
    } finally {
      setIsTracking(false);
    }

    const localFound =
      normalizedPhone.length === 10
        ? jobs.find((j) => j.phoneFull === normalizedPhone)
        : jobs.find((j) => j.id.toUpperCase() === upper);

    if (localFound) {
      setTrackedId(localFound.id);
      setTrackNotFound(null);
    } else {
      setTrackedId(null);
      setTrackNotFound(raw);
    }
  };

  const handleTrackFromConfirmation = (jobId: string) => {
    setTrackInput(jobId);
    setTrackedId(jobId);
    setTrackNotFound(null);
    const el = document.getElementById("track-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleAdvanceJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId) return j;
        const nextStage = Math.min(4, j.stage + 1);
        return { ...j, stage: nextStage };
      })
    );
    showToast(`${jobId} stage updated`);
  };

  const handleToggleControl = (key: keyof typeof controls, label: string) => {
    setControls((prev) => {
      const nextVal = !prev[key];
      showToast(`${label}: ${nextVal ? "ON" : "OFF"}`);
      return { ...prev, [key]: nextVal };
    });
  };

  const whatsappStep3Url = useMemo(() => {
    const modelLine = modelInput.trim() ? `\nModel: ${modelInput.trim()}` : "";
    const text = `Hi Famous Mobiles, I want to book a free doorstep visit.\nBrand: ${
      selectedBrand ?? ""
    }${modelLine}\nProblem: ${selectedIssue?.title ?? ""}\nPart: ${partChoice}\nArea: ${selectedArea}\nTime: ${selectedTime}\nPlease confirm the price before starting.`;
    return `${WA_BASE}?text=${encodeURIComponent(text)}`;
  }, [selectedBrand, modelInput, selectedIssue, partChoice, selectedArea, selectedTime]);

  // =========================================================================
  // CUSTOMER VIEW (Single page matching the 3 screenshots + shop pic/location)
  // =========================================================================
  return (
    <div className="min-h-[100dvh] fm-bg pb-[calc(88px+env(safe-area-inset-bottom))] md:pb-0">
      {/* 1. STICKY HEADER */}
      <header className="sticky top-0 z-40 border-b fm-border bg-[var(--fm-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0b1220] border border-[#243349] flex items-center justify-center shrink-0">
              <span className="font-extrabold text-sm tracking-tight text-[#f59e0b]">
                FM
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold leading-tight truncate">
                Famous Mobiles
              </p>
              <p className="hidden sm:block text-xs fm-muted leading-tight truncate">
                Doorstep repair · Manikonda
              </p>
            </div>
          </a>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`hidden sm:inline-flex h-[44px] items-center gap-2 px-4 rounded-[14px] text-xs font-bold border whitespace-nowrap ${
                openStatus.isOpen
                  ? "bg-[#15803d]/15 text-[#1faa55] border-[#15803d]/35"
                  : "bg-[#f59e0b]/15 text-[#d97706] border-[#f59e0b]/35"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  openStatus.isOpen ? "bg-[#1faa55]" : "bg-[#f59e0b]"
                }`}
              />
              {openStatus.label}
            </span>

            <a
              href={PHONE_TEL}
              className="h-[44px] px-3 sm:px-4 rounded-[14px] bg-[#0b1220] hover:bg-[#1e293b] text-white border border-[#243349] text-sm font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap"
            >
              <Phone className="w-4 h-4 sm:hidden" aria-hidden="true" />
              <span>Call us</span>
            </a>
          </div>
        </div>
      </header>

      <div id="top" className="max-w-[1120px] mx-auto px-4 sm:px-6 scroll-mt-[84px]">
        {/* 2. HERO + BOOKING WIZARD */}
        <section className="pt-8 pb-12 sm:pt-12 lg:pt-16 lg:pb-[72px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start lg:items-center">
            {/* Hero copy + Mobile wizard ordering */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5 order-1">
              <p className="text-xs sm:text-sm font-extrabold tracking-wide uppercase text-[#f97316]">
                Manikonda · Repair at your home
              </p>

              <h1 className="text-[30px] min-[361px]:text-[34px] sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-balance">
                Phone broken? We fix it at your door in{" "}
                <span className="text-[#f97316]">30 minutes.</span>
              </h1>

              <p className="text-[15px] sm:text-base fm-muted leading-relaxed max-w-[540px]">
                Answer 2 questions and book a{" "}
                <strong className="fm-ink font-bold">free visit</strong>. We tell
                you the exact price before starting — no advance, no passcode, pay
                only after you test the phone.
              </p>

              <p className="text-sm font-semibold flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span className="text-[#f59e0b] tracking-tight" aria-hidden="true">
                    ★★★★★
                  </span>
                  <strong className="fm-ink">4.9</strong>
                </span>
                <span className="fm-muted">
                  · 1,000+ Google reviews · 10,000+ phones repaired
                </span>
              </p>

              {/* Desktop-only trust ticks + balanced illustration */}
              <div className="hidden lg:block space-y-5 pt-1">
                <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
                  {[
                    {
                      title: "Free first visit",
                      sub: "Even if you say no after checking",
                    },
                    {
                      title: "Pay after testing",
                      sub: "UPI, cash or card",
                    },
                    {
                      title: "No passcode needed",
                      sub: "Repair happens in front of you",
                    },
                    {
                      title: "Open till 1 AM",
                      sub: "Every day, within 6 km",
                    },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#15803d]/20 text-[#1faa55] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold leading-snug">{item.title}</p>
                        <p className="text-xs fm-muted leading-snug">{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="relative h-[220px] xl:h-[240px] w-full overflow-hidden rounded-[20px] border fm-border bg-[var(--fm-surface)]">
                  <Image
                    src="/images/hero-doorstep-illustration.jpg"
                    alt="Famous Mobiles technician repairing a phone at a sunlit apartment doorstep in Manikonda"
                    fill
                    sizes="(max-width: 1024px) 100vw, 540px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>

            {/* Booking Wizard Card (vertically aligned with hero on desktop) */}
            <div className="lg:col-span-6 order-2 w-full min-w-0">
              <div className="rounded-[20px] border fm-surface px-[18px] py-5 sm:p-7">
                {confirmedJob ? (
                  /* CONFIRMATION VIEW */
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#15803d] text-white flex items-center justify-center shrink-0">
                        <Check className="w-7 h-7 stroke-[2.5]" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold leading-tight">
                          Booked! Your visit is free.
                        </h2>
                        <p className="text-sm font-bold text-[#f97316] mt-0.5">
                          Booking ID: {confirmedJob.id}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-[14px] border fm-border fm-surface-2 p-4 text-sm space-y-1">
                      <p className="font-bold">
                        {confirmedJob.brand}
                        {modelInput.trim() ? ` (${modelInput.trim()})` : ""} ·{" "}
                        {confirmedJob.issueTitle} · {confirmedJob.partType}
                      </p>
                      <p className="fm-muted">
                        {confirmedJob.area} · {confirmedJob.slot}
                      </p>
                      <p className="text-[#1faa55] font-semibold">
                        Exact price confirmed before we start.
                      </p>
                      {confirmedJob.handshakeOtp && (
                        <p className="text-xs sm:text-sm font-bold pt-2 border-t fm-border mt-2">
                          Completion PIN:{" "}
                          <span className="text-[#f97316] tracking-widest font-extrabold">
                            {confirmedJob.handshakeOtp}
                          </span>{" "}
                          <span className="fm-muted font-normal">
                            (share only after testing your phone)
                          </span>
                        </p>
                      )}
                    </div>

                    <ol className="space-y-3 text-sm">
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#f97316] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          1
                        </span>
                        <span className="fm-muted">
                          We call you in 2 minutes to confirm and share technician
                          name/number for gate approval.
                        </span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#f97316] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          2
                        </span>
                        <span className="fm-muted">
                          Technician repairs at your door in front of you, no
                          passcode.
                        </span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#f97316] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          3
                        </span>
                        <span className="fm-muted">
                          You test, then pay; warranty stays on your mobile number.
                        </span>
                      </li>
                    </ol>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleTrackFromConfirmation(confirmedJob.id)}
                        className="min-h-[52px] rounded-[14px] bg-[#0b1220] hover:bg-[#1e293b] text-white border border-[#243349] text-sm font-bold transition cursor-pointer"
                      >
                        Track my repair
                      </button>
                      <a
                        href={
                          confirmedWaUrl ||
                          `${WA_BASE}?text=${encodeURIComponent(
                            `Hi Famous Mobiles, confirming my booking ${confirmedJob.id} (${confirmedJob.brand}${
                              modelInput.trim() ? ` ${modelInput.trim()}` : ""
                            } · ${confirmedJob.issueTitle} · ${confirmedJob.partType}) in ${confirmedJob.area}. Please confirm the price before starting.`
                          )}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[52px] rounded-[14px] bg-[#15803d] hover:bg-[#1faa55] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Confirm on WhatsApp</span>
                      </a>
                    </div>

                    <p className="text-xs fm-muted text-center">
                      If WhatsApp didn&apos;t open automatically, tap{" "}
                      <strong className="fm-ink">Confirm on WhatsApp</strong> above to send your bundled booking to +91 90637 86751.
                    </p>

                    <button
                      type="button"
                      onClick={handleBookAnother}
                      className="w-full min-h-[44px] text-sm font-bold fm-muted hover:text-[#f97316] underline cursor-pointer"
                    >
                      Book another repair
                    </button>
                  </div>
                ) : (
                  /* 3-STEP WIZARD */
                  <div className="space-y-5">
                    {/* Progress Row (equal-width connectors) */}
                    <div
                      className="flex items-center w-full gap-1.5 sm:gap-2.5"
                      role="tablist"
                      aria-label="Booking steps"
                    >
                      {[
                        { num: 1 as const, label: "Phone" },
                        { num: 2 as const, label: "Problem" },
                        { num: 3 as const, label: "Book" },
                      ].map((s, idx) => {
                        const isActive = step === s.num;
                        const isDone =
                          (s.num === 1 && Boolean(selectedBrand)) ||
                          (s.num === 2 && Boolean(selectedIssueId));
                        return (
                          <React.Fragment key={s.num}>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => handleStepClick(s.num)}
                              className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                            >
                              <span
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition shrink-0 ${
                                  isActive
                                    ? "bg-[#f97316] text-white"
                                    : isDone
                                    ? "bg-[#15803d] text-white"
                                    : "border fm-border fm-muted"
                                }`}
                              >
                                {isDone && !isActive ? (
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                ) : (
                                  s.num
                                )}
                              </span>
                              <span className={isActive ? "fm-ink" : "fm-muted"}>
                                {s.label}
                              </span>
                            </button>
                            {idx < 2 && (
                              <span
                                aria-hidden="true"
                                className="flex-1 min-w-[12px] h-px bg-[var(--fm-border)]"
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Selection Chips with [Change] links */}
                    {(selectedBrand || selectedIssue) && (
                      <div className="flex flex-wrap gap-2">
                        {selectedBrand && (
                          <span className="inline-flex items-center gap-2 rounded-full border fm-border fm-surface-2 px-3 py-1.5 text-xs font-bold">
                            <span>{selectedBrand}</span>
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="text-[#f97316] hover:underline cursor-pointer"
                            >
                              Change
                            </button>
                          </span>
                        )}
                        {selectedIssue && (
                          <span className="inline-flex items-center gap-2 rounded-full border fm-border fm-surface-2 px-3 py-1.5 text-xs font-bold">
                            <span>{selectedIssue.title}</span>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="text-[#f97316] hover:underline cursor-pointer"
                            >
                              Change
                            </button>
                          </span>
                        )}
                      </div>
                    )}

                    {/* STEP 1 — BRAND */}
                    {step === 1 && (
                      <div className="space-y-4">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            Which phone do you have?
                          </h2>
                          <p className="text-sm fm-muted mt-1">
                            Just tap your brand. That&apos;s it.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                          {BRANDS.map((brand) => {
                            const active = selectedBrand === brand;
                            return (
                              <button
                                key={brand}
                                type="button"
                                onClick={() => handleBrandTap(brand)}
                                className={`min-h-[48px] w-full px-2.5 sm:px-3 rounded-full border text-[13px] min-[361px]:text-sm font-bold transition cursor-pointer flex items-center justify-center text-center leading-tight ${
                                  active
                                    ? "bg-[#f97316] border-[#f97316] text-white"
                                    : "fm-border fm-surface-2 hover:border-[#f97316] hover:text-[#f97316]"
                                }`}
                              >
                                {brand}
                              </button>
                            );
                          })}
                        </div>

                        <p className="text-sm fm-muted pt-1">
                          Don&apos;t see your phone?{" "}
                          <a
                            href={`${WA_BASE}?text=${encodeURIComponent(
                              "Hi Famous Mobiles, my phone brand is "
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-[#1faa55] hover:underline"
                          >
                            Ask on WhatsApp →
                          </a>
                        </p>
                      </div>
                    )}

                    {/* STEP 2 — PROBLEM */}
                    {step === 2 && (
                      <div className="space-y-4">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            What&apos;s wrong with it?
                          </h2>
                          <p className="text-sm fm-muted mt-1">
                            Tap what&apos;s wrong. We confirm the exact price
                            before starting any work.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                          {ISSUES.map((issue) => {
                            const active = selectedIssueId === issue.id;
                            return (
                              <button
                                key={issue.id}
                                type="button"
                                onClick={() => handleIssueTap(issue.id)}
                                className={`min-h-[88px] rounded-[16px] border p-3 sm:p-4 text-left flex flex-col gap-1.5 transition cursor-pointer min-w-0 ${
                                  active
                                    ? "border-[#f97316] bg-[#f97316]/10"
                                    : "fm-border fm-surface-2 hover:border-[#f97316]"
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0">
                                  <IssueIcon id={issue.id} />
                                  <span className="text-[13px] sm:text-sm font-extrabold leading-tight">
                                    {issue.title}
                                  </span>
                                </div>
                                <p className="text-xs fm-muted leading-snug">
                                  {issue.symptom}
                                </p>
                                <p className="text-xs font-bold text-[#1faa55] mt-auto pt-1 leading-snug">
                                  {issue.timeWarranty}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="min-h-[44px] font-bold fm-muted hover:text-[#f97316] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                            <span>Change phone</span>
                          </button>
                          <a
                            href={PHONE_TEL}
                            className="min-h-[44px] font-bold text-[#f97316] hover:underline inline-flex items-center"
                          >
                            Not sure? Call us, we&apos;ll check free
                          </a>
                        </div>
                      </div>
                    )}

                    {/* STEP 3 — BOOK */}
                    {step === 3 && selectedBrand && selectedIssue && (
                      <form onSubmit={handleBookingSubmit} className="space-y-4">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                            Book your free visit
                          </h2>
                          <p className="text-sm fm-muted mt-1">
                            We check your phone first and tell you the exact price
                            before starting. You can say no — the visit is still
                            free.
                          </p>
                        </div>

                        {/* Navy Summary Box */}
                        <div className="rounded-[16px] bg-[#0b1220] border border-[#243349] text-white p-4 space-y-1">
                          <p className="text-xs text-[#9db0c4] font-semibold">
                            {selectedBrand} · {selectedIssue.title} ·{" "}
                            {selectedIssue.time}
                          </p>
                          <p className="text-lg font-extrabold">
                            Price confirmed before we start
                          </p>
                          <p className="text-xs text-[#9db0c4]">
                            Free doorstep visit · No advance · Pay only after testing
                          </p>
                        </div>

                        {/* Choose Your Part */}
                        <div className="space-y-2">
                          <p className="text-xs font-extrabold tracking-wider uppercase fm-muted">
                            Choose your part
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setPartChoice("Original part")}
                              className={`rounded-[14px] border p-3.5 text-left space-y-1 transition cursor-pointer ${
                                partChoice === "Original part"
                                  ? "border-[#f97316] bg-[#f97316]/10"
                                  : "fm-border fm-surface-2"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold">
                                  Original part
                                </span>
                                <span className="text-[10px] font-extrabold uppercase bg-[#15803d] text-white px-2 py-0.5 rounded-full">
                                  Recommended
                                </span>
                              </div>
                              <p className="text-xs fm-muted leading-snug">
                                Original-spec quality. Face ID / True Tone safe.
                              </p>
                              <p className="text-xs font-bold text-[#1faa55]">
                                {selectedIssue.warranty}
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPartChoice("Budget part")}
                              className={`rounded-[14px] border p-3.5 text-left space-y-1 transition cursor-pointer ${
                                partChoice === "Budget part"
                                  ? "border-[#f97316] bg-[#f97316]/10"
                                  : "fm-border fm-surface-2"
                              }`}
                            >
                              <span className="text-sm font-extrabold block">
                                Budget part
                              </span>
                              <p className="text-xs fm-muted leading-snug">
                                Good compatible part. Shorter warranty, confirmed
                                with the price before we start.
                              </p>
                            </button>
                          </div>
                        </div>

                        {/* Area + Time */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1 block">
                            <span className="text-xs font-bold fm-muted">Area</span>
                            <select
                              value={selectedArea}
                              onChange={(e) => setSelectedArea(e.target.value)}
                              className="w-full min-h-[48px] rounded-[12px] border fm-border fm-surface-2 px-3 text-[16px] font-semibold"
                            >
                              {AREAS.map((a) => (
                                <option key={a.name} value={a.name}>
                                  {a.name} ({a.distance})
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="space-y-1 block">
                            <span className="text-xs font-bold fm-muted">Time</span>
                            <select
                              value={selectedTime}
                              onChange={(e) => setSelectedTime(e.target.value)}
                              className="w-full min-h-[48px] rounded-[12px] border fm-border fm-surface-2 px-3 text-[16px] font-semibold"
                            >
                              {TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <p className="text-sm font-bold text-[#1faa55]">
                          ✓ Technician can reach {areaObj.name} in {areaObj.eta}.
                        </p>

                        {/* Contact Fields */}
                        <div className="space-y-3">
                          <label className="space-y-1 block">
                            <span className="text-xs font-bold">
                              Your mobile number{" "}
                              <span className="text-[#f97316]">*</span>
                            </span>
                            <input
                              type="tel"
                              inputMode="numeric"
                              maxLength={10}
                              placeholder="10-digit mobile number"
                              value={phoneInput}
                              onChange={(e) => {
                                const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                                setPhoneInput(v);
                                if (phoneError) setPhoneError("");
                              }}
                              className={`w-full min-h-[50px] rounded-[12px] border fm-surface-2 px-3.5 text-[16px] font-semibold ${
                                phoneError
                                  ? "border-[#dc2626]"
                                  : "fm-border"
                              }`}
                            />
                            {phoneError && (
                              <span className="text-xs font-bold text-[#ef4444] block pt-0.5">
                                {phoneError}
                              </span>
                            )}
                          </label>

                          <label className="space-y-1 block">
                            <span className="text-xs font-bold fm-muted">
                              Model number (optional)
                            </span>
                            <input
                              type="text"
                              autoComplete="off"
                              placeholder="Type model if you know, or leave blank"
                              value={modelInput}
                              onChange={(e) => setModelInput(e.target.value)}
                              className="w-full min-h-[48px] rounded-[12px] border fm-border fm-surface-2 px-3.5 text-[16px]"
                            />
                          </label>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="space-y-1 block">
                              <span className="text-xs font-bold fm-muted">
                                Name (optional)
                              </span>
                              <input
                                type="text"
                                placeholder="Your name"
                                value={nameInput}
                                onChange={(e) => setNameInput(e.target.value)}
                                className="w-full min-h-[48px] rounded-[12px] border fm-border fm-surface-2 px-3.5 text-[16px]"
                              />
                            </label>
                            <label className="space-y-1 block">
                              <span className="text-xs font-bold fm-muted">
                                Society / flat (optional)
                              </span>
                              <input
                                type="text"
                                placeholder="Lanco Hills, T4-1203"
                                value={flatInput}
                                onChange={(e) => setFlatInput(e.target.value)}
                                className="w-full min-h-[48px] rounded-[12px] border fm-border fm-surface-2 px-3.5 text-[16px]"
                              />
                            </label>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full min-h-[52px] rounded-[14px] bg-[#f97316] hover:bg-[#ea580c] text-white text-base font-extrabold transition cursor-pointer disabled:opacity-60"
                        >
                          {isSubmitting ? "Booking…" : "Book my free visit →"}
                        </button>

                        <a
                          href={whatsappStep3Url}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-[#1faa55] hover:underline"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Or send these details on WhatsApp</span>
                        </a>

                        <p className="text-xs fm-muted text-center leading-relaxed">
                          We share technician details for MyGate / NoBrokerHood
                          approval. Nothing is charged until you approve the price
                          and test the repair.
                        </p>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile-only trust list (after wizard card!) */}
            <div className="lg:hidden order-3 grid grid-cols-1 min-[361px]:grid-cols-2 gap-3.5 pt-1">
              {[
                {
                  title: "Free first visit",
                  sub: "Even if you say no after checking",
                },
                {
                  title: "Pay after testing",
                  sub: "UPI, cash or card",
                },
                {
                  title: "No passcode needed",
                  sub: "Repair happens in front of you",
                },
                {
                  title: "Open till 1 AM",
                  sub: "Every day, within 6 km",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#15803d]/20 text-[#1faa55] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold leading-snug">{item.title}</p>
                    <p className="text-xs fm-muted leading-snug">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. HOW IT WORKS */}
        <section className="py-12 lg:py-[72px] border-t fm-border space-y-6 scroll-mt-[84px]">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              How it works
            </h2>
            <p className="text-sm sm:text-base fm-muted">
              You never hand over your phone and wait. Everything happens at your
              door.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {[
              {
                num: "1",
                title: "We come to you",
                desc: "Our own technician (never a freelancer) reaches your home or office in 15–45 minutes, with ID badge.",
              },
              {
                num: "2",
                title: "Fixed in front of you",
                desc: "Watch the repair live. Your passcode is never asked, your data stays private.",
              },
              {
                num: "3",
                title: "Test first, pay after",
                desc: "Check touch, display and camera. Happy? Then pay by UPI, cash or card. Warranty is saved on your number.",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-[20px] border fm-surface p-[28px] flex flex-col h-full gap-3"
              >
                <span className="w-10 h-10 rounded-full bg-[#f97316] text-white text-base font-extrabold flex items-center justify-center shrink-0">
                  {item.num}
                </span>
                <h3 className="text-lg font-extrabold">{item.title}</h3>
                <p className="text-sm fm-muted leading-relaxed mt-auto">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TRACK MY REPAIR */}
        <section
          id="track-section"
          className="py-12 lg:py-[72px] border-t fm-border space-y-6 scroll-mt-[84px]"
        >
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Already booked? Track it here
            </h2>
            <p className="text-sm sm:text-base fm-muted">
              Enter your booking ID or 10-digit mobile number to check live repair status.
            </p>
          </div>

          <div className="rounded-[20px] border fm-surface p-5 sm:p-6 space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTrackSearch();
              }}
              className="flex flex-col sm:flex-row gap-3 items-stretch"
            >
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Booking ID or 10-digit mobile"
                aria-label="Booking ID or 10-digit mobile number"
                className="flex-1 min-w-0 h-[52px] rounded-[14px] border fm-border fm-surface-2 px-4 text-[16px] font-semibold tracking-wide placeholder:tracking-normal"
              />
              <button
                type="submit"
                disabled={isTracking}
                className="h-[52px] px-7 rounded-[14px] bg-[#f97316] hover:bg-[#ea580c] text-white text-sm sm:text-base font-extrabold transition cursor-pointer shrink-0 disabled:opacity-60"
              >
                {isTracking ? "Checking…" : "Track"}
              </button>
            </form>

            {trackNotFound && (
              <div className="rounded-[14px] border border-[#f59e0b]/50 bg-[#f59e0b]/10 p-4 flex items-start gap-3 text-sm">
                <AlertTriangle
                  className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="font-semibold">
                  No booking found for &ldquo;{trackNotFound}&rdquo;. Check the
                  booking ID or 10-digit mobile number, or call{" "}
                  <a href={PHONE_TEL} className="underline font-bold">
                    90637 86751
                  </a>
                  .
                </p>
              </div>
            )}

            {trackedJob && (() => {
              const tech =
                TECHNICIANS.find((t) => t.id === trackedJob.technicianId) ??
                TECHNICIANS[0];
              return (
                <div className="pt-4 border-t fm-border space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg sm:text-xl font-extrabold">
                      {trackedJob.id} · {trackedJob.brand} ·{" "}
                      {trackedJob.issueTitle}
                    </h3>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#f97316]/15 text-[#f97316] border border-[#f97316]/30">
                      {STAGES[trackedJob.stage]?.shortLabel}
                    </span>
                  </div>

                  {/* 5-Stage Vertical Timeline */}
                  <ol className="space-y-4">
                    {STAGES.map((st) => {
                      const done = st.key < trackedJob.stage;
                      const current = st.key === trackedJob.stage;
                      return (
                        <li key={st.key} className="flex items-start gap-3.5">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${
                              done || (current && st.key === 4)
                                ? "bg-[#15803d] text-white"
                                : current
                                ? "bg-[#f97316] text-white"
                                : "border fm-border fm-muted"
                            }`}
                          >
                            {done || (current && st.key === 4) ? (
                              <Check className="w-4 h-4 stroke-[3]" />
                            ) : (
                              st.key + 1
                            )}
                          </span>
                          <div>
                            <p
                              className={`text-sm font-extrabold ${
                                current || done ? "fm-ink" : "fm-muted"
                              }`}
                            >
                              {st.label}
                            </p>
                            <p className="text-xs fm-muted mt-0.5">
                              {st.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Technician Card */}
                  <div className="rounded-[16px] border fm-border fm-surface-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full bg-[#0b1220] text-[#f59e0b] font-extrabold text-lg flex items-center justify-center shrink-0">
                        {tech.initial}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold">{tech.name}</p>
                        <p className="text-xs fm-muted">{tech.role}</p>
                        <p className="text-xs font-bold text-[#1faa55] inline-flex items-center gap-1 mt-0.5">
                          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Famous Mobiles ID badge</span>
                        </p>
                      </div>
                    </div>
                    <a
                      href={PHONE_TEL}
                      className="min-h-[48px] px-5 rounded-[14px] bg-[#0b1220] hover:bg-[#1e293b] text-white border border-[#243349] text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span>Call technician</span>
                    </a>
                  </div>

                  {/* Completion PIN (when available and not yet closed) */}
                  {trackedJob.stage < 4 && trackedJob.handshakeOtp && (
                    <div className="rounded-[16px] border border-[#f97316]/35 bg-[#f97316]/10 p-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold">
                          4-Digit Completion PIN:{" "}
                          <span className="text-[#f97316] tracking-widest">
                            {trackedJob.handshakeOtp}
                          </span>
                        </p>
                        <p className="text-xs fm-muted mt-0.5">
                          Share this PIN with our technician only after testing your repaired phone.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Post-Diagnosis Quote Approval (only shown after owner enters a quote) */}
                  {typeof trackedJob.quoteAmount === "number" && trackedJob.quoteAmount > 0 && (
                    <div className="rounded-[16px] border fm-border fm-surface-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold fm-muted uppercase tracking-wide">
                          Confirmed Quote After Check
                        </p>
                        <p className="text-lg font-extrabold tabular-nums">
                          ₹{trackedJob.quoteAmount.toLocaleString("en-IN")}
                        </p>
                      </div>
                      {trackedJob.quoteApproved ? (
                        <span className="text-xs font-bold text-[#1faa55] inline-flex items-center gap-1">
                          <Check className="w-4 h-4" /> Quote approved
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            await approveBookingQuote(trackedJob.id);
                            setJobs((prev) =>
                              prev.map((j) =>
                                j.id === trackedJob.id
                                  ? { ...j, quoteApproved: true }
                                  : j
                              )
                            );
                            showToast("Quote approved — repair can begin!");
                          }}
                          className="min-h-[44px] px-5 rounded-[12px] bg-[#15803d] hover:bg-[#1faa55] text-white text-sm font-bold cursor-pointer"
                        >
                          Approve quote
                        </button>
                      )}
                    </div>
                  )}

                  {/* Warranty Card if Done */}
                  {trackedJob.stage >= 4 && (
                    <div className="rounded-[16px] border border-[#15803d]/40 bg-[#15803d]/10 p-4 flex items-start gap-3">
                      <ShieldCheck
                        className="w-6 h-6 text-[#1faa55] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-extrabold text-[#1faa55]">
                          Warranty active — {trackedJob.warranty}
                        </p>
                        <p className="text-xs fm-muted mt-0.5">
                          Linked to {trackedJob.phoneMasked}, just call us, no
                          paper bill needed.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </section>

        {/* 5. AREAS + STORE (two-column row ends cleanly here) */}
        <section
          id="areas-section"
          className="py-12 lg:py-[72px] border-t fm-border space-y-6 scroll-mt-[84px]"
        >
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Areas we cover
            </h2>
            <p className="text-sm sm:text-base fm-muted">
              Doorstep service within 6 km of our Shaikpet shop. Outside this? Call
              us — we may still come.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Areas list */}
            <div className="lg:col-span-6 rounded-[20px] border fm-surface overflow-hidden flex flex-col">
              <ul className="divide-y divide-[var(--fm-border)] flex-1 flex flex-col justify-between">
                {AREAS.map((area) => (
                  <li
                    key={area.name}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3 text-sm"
                  >
                    <span className="font-bold">{area.name}</span>
                    <span className="fm-muted font-semibold tabular-nums shrink-0 text-xs sm:text-sm">
                      {area.distance} · {area.eta}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: Store card (real shop photo flush to card + Google Maps location) */}
            <div className="lg:col-span-6 rounded-[20px] border fm-surface overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] w-full bg-[#0b1220] shrink-0">
                <Image
                  src="/images/famoumobiles.webp"
                  alt="Famous Mobiles shop at Opp. Friends Colony Bus Stop, Shaikpet Main Road, Manikonda"
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover object-top"
                />
              </div>
              <div className="p-5 sm:p-6 flex flex-col flex-1 gap-3">
                <h3 className="text-lg font-extrabold">Prefer to walk in?</h3>
                <p className="text-sm font-bold leading-snug">
                  Opp. Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda,
                  Manikonda, Hyderabad 500089
                </p>
                <p className="text-sm fm-muted leading-relaxed">
                  Open daily <strong className="fm-ink">10 AM – 1 AM</strong>.
                  Most walk-in repairs done in 30 minutes. Free pickup within 6
                  km for motherboard &amp; water-damage lab work.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 mt-auto">
                  <a
                    href={PHONE_TEL}
                    className="h-[48px] px-3 rounded-[14px] bg-[#0b1220] hover:bg-[#1e293b] text-white border border-[#243349] text-sm font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                  >
                    <span>Call 90637 86751</span>
                  </a>
                  <a
                    href={`${WA_BASE}?text=${encodeURIComponent(
                      "Hi Famous Mobiles, I want to visit your Manikonda store / book a doorstep repair."
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="h-[48px] px-3 rounded-[14px] bg-[#15803d] hover:bg-[#1faa55] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                  >
                    <span>WhatsApp us</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-[48px] px-3 rounded-[14px] border fm-border fm-surface-2 hover:border-[#f97316] text-sm font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                  >
                    <MapPin className="w-4 h-4 text-[#f97316] shrink-0" aria-hidden="true" />
                    <span>Location</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH TESTIMONIAL (aligned to container left edge) */}
        <section className="py-10 lg:py-[56px] border-t fm-border">
          <div className="rounded-[20px] border fm-surface p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-0.5 text-[#f59e0b]" aria-label="5 out of 5 stars">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-[#f59e0b]" aria-hidden="true" />
              ))}
            </div>
            <p className="text-base sm:text-lg font-bold leading-relaxed max-w-3xl">
              &ldquo;Fixed my iPhone screen in 20 minutes right at my office
              desk in Manikonda. Super transparent process and genuine
              quality!&rdquo;
            </p>
            <p className="text-xs sm:text-sm fm-muted font-medium">
              Rahul M., Lanco Hills · Doorstep screen repair
            </p>
          </div>
        </section>

        {/* 6. FAQ (FULL WIDTH, 5 ACCORDIONS) */}
        <section
          id="faq-section"
          className="py-12 lg:py-[72px] border-t fm-border space-y-6 scroll-mt-[84px]"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Common questions
          </h2>

          <div className="rounded-[20px] border fm-surface divide-y divide-[var(--fm-border)] overflow-hidden">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[var(--fm-surface-2)] transition"
                  >
                    <span className="text-sm sm:text-base font-extrabold">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 fm-muted shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#f97316]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm fm-muted leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 7. DARK FOOTER */}
      <footer className="bg-[#05080f] text-[#eef3f9] border-t border-[#1e293b]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <p className="text-base font-extrabold">
                Famous Mobiles — Service Centre &amp; Accessories
              </p>
              <p className="text-xs sm:text-sm text-[#9db0c4] leading-relaxed">
                Opp. Friends Colony Bus Stop, Shaikpet Main Road, Puppalaguda,
                Manikonda, Hyderabad 500089
              </p>
              <p className="text-xs sm:text-sm text-[#9db0c4] leading-relaxed break-words">
                Open daily 10 AM – 1 AM · +91 90637 86751 ·{" "}
                <span className="whitespace-nowrap">support@famousmobiles.com</span>
              </p>
            </div>

            <Link
              href="/owner"
              className="min-h-[44px] px-4 rounded-[12px] border border-[#243349] text-xs font-bold text-[#9db0c4] hover:text-white hover:border-[#f97316] transition inline-flex items-center justify-center shrink-0 self-start"
            >
              Owner dashboard
            </Link>
          </div>

          <div className="pt-4 border-t border-[#1e293b] grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-[#9db0c4]">
            <div className="space-y-2">
              <p className="font-bold text-[#eef3f9]">Services</p>
              <ul className="space-y-1.5">
                <li><Link href="/services" className="hover:text-white underline-offset-2 hover:underline">All repair services</Link></li>
                <li><Link href="/services/display-replacement" className="hover:text-white underline-offset-2 hover:underline">Screen replacement</Link></li>
                <li><Link href="/services/battery-replacement" className="hover:text-white underline-offset-2 hover:underline">Battery replacement</Link></li>
                <li><Link href="/services/charging-port-repair" className="hover:text-white underline-offset-2 hover:underline">Charging port repair</Link></li>
                <li><Link href="/services/iphone-repair-hyderabad" className="hover:text-white underline-offset-2 hover:underline">iPhone repair Hyderabad</Link></li>
                <li><Link href="/services/samsung-repair-hyderabad" className="hover:text-white underline-offset-2 hover:underline">Samsung repair Hyderabad</Link></li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-[#eef3f9]">Areas served</p>
              <ul className="space-y-1.5">
                <li><Link href="/doorstep-mobile-repair-hyderabad" className="hover:text-white underline-offset-2 hover:underline">Doorstep repair Hyderabad</Link></li>
                <li><Link href="/mobile-repair-manikonda" className="hover:text-white underline-offset-2 hover:underline">Mobile repair Manikonda</Link></li>
                <li><Link href="/mobile-repair-shaikpet-puppalaguda" className="hover:text-white underline-offset-2 hover:underline">Shaikpet &amp; Puppalaguda</Link></li>
                <li><Link href="/doorstep-mobile-repair-gachibowli" className="hover:text-white underline-offset-2 hover:underline">Mobile repair Gachibowli</Link></li>
                <li><Link href="/mobile-repair-tolichowki" className="hover:text-white underline-offset-2 hover:underline">Mobile repair Tolichowki</Link></li>
                <li><Link href="/mobile-repair-narsingi-kokapet" className="hover:text-white underline-offset-2 hover:underline">Narsingi &amp; Kokapet</Link></li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-[#eef3f9]">Information</p>
              <ul className="space-y-1.5">
                <li><Link href="/book-repair" className="hover:text-white underline-offset-2 hover:underline">Book doorstep repair</Link></li>
                <li><Link href="/faq" className="hover:text-white underline-offset-2 hover:underline">FAQs</Link></li>
                <li><Link href="/reviews" className="hover:text-white underline-offset-2 hover:underline">Customer reviews</Link></li>
                <li><Link href="/warranty" className="hover:text-white underline-offset-2 hover:underline">Warranty policy</Link></li>
                <li><Link href="/about" className="hover:text-white underline-offset-2 hover:underline">About Famous Mobiles</Link></li>
                <li><Link href="/contact" className="hover:text-white underline-offset-2 hover:underline">Contact &amp; directions</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1e293b] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#9db0c4]">
            <p className="leading-relaxed">{BRANDS.join(" · ")}</p>
            <p className="shrink-0">
              © {new Date().getFullYear()} Famous Mobiles ·{" "}
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                Google Maps
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* 8. MOBILE BOTTOM BAR (mobile only, fixed with safe-area padding) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t fm-border bg-[var(--fm-surface)]/95 backdrop-blur-md px-2.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2.5">
        <a
          href={PHONE_TEL}
          className="min-h-[52px] rounded-[14px] bg-[#0b1220] text-white border border-[#243349] text-sm font-extrabold inline-flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4" aria-hidden="true" />
          <span>Call now</span>
        </a>
        <a
          href={`${WA_BASE}?text=${encodeURIComponent(
            "Hi Famous Mobiles, I want to book a doorstep repair"
          )}`}
          target="_blank"
          rel="noreferrer"
          className="min-h-[52px] rounded-[14px] bg-[#15803d] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* TOAST PILL (navy, bottom centre, auto-hide ~2.8s) */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0b1220] text-white border border-[#243349] px-5 py-3 rounded-full text-sm font-bold shadow-lg max-w-[calc(100vw-2rem)] text-center leading-snug"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
