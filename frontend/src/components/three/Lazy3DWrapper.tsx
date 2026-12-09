"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";

interface Lazy3DWrapperProps {
  children: React.ReactNode;
  heightClass?: string;
  label?: string;
}

export function Lazy3DWrapper({
  children,
  heightClass = "min-h-[460px]",
  label = "Loading 3D Preview...",
}: Lazy3DWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const FallbackPlaceholder = (
    <div
      className={`flex w-full ${heightClass} flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#0F172A] text-white`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-[#F97316]" />
      <p className="mt-4 text-xs font-medium tracking-wider text-slate-400 uppercase">
        {label}
      </p>
    </div>
  );

  return (
    <div ref={containerRef} className={`relative w-full ${heightClass}`}>
      {isVisible ? (
        <Suspense fallback={FallbackPlaceholder}>{children}</Suspense>
      ) : (
        FallbackPlaceholder
      )}
    </div>
  );
}
