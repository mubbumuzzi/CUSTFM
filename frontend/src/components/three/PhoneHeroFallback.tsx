"use client";

import React from "react";
import { RotateCcw, Sparkles, ShieldCheck } from "lucide-react";

export interface PhoneHeroFallbackProps {
  isCracked: boolean;
  onToggleState?: () => void;
  showControls?: boolean;
}

/**
 * Lightweight CSS-3D & layered SVG smartphone preview used on SSR, mobile (<640px),
 * reduced-motion, Data Saver, and non-WebGL environments.
 */
export function PhoneHeroFallback({
  isCracked,
  onToggleState,
  showControls = false,
}: PhoneHeroFallbackProps) {
  return (
    <div className="relative flex flex-col items-center justify-center w-full py-2 select-none">
      {/* Subtle studio glow */}
      <div
        aria-hidden="true"
        className={`absolute w-48 h-48 rounded-full blur-3xl transition-colors duration-700 pointer-events-none ${
          isCracked ? "bg-orange-500/20" : "bg-emerald-500/20"
        }`}
      />

      {/* Floating CSS-3D phone frame */}
      <div className="perspective-1000 relative z-10">
        <div
          className="animate-float-slow relative w-[164px] sm:w-[186px] h-[320px] sm:h-[360px] rounded-[30px] p-[6px] bg-gradient-to-br from-slate-700 via-slate-900 to-slate-800 shadow-[0_24px_48px_-14px_rgba(15,23,42,0.45),0_0_0_1px_rgba(255,255,255,0.14)_inset] transition-transform duration-500"
          style={{
            transform: isCracked
              ? "rotateY(-12deg) rotateX(6deg)"
              : "rotateY(10deg) rotateX(4deg)",
          }}
        >
          {/* Side hardware buttons */}
          <span
            aria-hidden="true"
            className="absolute -left-[3px] top-20 w-[3px] h-7 rounded-l bg-slate-600"
          />
          <span
            aria-hidden="true"
            className="absolute -left-[3px] top-30 w-[3px] h-10 rounded-l bg-slate-600"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[3px] top-24 w-[3px] h-12 rounded-r bg-slate-600"
          />

          {/* Glass screen */}
          <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-slate-950 border border-slate-800 flex flex-col justify-between p-3.5">
            {/* Screen wallpaper gradient */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-500 ${
                isCracked
                  ? "bg-gradient-to-br from-slate-900 via-orange-950/80 to-slate-950 opacity-100"
                  : "bg-gradient-to-br from-orange-500 via-amber-500 to-emerald-600 opacity-95"
              }`}
            />

            {/* Soft glass reflection */}
            <div
              aria-hidden="true"
              className="absolute -top-12 -left-12 w-40 h-72 bg-gradient-to-br from-white/25 to-transparent rotate-12 pointer-events-none"
            />

            {/* Dynamic Island */}
            <div className="relative z-10 flex justify-center pt-0.5">
              <div className="w-16 h-4 rounded-full bg-slate-950/95 border border-white/10 flex items-center justify-end pr-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400/60" />
              </div>
            </div>

            {/* Screen UI status card */}
            <div className="relative z-10 my-auto space-y-2.5 text-center">
              <div className="mx-auto w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-sm">
                {isCracked ? (
                  <Sparkles className="w-5 h-5 text-orange-300" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {isCracked ? "Display Damaged" : "OEM Restored"}
                </p>
                <p className="text-sm font-extrabold text-white leading-tight">
                  {isCracked ? "30 Min Fix" : "100% Tested"}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-sm border border-white/15 text-[10px] font-semibold text-white">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isCracked ? "bg-orange-400" : "bg-emerald-400"
                  }`}
                />
                {isCracked ? "Doorstep Swap" : "Up to 1 Yr Warranty"}
              </div>
            </div>

            {/* Bottom home indicator */}
            <div className="relative z-10 flex justify-center pb-0.5">
              <span className="w-14 h-1 rounded-full bg-white/60" />
            </div>

            {/* Procedural SVG spiderweb crack overlay */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 350"
              className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ${
                isCracked ? "opacity-95" : "opacity-0"
              }`}
              fill="none"
            >
              {/* Impact star */}
              <circle cx="122" cy="112" r="4" fill="rgba(255,255,255,0.65)" />
              <g stroke="rgba(255,255,255,0.88)" strokeLinecap="round">
                <path d="M122 112 L176 46" strokeWidth="1.5" />
                <path d="M122 112 L180 128" strokeWidth="1.2" />
                <path d="M122 112 L156 232" strokeWidth="1.4" />
                <path d="M122 112 L68 258" strokeWidth="1.7" />
                <path d="M122 112 L10 156" strokeWidth="1.4" />
                <path d="M122 112 L48 22" strokeWidth="1.3" />
                <path d="M122 112 L104 4" strokeWidth="1.1" />
                <path d="M68 258 L26 336" strokeWidth="1.2" />
                <path d="M68 258 L128 342" strokeWidth="1.1" />
              </g>
              <g stroke="rgba(255,255,255,0.45)" strokeWidth="0.9">
                <path d="M96 86 Q126 78 145 96 Q152 128 130 148 Q98 152 86 124 Z" />
                <path d="M72 62 Q130 48 164 84 Q174 148 134 186 Q76 188 58 132 Z" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Shadow beneath phone */}
      <div
        aria-hidden="true"
        className="w-36 h-3 mt-3 rounded-full bg-slate-900/15 blur-md"
      />

      {showControls && onToggleState && (
        <button
          type="button"
          onClick={onToggleState}
          aria-pressed={!isCracked}
          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-900 shadow-sm hover:border-[#F97316] hover:text-[#F97316] transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isCracked ? "Repair Screen" : "Simulate Crack"}</span>
        </button>
      )}
    </div>
  );
}
