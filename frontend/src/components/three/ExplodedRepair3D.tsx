"use client";

import React, { useState } from "react";
import Image from "next/image";

type RepairPart = "all" | "display" | "battery" | "motherboard" | "port";

const REPAIR_OPTIONS: {
  id: RepairPart;
  label: string;
  desc: string;
  serviceSlug?: string;
  hotspot?: { top: string; left: string };
}[] = [
  { id: "all", label: "Explode All", desc: "Full internal architecture view" },
  {
    id: "display",
    label: "Display Glass",
    desc: "OLED & Gorilla Glass replacement",
    serviceSlug: "display-replacement",
    hotspot: { top: "32%", left: "26%" },
  },
  {
    id: "battery",
    label: "Battery",
    desc: "High-capacity cell swap in 30 mins",
    serviceSlug: "battery-replacement",
    hotspot: { top: "52%", left: "44%" },
  },
  {
    id: "motherboard",
    label: "Motherboard",
    desc: "Micro-soldering & IC diagnostics",
    serviceSlug: "hardware-repair",
    hotspot: { top: "40%", left: "62%" },
  },
  {
    id: "port",
    label: "Charging Port",
    desc: "USB-C / Lightning flex replacement",
    serviceSlug: "charging-port-repair",
    hotspot: { top: "74%", left: "58%" },
  },
];

export default function ExplodedRepair3D() {
  const [activePart, setActivePart] = useState<RepairPart>("all");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const handlePointerLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section id="exploded-view" className="max-w-6xl mx-auto px-4 sm:px-6 text-[#0F172A]">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-8">
        <div className="mb-8 text-center">
          <span className="inline-block rounded-full border border-[#F97316]/30 bg-orange-50 px-3.5 py-1 text-xs font-bold tracking-wide text-[#F97316] uppercase">
            Precision Diagnostics
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight sm:text-3xl">
            Interactive Repair <span className="text-[#F97316]">Exploded View</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Select a component below to inspect how we service your device.
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Left: Service Selector */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1 lg:space-y-0 lg:gap-3 lg:col-span-5">
            {REPAIR_OPTIONS.map((item) => {
              const isSelected = activePart === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setActivePart(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActivePart(item.id);
                    }
                  }}
                  className={`w-full rounded-xl border p-3 sm:p-4 text-left transition cursor-pointer ${
                    item.id === "all" ? "col-span-2 lg:col-span-1" : ""
                  } ${
                    isSelected
                      ? "border-[#F97316] bg-[#0F172A] text-white shadow-lg"
                      : "border-slate-200 bg-slate-50 text-[#0F172A] hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm sm:text-base">{item.label}</span>
                    {isSelected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" />
                    )}
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      isSelected ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {item.desc}
                  </p>
                  {isSelected && item.serviceSlug && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.dispatchEvent(
                          new CustomEvent("fm_select_category", { detail: item.serviceSlug })
                        );
                        document
                          .getElementById("services-section")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                    >
                      <span>Select &amp; Book {item.label} →</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Realistic Studio Render + Interactive Hotspots */}
          <div
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="order-first lg:order-last relative h-[260px] sm:h-[340px] md:h-[460px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0F172A] shadow-xl lg:col-span-7"
            style={{ perspective: "1000px" }}
          >
            <div
              className="relative h-full w-full transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(1.03)`,
              }}
            >
              <Image
                src="/images/repair-exploded.jpg"
                alt="Smartphone internal components exploded view"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
                priority={false}
              />

              {/* Interactive Component Hotspots */}
              {REPAIR_OPTIONS.filter((o) => o.hotspot).map((item) => {
                const isActive = activePart === item.id || activePart === "all";
                const isHighlighted = activePart === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePart(item.id)}
                    style={{ top: item.hotspot!.top, left: item.hotspot!.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer backdrop-blur-md ${
                      isHighlighted
                        ? "bg-[#F97316] text-white shadow-lg shadow-[#F97316]/40 scale-110 z-10"
                        : isActive
                        ? "bg-[#0F172A]/85 text-white border border-slate-600 hover:border-[#F97316]"
                        : "bg-[#0F172A]/50 text-slate-300 border border-slate-700/50 opacity-60"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isHighlighted ? "bg-white" : "bg-[#F97316]"
                      }`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
