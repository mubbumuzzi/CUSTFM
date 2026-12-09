"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw, Sparkles, ShieldCheck } from "lucide-react";
import { PhoneHeroFallback } from "./PhoneHeroFallback";

const LazyPhoneHero3DScene = dynamic(() => import("./PhoneHero3DScene"), {
  ssr: false,
});

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

/**
 * Hero smartphone showcase: renders lightweight CSS-3D/SVG on mobile (<640px),
 * reduced-motion, Data Saver, or non-WebGL browsers, and lazy-loads a single
 * interactive Three.js WebGL smartphone on desktop viewports.
 */
export function PhoneHeroShowcase() {
  const [isCracked, setIsCracked] = useState<boolean>(true);
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [useWebGL, setUseWebGL] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 640px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluateCapability = () => {
      const navConn = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      const saveData = Boolean(navConn?.saveData);
      const isReduced = mqReduced.matches;
      setReducedMotion(isReduced);
      if (isReduced) {
        setAutoCycle(false);
        setIsCracked(false);
      }

      const eligibleForWebGL =
        mqDesktop.matches && !isReduced && !saveData && detectWebGLSupport();
      setUseWebGL(eligibleForWebGL);
    };

    evaluateCapability();
    mqDesktop.addEventListener("change", evaluateCapability);
    mqReduced.addEventListener("change", evaluateCapability);
    return () => {
      mqDesktop.removeEventListener("change", evaluateCapability);
      mqReduced.removeEventListener("change", evaluateCapability);
    };
  }, []);

  // Gentle auto-demonstration from Cracked -> Repaired unless user interacted or reduced motion
  useEffect(() => {
    if (!autoCycle || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIsCracked((prev) => !prev);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoCycle, reducedMotion]);

  const handleToggleState = useCallback(() => {
    setAutoCycle(false);
    setIsCracked((prev) => !prev);
  }, []);

  const handleUserInteract = useCallback(() => {
    setAutoCycle(false);
  }, []);

  const handleWebGLError = useCallback(() => {
    setUseWebGL(false);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[290px] sm:max-w-[340px] mx-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-3 sm:p-4 shadow-xl">
      {/* Status pill above visual */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] font-bold text-white mb-2">
        {isCracked ? (
          <>
            <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Cracked Screen • 30 Min Swap</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>OEM Repaired • Up to 1 Yr Warranty</span>
          </>
        )}
      </div>

      {/* 3D Canvas on capable desktop or lightweight CSS-3D SVG fallback */}
      {useWebGL ? (
        <div className="relative w-full">
          <LazyPhoneHero3DScene
            isCracked={isCracked}
            onUserInteract={handleUserInteract}
            onWebGLError={handleWebGLError}
          />
          <div className="flex flex-col items-center gap-1.5 mt-1">
            <button
              type="button"
              onClick={handleToggleState}
              aria-pressed={!isCracked}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-slate-700 bg-slate-800 text-white shadow-sm hover:border-[#F97316] hover:text-[#F97316] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isCracked ? "Repair Screen" : "Simulate Crack"}</span>
            </button>
            <span className="text-[11px] text-slate-400 font-medium">
              Drag phone to inspect 3D finish
            </span>
          </div>
        </div>
      ) : (
        <PhoneHeroFallback
          isCracked={isCracked}
          onToggleState={handleToggleState}
          showControls
        />
      )}
    </div>
  );
}
