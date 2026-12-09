"use client";

import React from "react";
import { Award, BadgeCheck, Cpu, Home, Star } from "lucide-react";
import { Tilt3DCard } from "./Tilt3DCard";

interface TrustBadgeItem {
  title: string;
  metric: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeTone: string;
}

const TRUST_BADGES: TrustBadgeItem[] = [
  {
    title: "10,000+ Phones Repaired",
    metric: "10,000+",
    sublabel: "Doorstep & walk-in devices fixed",
    icon: Award,
    badgeTone: "from-orange-500 to-amber-500",
  },
  {
    title: "4.9★ Google Rating",
    metric: "4.9 ★",
    sublabel: "1,000+ verified customer reviews",
    icon: Star,
    badgeTone: "from-amber-500 to-yellow-500",
  },
  {
    title: "Experienced Technicians",
    metric: "In-House",
    sublabel: "Verified repair specialists only",
    icon: BadgeCheck,
    badgeTone: "from-slate-800 to-slate-950",
  },
  {
    title: "Quality Replacement Parts",
    metric: "OEM Grade",
    sublabel: "Pre-tested displays & batteries",
    icon: Cpu,
    badgeTone: "from-sky-600 to-blue-700",
  },
  {
    title: "Convenient Doorstep Service",
    metric: "15–45 Min",
    sublabel: "Live repair at your home or office",
    icon: Home,
    badgeTone: "from-emerald-600 to-emerald-700",
  },
];

/**
 * Floating 3D-tilted trust badge cards showcasing Famous Mobiles proof points.
 */
export function WhyChooseFamous3D() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {TRUST_BADGES.map((badge, index) => {
        const Icon = badge.icon;
        return (
          <Tilt3DCard key={badge.title} maxTiltDeg={6} className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200/85 p-4 shadow-card hover:shadow-card-hover transition-shadow flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${badge.badgeTone} text-white flex items-center justify-center shadow-md`}
                  style={{
                    animationDelay: `${index * 0.35}s`,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-extrabold text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                  {badge.metric}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-950 leading-snug">
                  {badge.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {badge.sublabel}
                </p>
              </div>
            </div>
          </Tilt3DCard>
        );
      })}
    </div>
  );
}
