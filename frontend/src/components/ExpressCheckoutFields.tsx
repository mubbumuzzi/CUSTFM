"use client";

import React, { useState } from "react";
import {
  Navigation,
  RefreshCw,
  ArrowRight,
  Clock,
  ShieldCheck,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { SOCIETY_QUICK_CHIPS } from "@/data/deviceCatalog";
import type { ArrivalSlotOption } from "@/lib/slots";

export interface ExpressCheckoutFieldsProps {
  mobileNumber: string;
  onMobileChange: (val: string) => void;
  address: string;
  onAddressChange: (val: string) => void;
  detectingGps: boolean;
  onDetectGps: () => void;
  slots: ArrivalSlotOption[];
  selectedSlot: string;
  onSelectSlot: (slotValue: string) => void;
  mygateRequested: boolean;
  onToggleMygate: (next: boolean) => void;
  errorMsg: string;
  submitting: boolean;
  onSubmit: () => void;
  submitLabel?: string;
  compact?: boolean;
  autoFocusMobile?: boolean;
  phoneInputId?: string;
  addressInputId?: string;
}

/**
 * Unified 1-screen doorstep checkout fields shared across homepage inline sidebar,
 * mobile bottom sheet, quick booking modal, and /book-repair.
 */
export function ExpressCheckoutFields({
  mobileNumber,
  onMobileChange,
  address,
  onAddressChange,
  detectingGps,
  onDetectGps,
  slots,
  selectedSlot,
  onSelectSlot,
  mygateRequested,
  onToggleMygate,
  errorMsg,
  submitting,
  onSubmit,
  submitLabel = "Book ₹0 Doorstep Visit",
  compact = false,
  autoFocusMobile = false,
  phoneInputId = "expressPhoneInput",
  addressInputId = "expressAddressInput",
}: ExpressCheckoutFieldsProps) {
  const [showSlotOptions, setShowSlotOptions] = useState(!compact);
  const [showSocietyChips, setShowSocietyChips] = useState(!compact);

  const selectedSlotLabel =
    slots.find((s) => s.value === selectedSlot)?.label || selectedSlot;

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3.5"}>
      {/* 1. Only Required Input: +91 Mobile Number */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor={phoneInputId}
            className="text-xs font-bold text-slate-900"
          >
            Mobile Number <span className="text-[#F97316]">*</span>
          </label>
          <span className="text-[11px] font-semibold text-emerald-700">
            Tech calls in 2 mins
          </span>
        </div>
        <div className="flex rounded-xl border border-slate-300 overflow-hidden focus-within:border-[#F97316] focus-within:ring-2 focus-within:ring-orange-500/15 transition bg-white">
          <span className="inline-flex items-center px-3 bg-slate-50 border-r border-slate-200 text-slate-900 font-bold text-xs select-none">
            +91
          </span>
          <input
            id={phoneInputId}
            type="tel"
            inputMode="numeric"
            autoFocus={autoFocusMobile}
            maxLength={10}
            value={mobileNumber}
            onChange={(e) => onMobileChange(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full h-11 px-3 text-base sm:text-sm font-bold text-slate-950 placeholder:font-medium placeholder:text-slate-400 outline-none"
          />
        </div>
      </div>

      {/* 2. Optional Area / Address with 1-Tap GPS + Society Chips */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor={addressInputId}
            className="text-[11.5px] font-semibold text-slate-600 inline-flex items-center gap-1"
          >
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>Area / Society (Optional)</span>
          </label>
          <div className="flex items-center gap-2.5">
            {compact && (
              <button
                type="button"
                onClick={() => setShowSocietyChips((prev) => !prev)}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {showSocietyChips ? "Hide hubs" : "Quick areas"}
              </button>
            )}
            <button
              type="button"
              onClick={onDetectGps}
              disabled={detectingGps}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F97316] hover:underline cursor-pointer"
            >
              {detectingGps ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Locating...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3 h-3" />
                  <span>Use GPS</span>
                </>
              )}
            </button>
          </div>
        </div>

        <input
          id={addressInputId}
          type="text"
          value={address}
          onFocus={() => compact && setShowSocietyChips(true)}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="Skip or tap society (e.g., Lanco Hills, Manikonda)"
          className="w-full h-10 px-3 border border-slate-200 focus:border-[#F97316] rounded-xl text-sm sm:text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-slate-50/70 focus:bg-white transition"
        />

        {showSocietyChips && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {SOCIETY_QUICK_CHIPS.map((chip) => {
              const active = address === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onAddressChange(chip)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#FFF7ED] border-[#F97316] text-[#F97316]"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Pre-selected Arrival Slot & Slim Gate Pass Pill */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <button
            type="button"
            onClick={() => setShowSlotOptions((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#F97316] cursor-pointer truncate"
          >
            <Clock className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
            <span className="truncate">{selectedSlotLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                showSlotOptions ? "rotate-180" : ""
              }`}
            />
          </button>

          <button
            type="button"
            aria-pressed={mygateRequested}
            onClick={() => onToggleMygate(!mygateRequested)}
            className={`shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${
              mygateRequested
                ? "bg-orange-50 border-orange-300 text-[#F97316]"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900"
            }`}
          >
            {mygateRequested ? "✓ MyGate Pass" : "+ MyGate Pass"}
          </button>
        </div>

        {showSlotOptions && slots.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {slots.map((slot) => {
              const active = selectedSlot === slot.value;
              return (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => onSelectSlot(slot.value)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "border-[#F97316] bg-[#FFF7ED] text-[#F97316] font-bold"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {errorMsg && (
        <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>
      )}

      {/* 4. Instant Confirm CTA */}
      <button
        type="button"
        disabled={submitting}
        onClick={onSubmit}
        className="w-full min-h-[46px] bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.99] disabled:opacity-70 transition text-white font-bold text-sm rounded-xl px-4 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
      >
        {submitting ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Confirming Visit...</span>
          </>
        ) : (
          <>
            <span>{submitLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {!compact && (
        <div className="flex items-center gap-2 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] px-3 py-2 text-[11px] text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            <strong>₹0 First Visit:</strong> Pay via UPI/cash only after testing your phone (subsequent visits ₹69, adjusted in bill).
          </span>
        </div>
      )}
    </div>
  );
}
