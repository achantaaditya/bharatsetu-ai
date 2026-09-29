"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

// Routes that can be accessed without active WhatsApp OTP authentication
const PUBLIC_PATHS = new Set([
  "/login",
  "/register",
  "/verify-otp",
  "/terms",
  "/privacy",
  "/forgot-password"
]);

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  const isPublic = PUBLIC_PATHS.has(pathname);

  useEffect(() => {
    if (loading) return;

    // 1. Unauthenticated citizen attempting to access a protected route
    if (!user && !isPublic) {
      const redirectParam =
        pathname !== "/" && pathname !== "/home"
          ? `?redirect=${encodeURIComponent(pathname)}`
          : "";
      router.replace(`/login${redirectParam}`);
      return;
    }

    // 2. Authenticated citizen accessing public auth pages or root
    if (
      user &&
      (pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/verify-otp" ||
        pathname === "/")
    ) {
      router.replace("/home");
      return;
    }

    // 3. Role enforcement for Officer & Admin portals
    if (user && pathname.startsWith("/officer")) {
      if (
        user.role !== "OFFICER" &&
        user.role !== "ADMIN" &&
        user.role !== "SUPER_ADMIN"
      ) {
        router.replace("/home");
        return;
      }
    }

    if (user && pathname.startsWith("/admin")) {
      if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
        router.replace("/home");
        return;
      }
    }
  }, [user, loading, pathname, isPublic, router]);

  // If page is public (terms, privacy, login, register, verify-otp), render immediately
  if (isPublic) {
    // If authenticated citizen lands on login/register/verify-otp, show redirecting state
    if (user && (pathname === "/login" || pathname === "/register" || pathname === "/verify-otp")) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-4 border-bharat-navy border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-slate-500">Redirecting to BharatSetu Home...</p>
          </div>
        </div>
      );
    }
    return <>{children}</>;
  }

  // If user is unauthenticated or still loading on a protected route:
  // Strictly PREVENT rendering children to eliminate any flash of protected content
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-bharat-navy border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-600">Securing citizen session...</p>
        </div>
      </div>
    );
  }

  // Authenticated citizen on protected route -> render full application
  return <>{children}</>;
};
