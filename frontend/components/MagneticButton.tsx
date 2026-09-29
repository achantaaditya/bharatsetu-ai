"use client";

import React, { useRef, useState, useEffect } from "react";

interface MagneticButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxDisplacement?: number; // max pixels, default 6px
  strength?: number; // 0 to 1 multiplier, maps to 3-10px
  className?: string;
  disabled?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  maxDisplacement = 6,
  strength,
  className = "",
  disabled = false,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const effectiveMax = strength ? Math.round(strength * 35) : maxDisplacement;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setIsReducedMotion(motionQuery.matches);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isReducedMotion || disabled || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;

    // Scale down movement smoothly within effectiveMax (max 4-8px)
    const factor = strength ? Math.min(0.25, strength) : 0.2;
    const moveX = Math.max(-effectiveMax, Math.min(effectiveMax, dx * factor));
    const moveY = Math.max(-effectiveMax, Math.min(effectiveMax, dy * factor));

    setPosition({ x: moveX, y: moveY });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: !isReducedMotion
          ? `translate3d(${position.x}px, ${position.y}px, 0)`
          : undefined,
        transition: position.x === 0 && position.y === 0
          ? "transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)"
          : "transform 0.1s ease-out"
      }}
      className={`inline-block relative select-none will-change-transform ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
