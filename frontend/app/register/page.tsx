"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  ArrowRight,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Phone,
  RotateCcw,
  Info,
  MapPin,
  Languages,
  UserCheck
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { OtpInput } from "@/components/OtpInput";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi (NCT)",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry"
];

const CITIZEN_CATEGORIES = [
  "General Citizen",
  "Farmer / Agriculturalist",
  "Student / Youth",
  "Senior Citizen",
  "Differently Abled (Divyangjan)",
  "Women Entrepreneur / SHG",
  "Micro Business / MSME Owner",
  "Daily Wage / Unorganized Worker"
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी (Hindi)" },
  { code: "te", name: "తెలుగు (Telugu)" },
  { code: "ta", name: "தமிழ் (Tamil)" },
  { code: "kn", name: "ಕನ್ನಡ (Kannada)" },
  { code: "mr", name: "मराठी (Marathi)" },
  { code: "bn", name: "বাংলা (Bengali)" },
  { code: "gu", name: "ગુજરાતી (Gujarati)" }
];

export default function RegisterPage() {
  const router = useRouter();
  const { sendOtp, verifyOtp, resendOtp } = useAuth();

  // Multi-step Registration: Step 1 (Profile) -> Step 2 (OTP Verification)
  const [step, setStep] = useState<1 | 2>(1);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("Telangana");
  const [district, setDistrict] = useState("Hyderabad");
  const [language, setLanguage] = useState("en");
  const [citizenCategory, setCitizenCategory] = useState("General Citizen");

  // OTP State
  const [otpValue, setOtpValue] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // UI State
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Countdown timer for resend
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

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(raw);
    if (error) setError(null);
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your full name as per Aadhaar or official ID.");
      return;
    }

    if (!mobileNumber || mobileNumber.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const registrationData = {
        full_name: fullName.trim(),
        mobile: fullMobile,
        email: email.trim() || undefined,
        state,
        district,
        preferred_language: language,
        citizen_category: citizenCategory,
        is_farmer: citizenCategory.includes("Farmer"),
        is_student: citizenCategory.includes("Student")
      };

      const res = await sendOtp(fullMobile, registrationData);
      setStep(2);
      setResendCooldown(res.resendAfter || 60);
      setIsDemoMode(!!res.isDemoMode);
      setSuccessNotice("OTP sent to +91 XXXXX XXXXX");
    } catch (err: any) {
      setError(err.message || "We couldn't send the OTP right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (!otpValue || otpValue.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const registrationData = {
        full_name: fullName.trim(),
        mobile: fullMobile,
        email: email.trim() || undefined,
        state,
        district,
        preferred_language: language,
        citizen_category: citizenCategory,
        is_farmer: citizenCategory.includes("Farmer"),
        is_student: citizenCategory.includes("Student")
      };

      await verifyOtp(fullMobile, otpValue, registrationData);
      router.push("/dashboard");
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
      setSuccessNotice("A fresh OTP has been sent to +91 XXXXX XXXXX");
      setOtpValue("");
    } catch (err: any) {
      setError(err.message || "We couldn't send the OTP right now. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handleQuickFill = () => {
    setFullName("Suresh Verma");
    setMobileNumber("9848023456");
    setEmail("suresh.verma@example.in");
    setState("Telangana");
    setDistrict("Hyderabad");
    setLanguage("en");
    setCitizenCategory("Farmer / Agriculturalist");
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-10">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-bharat-navy text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <UserPlus className="w-6 h-6 text-bharat-saffron" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Citizen Registration
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {step === 1
              ? "Join BharatSetu AI to discover government schemes, scholarships, and file civic grievances."
              : "Verify your mobile number with the one-time password sent via SMS."}
          </p>

          {/* Stepper indicator */}
          <div className="flex items-center justify-center space-x-2 mt-4">
            <div className="flex items-center space-x-1.5">
              <span
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                  step === 1
                    ? "bg-bharat-blue text-white"
                    : "bg-emerald-600 text-white"
                }`}
              >
                {step > 1 ? "✓" : "1"}
              </span>
              <span className={`text-xs font-bold ${step === 1 ? "text-slate-900" : "text-emerald-700"}`}>
                Citizen Details
              </span>
            </div>
            <span className="w-6 h-0.5 bg-slate-200" />
            <div className="flex items-center space-x-1.5">
              <span
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                  step === 2
                    ? "bg-bharat-blue text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                2
              </span>
              <span className={`text-xs font-bold ${step === 2 ? "text-slate-900" : "text-slate-400"}`}>
                OTP Verification
              </span>
            </div>
          </div>
        </div>

        {/* Demo Mode Badge */}
        {isDemoMode && step === 2 && (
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
        {successNotice && !error && step === 2 && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successNotice}</span>
          </div>
        )}

        {/* ================= STEP 1: CITIZEN PROFILE FORM ================= */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleQuickFill}
                className="text-[11px] font-bold text-bharat-blue hover:underline flex items-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Auto-fill Demo Citizen</span>
              </button>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
              />
            </div>

            <div>
              <label htmlFor="reg-mobile" className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center rounded-xl border-2 border-slate-200 bg-slate-50 focus-within:border-bharat-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all overflow-hidden">
                <span className="px-3 py-2.5 bg-slate-100 border-r border-slate-200 text-xs font-bold text-slate-700 flex items-center space-x-1 shrink-0">
                  <span>🇮🇳</span>
                  <span>+91</span>
                </span>
                <input
                  id="reg-mobile"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  required
                  value={mobileNumber}
                  onChange={handleMobileChange}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 bg-transparent text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700 mb-1">
                Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ramesh.kumar@example.in"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State / UT</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-bharat-blue"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-bharat-blue"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Citizen Category</label>
                <select
                  value={citizenCategory}
                  onChange={(e) => setCitizenCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-bharat-blue"
                >
                  {CITIZEN_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || mobileNumber.length !== 10}
              className="w-full py-3.5 mt-2 bg-bharat-blue hover:bg-bharat-navy disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending Verification Code...</span>
                </>
              ) : (
                <>
                  <span>Continue to OTP Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ================= STEP 2: OTP VERIFICATION ================= */}
        {step === 2 && (
          <form onSubmit={handleVerifyAndRegister} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-slate-700">
                  Enter 6-Digit Code
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtpValue("");
                    setError(null);
                  }}
                  className="text-[11px] font-bold text-bharat-blue hover:underline flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Edit Details</span>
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
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Activating Citizen Account...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Complete Registration</span>
                    <CheckCircle2 className="w-4 h-4" />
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

        {/* Footer Link */}
        <div className="text-center mt-6 text-xs text-slate-500 border-t border-slate-100 pt-4">
          <span>Already have an account? </span>
          <Link href="/login" className="font-bold text-bharat-blue hover:underline">
            Sign In with OTP
          </Link>
        </div>
      </div>
    </div>
  );
}
