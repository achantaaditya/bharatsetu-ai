"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LogIn,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Phone,
  RefreshCw,
  Lock,
  UserCheck,
  Briefcase,
  Building,
  Sparkles
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { MagneticButton } from "@/components/MagneticButton";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { sendOtp, login } = useAuth();

  const [mobileNumber, setMobileNumber] = useState("");
  const [redirectPath, setRedirectPath] = useState("/home");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [personaLoading, setPersonaLoading] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const red = searchParams.get("redirect");
      if (red) setRedirectPath(red);
    }
  }, [searchParams]);

  // Clean input to only 10 digits
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(raw);
    if (error) setError(null);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate 10-digit Indian mobile number according to DoT standards (starts with 6, 7, 8, 9)
    if (!mobileNumber || mobileNumber.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number (e.g., 9848023456).");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const res = await sendOtp(fullMobile);

      // Save pending authentication state to sessionStorage
      if (typeof window !== "undefined") {
        sessionStorage.setItem("bharatsetu_pending_mobile", fullMobile);
        sessionStorage.setItem("bharatsetu_redirect", redirectPath);
        const cooldownTime = Date.now() + (res.resendAfter || 30) * 1000;
        sessionStorage.setItem("bharatsetu_resend_cooldown", String(cooldownTime));
      }

      // Navigate to OTP verification page
      router.push(`/verify-otp?mobile=${encodeURIComponent(fullMobile)}`);
    } catch (err: any) {
      setError(
        err?.message || "Unable to send verification OTP right now. Please verify your mobile number and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // P8: Hackathon Evaluator Quick Access (Role Simulation)
  const handlePersonaLogin = async (persona: "citizen" | "officer" | "admin") => {
    setPersonaLoading(persona);
    setError(null);
    try {
      if (persona === "citizen") {
        await login("citizen@bharatsetu.in", "demo");
        router.push("/home");
      } else if (persona === "officer") {
        await login("officer@bharatsetu.in", "demo");
        router.push("/officer/dashboard");
      } else if (persona === "admin") {
        await login("admin@bharatsetu.in", "demo");
        router.push("/impact");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to initialize persona session.");
    } finally {
      setPersonaLoading(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6 stagger-1">
        {/* Brand Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#003366] to-blue-700 text-white flex items-center justify-center mx-auto mb-3.5 shadow-lg shadow-blue-900/20">
            {/* Ashoka Chakra SVG Emblem */}
            <svg className="w-8 h-8 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M5.6 18.4l4.2-4.2M14.2 9.8l4.2-4.2" />
            </svg>
          </div>
          <p className="text-xs font-bold text-[#003366] uppercase tracking-wider mb-1">
            Welcome Back
          </p>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Login to BharatSetu AI
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Enter your mobile number to receive a secure WhatsApp verification passcode.
          </p>
        </div>

        {/* Alert Error Box */}
        {error && (
          <div
            role="alert"
            className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start space-x-2 animate-error-shake"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium leading-relaxed">{error}</div>
          </div>
        )}

        {/* Real WhatsApp OTP Login Form */}
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label htmlFor="mobile" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Mobile Number
            </label>
            <div className="flex items-center rounded-2xl border-2 border-slate-200 bg-slate-50 focus-within:border-[#003366] focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 transition-all duration-200 overflow-hidden">
              <span className="px-4 py-3 bg-slate-100 border-r border-slate-200 text-xs font-bold text-slate-700 flex items-center space-x-1.5 shrink-0">
                <span className="text-base leading-none">🇮🇳</span>
                <span className="font-mono text-sm">+91</span>
              </span>
              <input
                id="mobile"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={mobileNumber}
                onChange={handleMobileChange}
                placeholder="Enter 10-digit mobile number"
                aria-label="10-digit Indian Mobile Number"
                className="w-full px-4 py-3.5 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-hidden tracking-wider"
                autoFocus
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>A 6-digit OTP will be dispatched instantly via Wakit WhatsApp</span>
            </p>
          </div>

          <MagneticButton strength={0.14} className="w-full">
            <button
              type="submit"
              disabled={loading || mobileNumber.length !== 10}
              className="btn-premium w-full py-3.5 bg-[#003366] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center space-x-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending WhatsApp OTP...</span>
                </>
              ) : (
                <>
                  <span>Send WhatsApp OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </MagneticButton>
        </form>

        {/* P8: HACKATHON DEMO / EVALUATION PERSONAS */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Hackathon Evaluation Personas
            </span>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
              Demo Access
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Allows evaluators to test multi-stakeholder workflows (Citizen grievance, Officer resolution, and Municipal metrics) on a single test device.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <button
              onClick={() => handlePersonaLogin("citizen")}
              disabled={!!personaLoading}
              className="card-interactive p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <UserCheck className="w-3.5 h-3.5 text-[#003366]" />
                <span>Citizen</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">Aditya Rao</p>
            </button>

            <button
              onClick={() => handlePersonaLogin("officer")}
              disabled={!!personaLoading}
              className="card-interactive p-2.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100 hover:border-amber-300 text-left cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                <span>Nodal Officer</span>
              </div>
              <p className="text-[10px] text-amber-800 mt-0.5">Rajesh Kumar</p>
            </button>

            <button
              onClick={() => handlePersonaLogin("admin")}
              disabled={!!personaLoading}
              className="card-interactive p-2.5 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-100 hover:border-purple-300 text-left cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
                <Building className="w-3.5 h-3.5 text-purple-700" />
                <span>Commissioner</span>
              </div>
              <p className="text-[10px] text-purple-800 mt-0.5">Vikram Sethi</p>
            </button>
          </div>
        </div>

        {/* Registration Link */}
        <div className="text-center pt-2 text-xs text-slate-500">
          <span>New to BharatSetu AI? </span>
          <Link href="/register" className="font-bold text-[#003366] hover:underline">
            Register as a Citizen
          </Link>
        </div>

        {/* Footer & DPDP Compliance Notice */}
        <div className="text-center space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Digital Personal Data Protection (DPDP) Act 2023 Compliant</span>
          </div>
          <div className="flex items-center justify-center space-x-3 text-[11px] text-slate-400">
            <Link href="/terms" className="hover:text-slate-600 hover:underline">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-slate-600 hover:underline">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="w-8 h-8 border-4 border-[#003366] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </React.Suspense>
  );
}
