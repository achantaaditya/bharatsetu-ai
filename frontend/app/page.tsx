"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

/**
 * Root Route Gateway (/)
 * 
 * Provides defense-in-depth routing matching Edge Middleware:
 * - If citizen is authenticated -> redirect to /home
 * - If visitor is unauthenticated -> redirect to /login
 */
export default function RootGateway() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace("/home");
      } else {
        router.replace("/login");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-10 h-10 border-4 border-bharat-navy border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-600">Verifying citizen session...</p>
      </div>
    </div>
  );
}
