"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  MapPin,
  Tag
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { MagneticButton } from "@/components/MagneticButton";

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

export default function RegisterPage() {
  const router = useRouter();
  const { sendOtp } = useAuth();

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("Telangana");
  const [district, setDistrict] = useState("Hyderabad");
  const [citizenCategory, setCitizenCategory] = useState("General Citizen");

  // UI State
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(raw);
    if (error) setError(null);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    if (!cleanName || cleanName.length < 2) {
      setError("Please enter your complete legal name.");
      return;
    }

    if (!mobileNumber || mobileNumber.length !== 10 || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number (e.g., 9848023456).");
      return;
    }

    setLoading(true);
    try {
      const fullMobile = `+91${mobileNumber}`;
      const registrationData = {
        full_name: cleanName,
        mobile: fullMobile,
        email: email.trim() || undefined,
        state,
        district,
        preferred_language: "en",
        citizen_category: citizenCategory,
        is_farmer: citizenCategory.includes("Farmer"),
        is_student: citizenCategory.includes("Student")
      };

      const res = await sendOtp(fullMobile, registrationData);

      // Store pending registration payload in sessionStorage
      if (typeof window !== "undefined") {
        sessionStorage.setItem("bharatsetu_pending_mobile", fullMobile);
        sessionStorage.setItem("bharatsetu_pending_registration", JSON.stringify(registrationData));
        sessionStorage.setItem("bharatsetu_redirect", "/home");
        const cooldownTime = Date.now() + (res.resendAfter || 30) * 1000;
        sessionStorage.setItem("bharatsetu_resend_cooldown", String(cooldownTime));
      }

      // Navigate to OTP verification page
      router.push(`/verify-otp?mobile=${encodeURIComponent(fullMobile)}`);
    } catch (err: any) {
      setError(
        err?.message || "Unable to send registration OTP. Please verify your mobile number and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-12">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-9 shadow-xl stagger-1">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-bharat-navy to-bharat-blue text-white flex items-center justify-center mx-auto mb-3.5 shadow-lg shadow-blue-900/20">
            <UserPlus className="w-7 h-7 text-bharat-saffron" />
          </div>
          <p className="text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            New Citizen Enrollment
          </p>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Create your BharatSetu AI Account
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Join the unified public platform to discover welfare schemes and track civic grievances.
          </p>
        </div>

        {/* Alert Error Box */}
        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start space-x-2 animate-error-shake"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium leading-relaxed">{error}</div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label htmlFor="full-name" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Full Legal Name <span className="text-red-500">*</span>
            </label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Aaditya Sharma"
              required
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-bharat-blue focus:ring-4 focus:ring-blue-100 outline-none transition-all"
            />
          </div>

          {/* Mobile Number with +91 */}
          <div>
            <label htmlFor="reg-mobile" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Mobile Number (WhatsApp) <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center rounded-2xl border-2 border-slate-200 bg-slate-50 focus-within:border-bharat-blue focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 transition-all overflow-hidden">
              <span className="px-4 py-3 bg-slate-100 border-r border-slate-200 text-xs font-bold text-slate-700 flex items-center space-x-1.5 shrink-0">
                <span className="text-base leading-none">🇮🇳</span>
                <span className="font-mono text-sm">+91</span>
              </span>
              <input
                id="reg-mobile"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={mobileNumber}
                onChange={handleMobileChange}
                placeholder="10-digit mobile number"
                className="w-full px-4 py-3 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none tracking-wider"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              OTP will be sent via WhatsApp to verify this mobile number.
            </p>
          </div>

          {/* Optional Email */}
          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Email Address <span className="text-slate-400 font-normal lowercase">(optional)</span>
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., citizen@example.in"
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-bharat-blue focus:ring-4 focus:ring-blue-100 outline-none transition-all"
            />
          </div>

          {/* Location State & District */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label htmlFor="reg-state" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-bharat-blue" />
                <span>State</span>
              </label>
              <select
                id="reg-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-bharat-blue outline-none transition-all"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-district" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-bharat-saffron" />
                <span>District</span>
              </label>
              <input
                id="reg-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g., Hyderabad"
                required
                className="w-full px-3.5 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-bharat-blue outline-none transition-all"
              />
            </div>
          </div>

          {/* Citizen Category */}
          <div className="pt-1">
            <label htmlFor="reg-category" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5 text-purple-600" />
              <span>Citizen Welfare Category</span>
            </label>
            <select
              id="reg-category"
              value={citizenCategory}
              onChange={(e) => setCitizenCategory(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-bharat-blue outline-none transition-all"
            >
              {CITIZEN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Used strictly to calculate income ceiling thresholds and personalize scheme grants.
            </p>
          </div>

          {/* Primary Submit Button */}
          <div className="pt-3">
            <MagneticButton strength={0.14} className="w-full">
              <button
                type="submit"
                disabled={loading || mobileNumber.length !== 10 || !fullName.trim()}
                className="btn-premium w-full py-4 bg-bharat-navy hover:bg-slate-900 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-md flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-bharat-saffron" />
                    <span>Dispatching WhatsApp OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Register with OTP</span>
                    <ArrowRight className="w-4 h-4 text-bharat-saffron" />
                  </>
                )}
              </button>
            </MagneticButton>
          </div>
        </form>

        {/* Existing User Login Link */}
        <div className="text-center mt-7 pt-5 border-t border-slate-100 text-xs text-slate-500">
          <span>Already registered with BharatSetu AI? </span>
          <Link href="/login" className="font-bold text-bharat-blue hover:underline">
            Sign In here
          </Link>
        </div>

        {/* DPDP Notice & Links */}
        <div className="mt-6 text-center space-y-2">
          <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Digital Personal Data Protection (DPDP) Act Compliant</span>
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
