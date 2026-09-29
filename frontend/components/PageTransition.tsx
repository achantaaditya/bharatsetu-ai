"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const pathname = usePathname();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitionStage, setTransitionStage] = useState<"enter" | "idle">("idle");
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setIsReducedMotion(motionQuery.matches);
    }
  }, []);

  useEffect(() => {
    setDisplayChildren(children);
    setTransitionStage("enter");

    const timer = setTimeout(() => {
      setTransitionStage("idle");
    }, 320);

    return () => clearTimeout(timer);
  }, [pathname, children]);

  if (isReducedMotion) {
    return <>{children}</>;
  }

  return (
    <div
      key={pathname}
      className={`w-full flex-1 flex flex-col will-change-transform ${
        transitionStage === "enter" ? "animate-page-enter" : ""
      }`}
    >
      {displayChildren}
    </div>
  );
};
