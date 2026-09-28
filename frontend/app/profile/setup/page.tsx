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
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Building2,
  Sparkles
} from "lucide-react";

const INDIAN_STATES_DISTRICTS: Record<string, string[]> = {
  Telangana: ["Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Nalgonda"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada (NTR)", "Guntur", "Tirupati", "Kurnool", "Nellore", "Ananthapuramu", "Kakinada"],
  Maharashtra: ["Mumbai City", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad (Chhatrapati Sambhajinagar)"],
  Karnataka: ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi"],
  Delhi: ["New Delhi", "Central Delhi", "South Delhi", "North Delhi", "East Delhi", "West Delhi"],
  "Uttar Pradesh": ["Lucknow", "Varanasi", "Noida (Gautam Buddha Nagar)", "Kanpur", "Prayagraj", "Agra", "Meerut", "Gorakhpur"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga"],
  "West Bengal": ["Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Darjeeling", "Siliguri"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  Kerala: ["Thiruvananthapuram", "Kochi (Ernakulam)", "Kozhikode", "Thrissur", "Kollam"],
  Punjab: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Bathinda"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"],
  Odisha: ["Bhubaneswar (Khurdha)", "Cuttack", "Rourkela (Sundargarh)", "Puri", "Sambalpur"]
};

export default function ProfileSetupPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("Telangana");
  const [district, setDistrict] = useState("Hyderabad");
  const [mandal, setMandal] = useState("");
  const [village, setVillage] = useState("");
  const [pincode, setPincode] = useState("");
  const [preferredLang, setPreferredLang] = useState("en");

  // Welfare demographics
  const [citizenCategory, setCitizenCategory] = useState("General Citizen");
  const [isFarmer, setIsFarmer] = useState(false);
  const [isStudent, setIsStudent] = useState(false);
  const [isSeniorCitizen, setIsSeniorCitizen] = useState(false);
  const [isBpl, setIsBpl] = useState(false);
  const [hasDisability, setHasDisability] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setEmail(user.email || "");
      if (user.profile) {
        if (user.profile.state) setState(user.profile.state);
        if (user.profile.district) setDistrict(user.profile.district);
        if (user.profile.pin_code) setPincode(user.profile.pin_code);
        if (user.profile.preferred_language) setPreferredLang(user.profile.preferred_language);
        if (user.profile.social_category) setCitizenCategory(user.profile.social_category);
        setIsFarmer(!!user.profile.is_farmer);
        setIsStudent(!!user.profile.is_student);
        setIsSeniorCitizen(!!user.profile.is_senior_citizen);
        setIsBpl(!!user.profile.is_bpl);
        setHasDisability(!!user.profile.has_disability);
      }
    }
  }, [user]);

  const handleStateChange = (newState: string) => {
    setState(newState);
    const districts = INDIAN_STATES_DISTRICTS[newState] || ["General District"];
    setDistrict(districts[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please provide your full legal name.");
      return;
    }
    if (!pincode || !/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit Indian Postal PIN Code.");
      return;
    }

    setLoading(true);
    try {
      await api.users.updateProfile({
        full_name: fullName.trim(),
        email: email.trim() || undefined,
        profile: {
          state,
          district,
          pin_code: pincode.trim(),
          preferred_language: preferredLang,
          social_category: citizenCategory,
          is_farmer: isFarmer,
          is_student: isStudent,
          is_senior_citizen: isSeniorCitizen,
          is_bpl: isBpl,
          has_disability: hasDisability
        }
      });

      if (preferredLang !== language) {
        setLanguage(preferredLang as any);
      }

      await refreshUser();
      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    } catch (err: any) {
      setError(err?.message || "Failed to complete profile onboarding. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-orange-50/20 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Verified Citizen Registration • Viksit Bharat 2047
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Complete Your Citizen Profile
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tell us your location and preferences so BharatSetu AI can match you with personalized government welfare schemes and route local grievances to the correct municipal officer.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-rose-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-emerald-800">
              Profile configured successfully! Redirecting to your Citizen Dashboard...
            </p>
          </div>
        )}

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {/* Section 1: Basic Identity */}
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <UserIcon className="w-4 h-4 text-orange-600" />
                Personal Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Chandra Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. ramesh.sharma@example.in"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Section 2: Regional Jurisdiction */}
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <MapPin className="w-4 h-4 text-orange-600" />
                Administrative Jurisdiction
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    State / Union Territory *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none bg-white"
                  >
                    {Object.keys(INDIAN_STATES_DISTRICTS).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    District *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none bg-white"
                  >
                    {(INDIAN_STATES_DISTRICTS[state] || ["General District"]).map((dst) => (
                      <option key={dst} value={dst}>
                        {dst}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Mandal / Tehsil / Ward
                  </label>
                  <input
                    type="text"
                    value={mandal}
                    onChange={(e) => setMandal(e.target.value)}
                    placeholder="e.g. Serilingampally / Ward 104"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    PIN Code (6 digits) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="e.g. 500081"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Section 3: Language & Accessibility */}
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Globe className="w-4 h-4 text-orange-600" />
                Language & Welfare Category
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none bg-white"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="mr">मराठी (Marathi)</option>
                    <option value="bn">বাংলা (Bengali)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Citizen Category
                  </label>
                  <select
                    value={citizenCategory}
                    onChange={(e) => setCitizenCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none bg-white"
                  >
                    <option value="General Citizen">General Citizen</option>
                    <option value="Farmer / Agricultural Worker">Farmer / Agricultural Worker</option>
                    <option value="Student / Youth">Student / Youth</option>
                    <option value="Senior Citizen (60+ yrs)">Senior Citizen (60+ yrs)</option>
                    <option value="Women Entrepreneur / SHG">Women Entrepreneur / SHG</option>
                    <option value="Artisan / Street Vendor">Artisan / Street Vendor</option>
                    <option value="Divyangjan (PwD)">Divyangjan (PwD)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 4: Eligibility Checkboxes */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                Scheme Recommendation Tags (Optional)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFarmer}
                    onChange={(e) => setIsFarmer(e.target.checked)}
                    className="w-4 h-4 rounded text-orange-600 border-slate-300 focus:ring-orange-500"
                  />
                  <span className="text-slate-700 font-medium">Farmer / Landholder (PM-KISAN, PMFBY)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isStudent}
                    onChange={(e) => setIsStudent(e.target.checked)}
                    className="w-4 h-4 rounded text-orange-600 border-slate-300 focus:ring-orange-500"
                  />
                  <span className="text-slate-700 font-medium">Student / Jobseeker (NSP, SWAYAM)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSeniorCitizen}
                    onChange={(e) => setIsSeniorCitizen(e.target.checked)}
                    className="w-4 h-4 rounded text-orange-600 border-slate-300 focus:ring-orange-500"
                  />
                  <span className="text-slate-700 font-medium">Senior Citizen (APY, Old-age pension)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasDisability}
                    onChange={(e) => setHasDisability(e.target.checked)}
                    className="w-4 h-4 rounded text-orange-600 border-slate-300 focus:ring-orange-500"
                  />
                  <span className="text-slate-700 font-medium">Divyangjan / Assistive Needs (ADIP)</span>
                </label>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="text-xs text-slate-500 hover:text-slate-800 underline transition-colors"
              >
                Skip for now and go to Dashboard
              </button>

              <button
                type="submit"
                disabled={loading || success}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-50"
              >
                {loading ? "Saving Profile..." : "Complete Setup & Launch Dashboard"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
