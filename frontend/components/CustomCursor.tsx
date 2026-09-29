"use client";

import React, { useEffect, useState, useRef } from "react";

interface Particle {
  x: number;
  y: number;
}

export const CustomCursor: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Mouse coords
  const mouseRef = useRef({ x: -100, y: -100 });
  const ringRef = useRef({ x: -100, y: -100 });
  const trailRef = useRef<Particle[]>([
    { x: -100, y: -100 },
    { x: -100, y: -100 },
    { x: -100, y: -100 },
    { x: -100, y: -100 }
  ]);
  const velocityRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);

  // DOM elements
  const dotElRef = useRef<HTMLDivElement>(null);
  const ringElRef = useRef<HTMLDivElement>(null);
  const trailElsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);

    // Desktop check: only enable on fine pointers (mouse) and width > 768
    const fineQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateCapabilities = () => {
      setIsFinePointer(fineQuery.matches && window.innerWidth >= 768);
      setPrefersReducedMotion(motionQuery.matches);
    };

    updateCapabilities();

    fineQuery.addEventListener?.("change", updateCapabilities);
    motionQuery.addEventListener?.("change", updateCapabilities);
    window.addEventListener("resize", updateCapabilities);

    return () => {
      fineQuery.removeEventListener?.("change", updateCapabilities);
      motionQuery.removeEventListener?.("change", updateCapabilities);
      window.removeEventListener("resize", updateCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!mounted || !isFinePointer || prefersReducedMotion) return;

    let lastX = -100;
    let lastY = -100;

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (!isVisible) setIsVisible(true);

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      velocityRef.current = Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      // Check if hovering over interactive element
      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest(
          'a, button, input, select, textarea, [role="button"], [role="tab"], .interactive, .cursor-pointer, [data-interactive], [data-tab], .btn-premium, .card-interactive'
        );
        setIsHovering(!!interactive);
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    document.documentElement.addEventListener("mouseenter", handleMouseEnter);

    // Animation Loop: 60-120fps with lerp interpolation
    const render = () => {
      const targetX = mouseRef.current.x;
      const targetY = mouseRef.current.y;

      // Update dot (immediate)
      if (dotElRef.current) {
        dotElRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      // Smooth lerp for outer ring
      const ringLerp = 0.18;
      ringRef.current.x += (targetX - ringRef.current.x) * ringLerp;
      ringRef.current.y += (targetY - ringRef.current.y) * ringLerp;

      if (ringElRef.current) {
        ringElRef.current.style.transform = `translate3d(${ringRef.current.x}px, ${ringRef.current.y}px, 0)`;
      }

      // Smooth trailing particles (Section 2)
      // Decay velocity
      velocityRef.current *= 0.9;
      const trailAlpha = Math.min(1, Math.max(0, (velocityRef.current - 0.5) / 5));

      let prevX = ringRef.current.x;
      let prevY = ringRef.current.y;

      trailRef.current.forEach((particle, idx) => {
        const lerpFactor = 0.28 - idx * 0.05;
        particle.x += (prevX - particle.x) * lerpFactor;
        particle.y += (prevY - particle.y) * lerpFactor;

        prevX = particle.x;
        prevY = particle.y;

        const el = trailElsRef.current[idx];
        if (el) {
          el.style.transform = `translate3d(${particle.x}px, ${particle.y}px, 0)`;
          el.style.opacity = `${(0.28 - idx * 0.07) * trailAlpha}`;
        }
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      document.documentElement.removeEventListener("mouseenter", handleMouseEnter);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [mounted, isFinePointer, prefersReducedMotion, isVisible]);

  // Don't render on mobile, touch devices, or if user prefers reduced motion
  if (!mounted || !isFinePointer || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-[9999] transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      {/* Trailing Particles (Section 2: 3–4 tiny trailing particles max) */}
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => {
            trailElsRef.current[i] = el;
          }}
          className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-[#003366] pointer-events-none will-change-transform"
          style={{
            transform: "translate3d(-100px, -100px, 0)",
            opacity: 0,
            transition: "opacity 0.2s ease"
          }}
        />
      ))}

      {/* Outer Smooth Following Ring */}
      <div
        ref={ringElRef}
        className={`absolute rounded-full border pointer-events-none will-change-transform transition-all duration-200 ease-out flex items-center justify-center ${
          isHovering
            ? "-top-6 -left-6 w-12 h-12 border-[#ea580c] bg-amber-500/10 scale-110 shadow-xs"
            : isClicking
            ? "-top-3.5 -left-3.5 w-7 h-7 border-[#003366] bg-[#003366]/20 scale-95"
            : "-top-4 -left-4 w-8 h-8 border-[#003366]/50 bg-transparent scale-100"
        }`}
        style={{
          transform: "translate3d(-100px, -100px, 0)"
        }}
      />

      {/* Small Central Precision Dot */}
      <div
        ref={dotElRef}
        className={`absolute -top-1 -left-1 w-2 h-2 rounded-full pointer-events-none will-change-transform transition-transform duration-75 ${
          isHovering
            ? "bg-[#ea580c] scale-125 shadow-xs"
            : isClicking
            ? "bg-[#003366] scale-75"
            : "bg-[#003366] scale-100"
        }`}
        style={{
          transform: "translate3d(-100px, -100px, 0)"
        }}
      />
    </div>
  );
};
