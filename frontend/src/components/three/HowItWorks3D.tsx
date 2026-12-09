"use client";

import React, { useEffect, useRef, useState } from "react";
import { CalendarCheck2, MapPin, Wrench, Smartphone } from "lucide-react";
import { Tilt3DCard } from "./Tilt3DCard";

interface ProcessStep {
  step: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Book Online",
    subtitle: "Tap Issue in 10s",
    desc: "Tap what needs fixing—phone model is optional. Confirm your doorstep visit with just your mobile number.",
    icon: CalendarCheck2,
    accentBg: "bg-orange-50 border-orange-200",
    accentText: "text-[#F97316]",
  },
  {
    step: "02",
    title: "Technician Visits",
    subtitle: "15–45 Min Arrival",
    desc: "Our in-house technician reaches your home, office, or society gate with MyGate & NoBroker details ready.",
    icon: MapPin,
    accentBg: "bg-amber-50 border-amber-200",
    accentText: "text-amber-700",
  },
  {
    step: "03",
    title: "Phone Repaired",
    subtitle: "Zero Passcode Required",
    desc: "Watch the precision repair live at your doorstep without ever handing over your device password.",
    icon: Wrench,
    accentBg: "bg-sky-50 border-sky-200",
    accentText: "text-sky-700",
  },
  {
    step: "04",
    title: "Get Phone Back",
    subtitle: "Test & Pay Later",
    desc: "Verify touch, display & Face ID first, then pay via UPI or cash with your up to 1-year digital warranty.",
    icon: Smartphone,
    accentBg: "bg-emerald-50 border-emerald-200",
    accentText: "text-emerald-700",
  },
];

/**
 * 4-step animated 3D process timeline explaining Famous Mobiles' doorstep workflow.
 * Uses IntersectionObserver to trigger staggered card reveal and subtle Tilt3DCard depth.
 */
export function HowItWorks3D() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mqReduced.matches || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} className="relative">
      {/* Desktop horizontal 3D connector beam */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-[#F97316]/35 via-amber-400/40 to-emerald-500/45 pointer-events-none"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {PROCESS_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className={`transition-all duration-500 ease-out ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{
                transitionDelay: `${idx * 90}ms`,
              }}
            >
              <Tilt3DCard maxTiltDeg={5} className="h-full">
                <div className="h-full bg-white border border-slate-200/85 rounded-2xl p-5 space-y-3 shadow-card hover:shadow-card-hover transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center shadow-[0_8px_16px_-6px_rgba(15,23,42,0.45)]">
                      <Icon className="w-5 h-5 text-orange-400" />
                    </div>
                    <span
                      className={`text-[11px] font-bold border px-2.5 py-0.5 rounded-full ${item.accentBg} ${item.accentText}`}
                    >
                      Step {item.step}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                      {item.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </Tilt3DCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}
