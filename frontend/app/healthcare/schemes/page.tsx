"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  HeartPulse,
  ShieldCheck,
  FileText,
  ExternalLink,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Search,
  BadgeAlert,
  Info
} from "lucide-react";
import { api } from "@/lib/api";
import { HealthScheme } from "@/lib/db/types";
import { Sidebar } from "@/components/Sidebar";

const INDIAN_STATES = [
  "All India",
  "Telangana",
  "Andhra Pradesh",
  "Delhi",
  "Maharashtra",
  "Karnataka"
];

const SOCIAL_CATEGORIES = ["ALL", "BPL", "EWS", "SC", "ST", "OBC", "GENERAL"];

const INCOME_SLABS = [
  { value: "ALL", label: "Any Income Level" },
  { value: "BELOW_1L", label: "Below ₹1,00,000 / year" },
  { value: "1L_TO_2.5L", label: "₹1 Lakh - ₹2.5 Lakhs / year" },
  { value: "2.5L_TO_5L", label: "₹2.5 Lakhs - ₹5 Lakhs / year" },
  { value: "5L_TO_8L", label: "₹5 Lakhs - ₹8 Lakhs / year" },
  { value: "ABOVE_8L", label: "Above ₹8 Lakhs / year" }
];

export default function HealthSchemesPage() {
  const [schemes, setSchemes] = useState<HealthScheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Citizen Eligibility Inputs
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string>("ALL");
  const [state, setState] = useState<string>("All India");
  const [category, setCategory] = useState<string>("ALL");
  const [incomeRange, setIncomeRange] = useState<string>("ALL");
  const [isSenior70Plus, setIsSenior70Plus] = useState<boolean>(false);
  const [hasDisability, setHasDisability] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchSchemes = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.health.searchSchemes({
        age_group: age ? (parseInt(age) >= 70 ? "70+" : parseInt(age) >= 60 ? "60-69" : "ADULT") : undefined,
        gender: gender !== "ALL" ? gender : undefined,
        state: state !== "All India" ? state : undefined,
        citizen_category: category !== "ALL" ? category : undefined,
        income_range: incomeRange !== "ALL" ? incomeRange : undefined,
        is_senior_citizen: isSenior70Plus,
        has_disability: hasDisability
      });

      // Filter by search query client-side if entered
      let list: HealthScheme[] = Array.isArray(data) ? data : (data as any)?.schemes || [];
      if (searchQuery.trim()) {
        const sq = searchQuery.toLowerCase();
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(sq) ||
            s.description.toLowerCase().includes(sq) ||
            s.benefits.toLowerCase().includes(sq)
        );
      }
      setSchemes(list);
    } catch (err) {
      console.error("Failed to fetch health schemes:", err);
      setError("Unable to retrieve health welfare schemes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [gender, state, category, incomeRange, isSenior70Plus, hasDisability]);

  // Handle senior 70+ toggle sync with age
  const handleSeniorToggle = (checked: boolean) => {
    setIsSenior70Plus(checked);
    if (checked && (!age || parseInt(age) < 70)) {
      setAge("72");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  const handleResetFilters = () => {
    setAge("");
    setGender("ALL");
    setState("All India");
    setCategory("ALL");
    setIncomeRange("ALL");
    setIsSenior70Plus(false);
    setHasDisability(false);
    setSearchQuery("");
    setTimeout(() => {
      api.health.getSchemes().then(setSchemes).catch(() => {});
    }, 50);
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-4">
          <Link href="/healthcare" className="hover:text-bharat-navy transition-colors">
            Healthcare Hub
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-800">Health Assurance & Welfare Schemes</span>
        </div>

        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>National Health Assurance & Coverage Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Government Health Scheme Finder
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Evaluate your citizen eligibility across Ayushman Bharat PM-JAY, Senior Citizen (70+) universal coverage, state health trusts, and national maternal/child health programs.
          </p>
        </div>

        {/* Dynamic Eligibility Form */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs mb-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
              <Sparkles className="w-4 h-4 text-bharat-saffron" />
              <span>Smart Citizen Eligibility Evaluator</span>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Age */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Age (Years)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 71"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  aria-label="Filter by Gender"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                >
                  <option value="ALL">All Genders</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* State */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  aria-label="Filter by State"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Social Category */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Social Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by Social Category"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                >
                  {SOCIAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Annual Income */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Annual Family Income
                </label>
                <select
                  value={incomeRange}
                  onChange={(e) => setIncomeRange(e.target.value)}
                  aria-label="Filter by Annual Family Income"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                >
                  {INCOME_SLABS.map((slab) => (
                    <option key={slab.value} value={slab.value}>
                      {slab.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search text */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Search Keywords</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by treatment, dialysis, maternity, surgery..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                  />
                </div>
              </div>
            </div>

            {/* Checkbox Toggles */}
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100">
              <label className="inline-flex items-center cursor-pointer select-none space-x-2">
                <input
                  type="checkbox"
                  checked={isSenior70Plus}
                  onChange={(e) => handleSeniorToggle(e.target.checked)}
                  className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Senior Citizen (Aged 70+) • Ayushman Vaya Vandana Universal Card
                </span>
              </label>

              <label className="inline-flex items-center cursor-pointer select-none space-x-2">
                <input
                  type="checkbox"
                  checked={hasDisability}
                  onChange={(e) => setHasDisability(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Person with Disability (Divyangjan)
                </span>
              </label>

              <button
                type="submit"
                className="ml-auto px-4 py-2 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Evaluate Eligibility</span>
              </button>
            </div>
          </form>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            {loading ? "Matching schemes..." : `Identified ${schemes.length} Potentially Relevant Schemes`}
          </p>
          <span className="text-[11px] text-slate-500">
            Updated per Ministry of Health & Family Welfare guidelines
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="p-6 bg-white rounded-2xl border border-slate-200 shadow-2xs animate-pulse space-y-3"
              >
                <div className="h-5 bg-slate-200 rounded-lg w-1/3" />
                <div className="h-3 bg-slate-100 rounded-lg w-3/4" />
                <div className="h-16 bg-slate-50 rounded-xl w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 bg-white border border-rose-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Failed to Check Schemes</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
            <button
              onClick={fetchSchemes}
              className="px-4 py-2 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && schemes.length === 0 && (
          <div className="p-10 bg-white border border-slate-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <HeartPulse className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No Matching Health Schemes Found
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              No government health schemes directly matched all of your filter parameters.
              Try clearing specific filters to see universal health coverage programs.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Scheme Cards */}
        {!loading && !error && schemes.length > 0 && (
          <div className="space-y-4">
            {schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Scheme Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                        {scheme.ministry_department || "Ministry of Health & Family Welfare"}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        Coverage: {scheme.state_applicability || scheme.state || "All India"}
                      </span>
                    </div>

                    <span className="text-[10px] font-medium text-slate-400">
                      Last Verified: {scheme.last_verified || "Recent"}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {scheme.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {scheme.description}
                  </p>

                  {/* Highlights Grid */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Benefits */}
                    <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl">
                      <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center space-x-1 mb-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Key Benefits</span>
                      </p>
                      <p className="text-xs text-slate-800 font-semibold">{scheme.benefits}</p>
                    </div>

                    {/* Eligibility Indicators */}
                    <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl">
                      <p className="text-[10px] font-bold text-blue-800 uppercase tracking-wider flex items-center space-x-1 mb-1">
                        <ShieldCheck className="w-3 h-3 text-blue-600" />
                        <span>Who Qualifies</span>
                      </p>
                      <p className="text-xs text-slate-800 font-medium">
                        {typeof scheme.eligibility === "string" ? scheme.eligibility : scheme.eligibility_indicators?.join(" • ") || "Indian Citizens meeting eligibility norms"}
                      </p>
                    </div>

                    {/* Required Documents */}
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1 mb-1">
                        <FileText className="w-3 h-3 text-slate-500" />
                        <span>Required Documents</span>
                      </p>
                      <p className="text-xs text-slate-700">
                        {(scheme.required_documents || scheme.documents || ["Aadhaar Card", "Ration Card"]).join(", ")}
                      </p>
                    </div>
                  </div>

                  {/* Statutory Disclaimer on Card */}
                  <div className="mt-4 p-2.5 bg-amber-50/60 border border-amber-200/70 rounded-xl flex items-center space-x-2 text-[11px] text-amber-800">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Potentially relevant scheme:</strong> Criteria evaluation is an assistive match. Please verify official terms on the government portal before applying.
                    </span>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Official National Scheme • Direct Government Registration
                  </span>
                  <a
                    href={scheme.official_portal_url || scheme.official_url || "https://pmjay.gov.in/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
                  >
                    <span>Apply / View on Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
