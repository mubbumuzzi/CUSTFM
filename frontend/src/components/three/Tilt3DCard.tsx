"use client";

import React, { useRef, useState, useEffect } from "react";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

/**
 * Lightweight CSS 3D pointer-tilt wrapper.
 * Automatically disables pointer tilt on touch devices and prefers-reduced-motion.
 */
export function Tilt3DCard({
  children,
  className = "",
  maxTiltDeg = 5,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [canTilt, setCanTilt] = useState(false);
  const [transformStyle, setTransformStyle] = useState<string>(
    "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)"
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setCanTilt(!reduced && !coarse);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (x * maxTiltDeg * 2).toFixed(2);
    const rotateX = (-y * maxTiltDeg * 2).toFixed(2);
    setTransformStyle(
      `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`
    );
  };

  const handleMouseLeave = () => {
    if (!canTilt) return;
    setTransformStyle("perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        canTilt
          ? {
              transform: transformStyle,
              transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
              willChange: "transform",
            }
          : undefined
      }
      className={className}
    >
      {children}
    </div>
  );
}

export default Tilt3DCard;
