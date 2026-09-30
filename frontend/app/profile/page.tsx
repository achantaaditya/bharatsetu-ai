"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { api } from "@/lib/api";
import { 
  User as UserIcon, 
  MapPin, 
  Globe, 
  Briefcase, 
  ShieldCheck, 
  Check, 
  AlertCircle,
  HelpCircle,
  Lock,
  LogOut
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("Telangana");
  const [district, setDistrict] = useState("Hyderabad");
  const [address, setAddress] = useState("");
  const [preferredLang, setPreferredLang] = useState("en");

  // Demographics
  const [isFarmer, setIsFarmer] = useState(false);
  const [isStudent, setIsStudent] = useState(false);
  const [isSeniorCitizen, setIsSeniorCitizen] = useState(false);
  const [isBpl, setIsBpl] = useState(false);
  const [hasDisability, setHasDisability] = useState(false);
  const [annualIncome, setAnnualIncome] = useState<number | undefined>(undefined);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone(user.phone || "");
      if (user.profile) {
        setState(user.profile.state || "Telangana");
        setDistrict(user.profile.district || "Hyderabad");
        setAddress(user.profile.address || "");
        setPreferredLang(user.profile.preferred_language || language);
        setIsFarmer(!!user.profile.is_farmer);
        setIsStudent(!!user.profile.is_student);
        setIsSeniorCitizen(!!user.profile.is_senior_citizen);
        setIsBpl(!!user.profile.is_bpl);
        setHasDisability(!!user.profile.has_disability);
        setAnnualIncome(user.profile.annual_income || undefined);
      }
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await api.users.updateProfile({
        full_name: fullName,
        phone,
        profile: {
          state,
          district,
          address,
          preferred_language: preferredLang,
          is_farmer: isFarmer,
          is_student: isStudent,
          is_senior_citizen: isSeniorCitizen,
          is_bpl: isBpl,
          has_disability: hasDisability,
          annual_income: annualIncome ? Number(annualIncome) : null
        }
      });

      if (preferredLang !== language) {
        setLanguage(preferredLang as any);
      }

      await refreshUser();
      setMessage({ type: "success", text: "Profile and preferences updated successfully!" });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err?.message || "Failed to update profile. Please try again."
      });
    } finally {
      setSaving(false);
    }
  };

  const INDIAN_STATES = [
    "Andhra Pradesh",
    "Telangana",
    "Karnataka",
    "Tamil Nadu",
    "Maharashtra",
    "Uttar Pradesh",
    "Bihar",
    "Gujarat",
    "Rajasthan",
    "Madhya Pradesh",
    "West Bengal",
    "Odisha",
    "Punjab",
    "Haryana",
    "Delhi NCT"
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 flex flex-col items-center justify-center text-center">
        <div className="w-10 h-10 border-4 border-bharat-navy/20 border-t-bharat-navy rounded-full animate-spin mb-4" />
        <h2 className="text-lg font-semibold text-slate-800">Loading your profile from database...</h2>
        <p className="text-sm text-slate-500 mt-1">Retrieving verified citizen identity from Supabase.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Authentication Required</h2>
        <p className="text-sm text-slate-600 mt-2 mb-6">
          Please sign in to access and manage your verified civic profile and welfare scheme preferences.
        </p>
        <button
          onClick={() => router.push("/login?redirect=/profile")}
          className="w-full py-2.5 px-4 bg-bharat-navy text-white text-sm font-semibold rounded-xl hover:bg-bharat-navy/90 transition shadow-sm"
        >
          Sign In with WhatsApp OTP
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Title */}
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">{t("profile")} & Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal information, demographic eligibility factors for public schemes, and regional language preferences.
        </p>
      </div>

      {message && (
        <div
          className={`mt-6 p-4 rounded-xl flex items-center gap-3 text-sm ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.type === "success" ? (
            <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* AI Personalization Privacy Notice */}
      <div className="mt-6 p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-bharat-navy flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <span className="font-semibold text-bharat-navy">Data Privacy & Scheme Matching:</span> Your demographic criteria (farmer, student, BPL, etc.) are strictly used on-platform to calculate and surface relevant government welfare programs and subsidies tailored to you. They are never sold or shared with commercial entities.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        {/* Basic Information */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
            <UserIcon className="w-5 h-5 text-bharat-navy" />
            <span>Personal Information</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address (Registered)
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full px-3.5 py-2 text-sm bg-slate-100 border border-slate-300 rounded-lg text-slate-500 cursor-not-allowed"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                <span>Account Role</span>
                <span className="text-[10px] text-slate-400 font-normal lowercase tracking-normal">(assigned: not editable)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={user?.role || "CITIZEN"}
                  disabled
                  className="w-full px-3.5 py-2 text-sm bg-slate-100 border border-slate-300 rounded-lg text-slate-500 font-semibold uppercase tracking-wider cursor-not-allowed"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Location & Language */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
            <MapPin className="w-5 h-5 text-bharat-navy" />
            <span>Location & Regional Language</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                State / UT
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                District / Mandal
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Preferred Language
              </label>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Locality / Street Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., Ward 12, Gandhi Nagar, Near Zilla Parishad"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
            />
          </div>
        </div>

        {/* Scheme Matching Demographics */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
            <Briefcase className="w-5 h-5 text-bharat-navy" />
            <span>Scheme Matching Demographics</span>
          </div>

          <p className="text-xs text-slate-500">
            Select all categories applicable to you or your household to receive prioritized recommendations for subsidies, scholarships, and welfare entitlements.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={isFarmer}
                onChange={(e) => setIsFarmer(e.target.checked)}
                className="w-4 h-4 text-bharat-navy rounded focus:ring-bharat-navy border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">Farmer / Agri-Worker</span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={isStudent}
                onChange={(e) => setIsStudent(e.target.checked)}
                className="w-4 h-4 text-bharat-navy rounded focus:ring-bharat-navy border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">Student / Youth</span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={isSeniorCitizen}
                onChange={(e) => setIsSeniorCitizen(e.target.checked)}
                className="w-4 h-4 text-bharat-navy rounded focus:ring-bharat-navy border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">Senior Citizen (60+)</span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={isBpl}
                onChange={(e) => setIsBpl(e.target.checked)}
                className="w-4 h-4 text-bharat-navy rounded focus:ring-bharat-navy border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">BPL / Ration Card Holder</span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={hasDisability}
                onChange={(e) => setHasDisability(e.target.checked)}
                className="w-4 h-4 text-bharat-navy rounded focus:ring-bharat-navy border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">Person with Disability (Divyang)</span>
            </label>
          </div>

          <div className="pt-3">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Annual Household Income (₹ INR Optional)
            </label>
            <input
              type="number"
              value={annualIncome || ""}
              onChange={(e) => setAnnualIncome(e.target.value ? Number(e.target.value) : undefined)}
              placeholder="e.g., 180000"
              className="max-w-xs w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bharat-navy/20 focus:border-bharat-navy"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Used strictly to calculate income ceiling thresholds for government welfare grants.
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-bharat-navy hover:bg-slate-800 rounded-xl shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? "Saving Changes..." : "Save Profile & Preferences"}
          </button>
        </div>
      </form>

      {/* Active Session Management */}
      <div className="mt-8 bg-white p-6 rounded-2xl border border-red-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Active Citizen Session</h3>
          <p className="text-xs text-slate-500 mt-1">
            Authenticated via Wakit WhatsApp OTP. Signing out will clear your session token and lock access to protected citizen portals.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/login");
          }}
          className="px-4 py-2.5 text-xs font-bold text-red-600 hover:text-white bg-red-50 hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of Citizen Session</span>
        </button>
      </div>
    </div>
  );
}
