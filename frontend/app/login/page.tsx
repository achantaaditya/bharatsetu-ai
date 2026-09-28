"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LogIn,
  Sparkles,
  User,
  Shield,
  AlertCircle,
  ArrowRight,
  Phone,
  RotateCcw,
  CheckCircle2,
  Lock,
  Zap,
  Info,
  KeyRound
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { OtpInput } from "@/components/OtpInput";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, sendOtp, verifyOtp, resendOtp, switchDemoUser, loginAsGuestCitizen } = useAuth();
  const { t } = useLanguage();

  const redirectPath = searchParams.get("redirect") || "/dashboard";

  // Mode: "OTP" (primary) vs "PASSWORD" (secondary for admin/officer)
  const [authMode, setAuthMode] = useState<"OTP" | "PASSWORD">("OTP");

  // OTP Flow state
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpStep, setOtpStep] = useState<"PHONE_ENTRY" | "OTP_VERIFY">("PHONE_ENTRY");
  const [otpValue, setOtpValue] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Password fallback state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI state
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Timer for resend cooldown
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

  // Clean 10-digit mobile number input
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(raw);
    if (error) setError(null);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate 10-digit Indian mobile
    if (!mobileNumber || mobileNumber.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const res = await sendOtp(fullMobile);
      setOtpStep("OTP_VERIFY");
      setResendCooldown(res.resendAfter || 60);
      setIsDemoMode(!!res.isDemoMode);
      setSuccessNotice(`OTP sent to +91 XXXXX XXXXX`);
    } catch (err: any) {
      setError(err.message || "We couldn't send the OTP right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (!otpValue || otpValue.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const user = await verifyOtp(fullMobile, otpValue);
      // Route based on role
      if (user.role === "OFFICER") {
        router.push("/officer/dashboard");
      } else if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push(redirectPath);
      }
    } catch (err: any) {
      setError(err.message || "Incorrect OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const res = await resendOtp(fullMobile);
      setResendCooldown(res.resendAfter || 60);
      setSuccessNotice(`A fresh OTP has been sent to +91 XXXXX XXXXX`);
      setOtpValue("");
    } catch (err: any) {
      setError(err.message || "We couldn't send the OTP right now. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push(redirectPath);
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: "CITIZEN" | "OFFICER" | "ADMIN") => {
    setError(null);
    setLoading(true);
    try {
      await switchDemoUser(role);
      if (role === "OFFICER") router.push("/officer/dashboard");
      else if (role === "ADMIN") router.push("/admin/dashboard");
      else router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in as demo persona.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-bharat-blue text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-900/20">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Sign In to BharatSetu AI</h1>
          <p className="text-xs text-slate-500 mt-1">
            Access citizen services, schemes, scholarships, or report civic issues
          </p>
        </div>

        {/* Auth Mode Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-6 text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => {
              setAuthMode("OTP");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              authMode === "OTP" ? "bg-white text-bharat-blue shadow-xs" : "hover:text-slate-900"
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Mobile OTP (Citizens)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("PASSWORD");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              authMode === "PASSWORD" ? "bg-white text-bharat-blue shadow-xs" : "hover:text-slate-900"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Password / Admin</span>
          </button>
        </div>

        {/* Demo Mode Badge */}
        {isDemoMode && otpStep === "OTP_VERIFY" && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center space-x-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Demo Mode Active: </span>
              <span>Test OTP is <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">123456</code></span>
            </div>
          </div>
        )}

        {/* Alert Error Box */}
        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start space-x-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {/* Success Notice */}
        {successNotice && !error && otpStep === "OTP_VERIFY" && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successNotice}</span>
          </div>
        )}

        {/* ----------------- OTP FLOW ----------------- */}
        {authMode === "OTP" && (
          <>
            {otpStep === "PHONE_ENTRY" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label htmlFor="mobile" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mobile Number
                  </label>
                  <div className="flex items-center rounded-2xl border-2 border-slate-200 bg-slate-50 focus-within:border-bharat-blue focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 transition-all overflow-hidden">
                    <span className="px-4 py-3 bg-slate-100 border-r border-slate-200 text-xs font-bold text-slate-700 flex items-center space-x-1 shrink-0">
                      <span>🇮🇳</span>
                      <span>+91</span>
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
                      className="w-full px-4 py-3 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none tracking-wider"
                      autoFocus
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center space-x-1">
                    <Shield className="w-3 h-3 text-slate-400" />
                    <span>A 6-digit OTP will be sent via SMS for verification</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || mobileNumber.length !== 10}
                  className="w-full py-3.5 bg-bharat-blue hover:bg-bharat-navy disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Send OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold text-slate-700">
                      Enter 6-Digit Code
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep("PHONE_ENTRY");
                        setOtpValue("");
                        setError(null);
                      }}
                      className="text-[11px] font-bold text-bharat-blue hover:underline flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Change Number</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 mb-4">
                    OTP sent to <span className="font-bold text-slate-800">+91 XXXXX XXXXX</span>
                  </p>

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
                  <button
                    type="submit"
                    disabled={loading || otpValue.length !== 6}
                    className="w-full py-3.5 bg-bharat-blue hover:bg-bharat-navy disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Verifying Code...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify OTP & Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    {resendCooldown > 0 ? (
                      <p className="text-xs text-slate-500 font-medium">
                        Resend OTP in <span className="font-bold text-bharat-blue">{resendCooldown} seconds</span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resending}
                        className="text-xs font-bold text-bharat-blue hover:underline disabled:opacity-50"
                      >
                        {resending ? "Sending..." : "Resend OTP"}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </>
        )}

        {/* ----------------- PASSWORD FLOW (SECONDARY) ----------------- */}
        {authMode === "PASSWORD" && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@bharatsetu.gov.in"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Sign In with Password</span>
              )}
            </button>
          </form>
        )}

        {/* Demo Fast Logins Section */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center mb-3">
            Evaluation Personas (Viksit Bharat Prototype)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("CITIZEN")}
              className="py-2 px-1 text-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700 transition-all"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("OFFICER")}
              className="py-2 px-1 text-center bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-[11px] font-bold text-blue-800 transition-all"
            >
              Nodal Officer
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("ADMIN")}
              className="py-2 px-1 text-center bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl text-[11px] font-bold text-purple-800 transition-all"
            >
              Administrator
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <div className="text-center mt-6 text-xs text-slate-500">
          <span>New to BharatSetu AI? </span>
          <Link href="/register" className="font-bold text-bharat-blue hover:underline">
            Register as a Citizen
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50">
          <div className="w-10 h-10 border-4 border-bharat-blue border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
