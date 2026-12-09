import React from "react";
import { SERVICE_3D_SLUGS, type Service3DSlug } from "./service3dSlugs";

export { SERVICE_3D_SLUGS, type Service3DSlug };

export interface Service3DIconProps {
  slug: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "w-9 h-9",
  md: "w-11 h-11",
  lg: "w-14 h-14",
};

/**
 * Layered isometric 3D SVG icons for each mobile repair service category.
 * Replaces flat emoji icons with lightweight, high-DPI 3D vector art.
 */
export function Service3DIcon({
  slug,
  size = "md",
  className = "",
}: Service3DIconProps) {
  const sizeClass = SIZE_CLASSES[size];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-white via-slate-50 to-orange-50/70 border border-slate-200/90 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] p-1.5 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5 ${sizeClass} ${className}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={`grad-orange-${slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`grad-slate-${slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`grad-green-${slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id={`grad-sky-${slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {slug === "display-replacement" && (
          <g>
            {/* Isometric shadow */}
            <ellipse cx="32" cy="57" rx="18" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* Isometric phone body */}
            <path
              d="M17 16 L37 7 L49 14 L49 48 L29 57 L17 50 Z"
              fill={`url(#grad-slate-${slug})`}
            />
            {/* Front screen surface */}
            <path
              d="M20 17 L37 9.5 L46.5 15 L46.5 46 L29.5 53.5 L20 48 Z"
              fill={`url(#grad-orange-${slug})`}
            />
            {/* Floating replaced OLED glass layer */}
            <path
              d="M14 13 L31 5.5 L41 11 L24 18.5 Z"
              fill="rgba(255,255,255,0.65)"
            />
            <path
              d="M23 23 L43 14.5 L43 37 L23 45.5 Z"
              fill="rgba(255,255,255,0.22)"
            />
            {/* Sparkle */}
            <path
              d="M49 9 L50.8 13.2 L55 15 L50.8 16.8 L49 21 L47.2 16.8 L43 15 L47.2 13.2 Z"
              fill="#F97316"
            />
          </g>
        )}

        {slug === "battery-replacement" && (
          <g>
            <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* 3D Battery Body */}
            <rect
              x="16"
              y="14"
              width="32"
              height="38"
              rx="7"
              fill={`url(#grad-slate-${slug})`}
            />
            <rect
              x="25"
              y="9"
              width="14"
              height="6"
              rx="2.5"
              fill="#475569"
            />
            {/* Glowing Charge Core */}
            <rect
              x="20"
              y="18"
              width="24"
              height="30"
              rx="4"
              fill={`url(#grad-green-${slug})`}
            />
            {/* Glass shine */}
            <path
              d="M21 19 H30 V47 H21 Z"
              fill="rgba(255,255,255,0.18)"
            />
            {/* Bolt */}
            <path
              d="M34 22 L25 34 H32 L30 44 L39 32 H32 L34 22 Z"
              fill="#FFFFFF"
            />
          </g>
        )}

        {slug === "charging-port-repair" && (
          <g>
            <ellipse cx="32" cy="56" rx="17" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* Bottom phone chassis edge */}
            <path
              d="M12 22 L52 22 L56 32 L8 32 Z"
              fill="#334155"
            />
            <rect
              x="8"
              y="28"
              width="48"
              height="10"
              rx="4"
              fill={`url(#grad-slate-${slug})`}
            />
            {/* USB-C Port opening */}
            <rect x="23" y="31" width="18" height="4.5" rx="2.2" fill="#020617" />
            <rect x="26" y="32.6" width="12" height="1.4" rx="0.7" fill="#FB923C" />
            {/* 3D USB-C Cable Plug */}
            <rect
              x="25"
              y="40"
              width="14"
              height="12"
              rx="3"
              fill={`url(#grad-orange-${slug})`}
            />
            <rect x="28" y="35.5" width="8" height="5" rx="1.5" fill="#CBD5E1" />
            <rect x="30" y="52" width="4" height="6" rx="1.5" fill="#475569" />
            {/* Energy dot */}
            <circle cx="32" cy="17" r="4" fill="#F97316" />
          </g>
        )}

        {slug === "software-repair" && (
          <g>
            <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* OS Window card */}
            <rect
              x="10"
              y="14"
              width="44"
              height="34"
              rx="7"
              fill={`url(#grad-slate-${slug})`}
            />
            <rect x="13" y="22" width="38" height="23" rx="4" fill="#0F172A" />
            {/* Window dots */}
            <circle cx="16.5" cy="18" r="1.5" fill="#F97316" />
            <circle cx="21.5" cy="18" r="1.5" fill="#FACC15" />
            <circle cx="26.5" cy="18" r="1.5" fill="#4ADE80" />
            {/* Floating 3D Shield / Gear */}
            <path
              d="M32 24 L41 27.5 V34 C41 39 36.8 42.5 32 44 C27.2 42.5 23 39 23 34 V27.5 L32 24 Z"
              fill={`url(#grad-orange-${slug})`}
            />
            <path
              d="M28.5 34 L31 36.5 L36 31"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {slug === "hardware-repair" && (
          <g>
            <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* 3D Microchip */}
            <rect
              x="17"
              y="16"
              width="30"
              height="30"
              rx="6"
              fill={`url(#grad-slate-${slug})`}
            />
            {/* Gold pins */}
            <g stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round">
              <line x1="24" y1="11" x2="24" y2="15" />
              <line x1="32" y1="11" x2="32" y2="15" />
              <line x1="40" y1="11" x2="40" y2="15" />
              <line x1="24" y1="47" x2="24" y2="51" />
              <line x1="32" y1="47" x2="32" y2="51" />
              <line x1="40" y1="47" x2="40" y2="51" />
              <line x1="12" y1="24" x2="16" y2="24" />
              <line x1="12" y1="32" x2="16" y2="32" />
              <line x1="12" y1="40" x2="16" y2="40" />
              <line x1="48" y1="24" x2="52" y2="24" />
              <line x1="48" y1="32" x2="52" y2="32" />
              <line x1="48" y1="40" x2="52" y2="40" />
            </g>
            {/* Core */}
            <rect
              x="23"
              y="22"
              width="18"
              height="18"
              rx="4"
              fill={`url(#grad-orange-${slug})`}
            />
            <circle cx="32" cy="31" r="4" fill="#FFFFFF" fillOpacity="0.9" />
          </g>
        )}

        {slug === "water-damage-diagnosis" && (
          <g>
            <ellipse cx="32" cy="56" rx="17" ry="4" fill="rgba(15,23,42,0.14)" />
            {/* 3D Water Drop */}
            <path
              d="M32 10 C32 10 48 27 48 37 C48 45.8 40.8 53 32 53 C23.2 53 16 45.8 16 37 C16 27 32 10 32 10 Z"
              fill={`url(#grad-sky-${slug})`}
            />
            {/* Glossy highlight */}
            <path
              d="M24 34 C24 29 27.5 23 30 20 C27.5 25 26 30 26.5 36 C27 40 29 43 31 44.5 C26.8 44 24 40 24 34 Z"
              fill="rgba(255,255,255,0.45)"
            />
            {/* Diagnostic cross/shield badge */}
            <circle cx="43" cy="43" r="9.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <path
              d="M43 39 V47 M39 43 H47"
              stroke="#F97316"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        )}

        {!(SERVICE_3D_SLUGS as readonly string[]).includes(slug) && (
          <g>
            <rect
              x="16"
              y="12"
              width="32"
              height="40"
              rx="6"
              fill={`url(#grad-orange-${slug})`}
            />
          </g>
        )}
      </svg>
    </span>
  );
}
