"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  Lock,
  RefreshCw,
  Phone
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { OtpInput } from "@/components/OtpInput";
import { MagneticButton } from "@/components/MagneticButton";

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp, resendOtp } = useAuth();

  const [mobileNumber, setMobileNumber] = useState("");
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [redirectPath, setRedirectPath] = useState("/home");

  const [otpValue, setOtpValue] = useState("");
  const [resendCooldown, setResendCooldown] = useState(30);
  const [resendCount, setResendCount] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Initialize from sessionStorage or query param
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedMobile = sessionStorage.getItem("bharatsetu_pending_mobile");
      const paramMobile = searchParams.get("mobile");
      const activeMobile = storedMobile || paramMobile;

      if (!activeMobile) {
        // No pending authentication session, redirect to login
        router.replace("/login");
        return;
      }

      setMobileNumber(activeMobile);

      const storedReg = sessionStorage.getItem("bharatsetu_pending_registration");
      if (storedReg) {
        try {
          setRegistrationData(JSON.parse(storedReg));
        } catch {}
      }

      const storedRedirect = sessionStorage.getItem("bharatsetu_redirect") || searchParams.get("redirect");
      if (storedRedirect) {
        setRedirectPath(storedRedirect);
      }

      const cooldownTarget = sessionStorage.getItem("bharatsetu_resend_cooldown");
      if (cooldownTarget) {
        const remaining = Math.max(0, Math.ceil((Number(cooldownTarget) - Date.now()) / 1000));
        setResendCooldown(remaining > 0 ? remaining : 0);
      } else {
        setResendCooldown(30);
      }
    }
  }, [router, searchParams]);

  // Countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCooldown]);

  // Mask mobile number: +91 98480 23456 -> +91 ******3456
  const getMaskedMobile = (mob: string) => {
    if (!mob) return "+91 ******XXXX";
    const digits = mob.replace(/\D/g, "");
    if (digits.length >= 10) {
      const last4 = digits.slice(-4);
      return `+91 ******${last4}`;
    }
    return mob;
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const cleanOtp = otpValue.trim();
    if (cleanOtp.length !== 6 || !/^\d{6}$/.test(cleanOtp)) {
      setError("Please enter the complete 6-digit OTP received on WhatsApp.");
      return;
    }

    setLoading(true);
    try {
      const user = await verifyOtp(mobileNumber, cleanOtp, registrationData);

      // Clear pending storage
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("bharatsetu_pending_mobile");
        sessionStorage.removeItem("bharatsetu_pending_registration");
        sessionStorage.removeItem("bharatsetu_resend_cooldown");
        sessionStorage.removeItem("bharatsetu_redirect");
      }

      setSuccessNotice("Verification successful! Opening BharatSetu AI...");

      // Route based on role
      setTimeout(() => {
        if (user.role === "OFFICER") {
          router.replace("/officer/dashboard");
        } else if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
          router.replace("/admin/dashboard");
        } else {
          router.replace(redirectPath || "/home");
        }
      }, 600);
    } catch (err: any) {
      setError(err?.message || "Incorrect OTP. Please check the WhatsApp message and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;
    if (resendCount >= 3) {
      setError("Maximum OTP resend requests reached. Please wait a few minutes or re-enter your mobile number.");
      return;
    }

    setError(null);
    setResending(true);
    try {
      const res = await resendOtp(mobileNumber);
      const cooldownSec = res.resendAfter || 30;
      setResendCooldown(cooldownSec);
      setResendCount((c) => c + 1);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("bharatsetu_resend_cooldown", String(Date.now() + cooldownSec * 1000));
      }
      setSuccessNotice("A fresh verification code has been dispatched to your WhatsApp.");
      setOtpValue("");
    } catch (err: any) {
      setError(err?.message || "Unable to resend OTP right now. Please try again shortly.");
    } finally {
      setResending(false);
    }
  };

  const handleChangeMobile = () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("bharatsetu_pending_mobile");
      sessionStorage.removeItem("bharatsetu_pending_registration");
      sessionStorage.removeItem("bharatsetu_resend_cooldown");
    }
    router.push("/login");
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl stagger-1">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-900/20">
            {/* WhatsApp Phone Icon */}
            <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Verify your mobile number
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            We sent a verification code to WhatsApp.
          </p>

          {/* Masked Mobile Badge */}
          <div className="inline-flex items-center space-x-2 mt-3 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold font-mono shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{getMaskedMobile(mobileNumber)}</span>
          </div>
        </div>

        {/* Alert Error Box */}
        {error && (
          <div
            role="alert"
            className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start space-x-2 animate-error-shake"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium leading-relaxed">{error}</div>
          </div>
        )}

        {/* Success Notice */}
        {successNotice && !error && (
          <div className="mb-5 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center space-x-2 animate-success-pop">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successNotice}</span>
          </div>
        )}

        {/* OTP Input Form */}
        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label htmlFor="otp-input-0" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Enter 6-Digit Code
              </label>
              <button
                type="button"
                onClick={handleChangeMobile}
                className="text-[11px] font-bold text-bharat-blue hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Wrong Number?</span>
              </button>
            </div>

            <OtpInput
              value={otpValue}
              onChange={(val) => {
                setOtpValue(val);
                if (error) setError(null);
              }}
              onComplete={(code) => {
                setOtpValue(code);
              }}
              disabled={loading}
              hasError={!!error}
            />
          </div>

          <div className="space-y-3">
            <MagneticButton strength={0.14} className="w-full">
              <button
                type="submit"
                disabled={loading || otpValue.length !== 6}
                className="btn-premium w-full py-3.5 bg-bharat-blue hover:bg-bharat-navy disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying with Wakit...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </MagneticButton>

            {/* Resend Cooldown Section */}
            <div className="text-center pt-2">
              {resendCooldown > 0 ? (
                <p className="text-xs text-slate-500 font-medium">
                  Resend available in{" "}
                  <span className="font-bold text-bharat-blue">{resendCooldown} seconds</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending || resendCount >= 3}
                  className="text-xs font-bold text-bharat-blue hover:underline disabled:opacity-50 inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} />
                  <span>{resending ? "Dispatching..." : "Resend OTP on WhatsApp"}</span>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Security Notice */}
        <div className="mt-8 pt-5 border-t border-slate-100 text-center">
          <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>End-to-End Encrypted via WhatsApp Business Gateway</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="w-8 h-8 border-4 border-bharat-navy border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <VerifyOtpContent />
    </React.Suspense>
  );
}
