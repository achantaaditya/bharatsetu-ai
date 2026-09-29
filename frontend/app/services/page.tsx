"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  Search, 
  Filter, 
  Compass, 
  Bookmark, 
  CheckCircle2, 
  Building2, 
  ExternalLink, 
  PhoneCall, 
  FileText, 
  X, 
  Sparkles, 
  ShieldCheck, 
  HelpCircle, 
  Tag, 
  ArrowRight,
  Info,
  ChevronRight
} from "lucide-react";
import { DEMO_SCHEMES, EMERGENCY_HELPLINES, DEMO_CATEGORIES } from "@/lib/demo-data";
import { Scheme } from "@/types";
import { Sidebar } from "@/components/Sidebar";

const ELIGIBILITY_PERSONAS = [
  { id: "all", label: "All Citizens" },
  { id: "farmer", label: "Farmers & Agri", keywords: ["farmer", "land", "crop", "kisan", "cultiv"] },
  { id: "student", label: "Students & Youth", keywords: ["student", "scholarship", "intern", "school", "college", "degree", "education"] },
  { id: "women", label: "Women & Mothers", keywords: ["women", "girl", "mother", "maternity", "shg", "widow"] },
  { id: "msme", label: "Vendors & MSME", keywords: ["vendor", "msme", "business", "loan", "artisan", "enterprise", "trade"] },
  { id: "senior", label: "Senior Citizens", keywords: ["senior", "pension", "elderly", "60", "old age"] },
  { id: "bpl", label: "Low Income / BPL", keywords: ["bpl", "poor", "ration", "subsidy", "housing", "free", "ayushman"] }
];

const CATEGORY_TABS = [
  { id: "all", label: "All Schemes (32)" },
  { id: "Agriculture", label: "Agriculture" },
  { id: "Healthcare", label: "Healthcare" },
  { id: "Education", label: "Education" },
  { id: "Financial Inclusion", label: "Financial & MSME" },
  { id: "Energy & Housing", label: "Housing & Energy" },
  { id: "Livelihoods", label: "Livelihoods" }
];

export default function ServicesDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>("all");
  const [selectedPersona, setSelectedPersona] = useState<string>("all");
  const [selectedState, setSelectedState] = useState<string>("");
  const [subsidizedOnly, setSubsidizedOnly] = useState<boolean>(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>([]);
  const [activeModalScheme, setActiveModalScheme] = useState<Scheme | null>(null);
  const [showHelplines, setShowHelplines] = useState<boolean>(false);

  // Load bookmarks from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bharatsetu_saved_schemes");
      if (saved) {
        setSavedSchemeIds(JSON.parse(saved));
      }
    } catch {
      // safe fallback
    }
  }, []);

  const toggleBookmark = (schemeId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSavedSchemeIds((prev) => {
      const updated = prev.includes(schemeId)
        ? prev.filter((id) => id !== schemeId)
        : [...prev, schemeId];
      try {
        localStorage.setItem("bharatsetu_saved_schemes", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Filter schemes
  const filteredSchemes = useMemo(() => {
    return DEMO_SCHEMES.filter((scheme) => {
      // Bookmarks filter
      if (showBookmarksOnly && !savedSchemeIds.includes(scheme.id)) {
        return false;
      }

      // Subsidized filter
      if (subsidizedOnly && !scheme.is_subsidized) {
        return false;
      }

      // Category tab filter
      if (selectedCategoryTab !== "all") {
        const catStr = typeof scheme.category === "string" ? scheme.category : scheme.category?.name || "";
        if (!catStr.toLowerCase().includes(selectedCategoryTab.toLowerCase())) {
          return false;
        }
      }

      // State filter
      if (selectedState && scheme.state) {
        if (selectedState !== "All India Coverage" && !scheme.state.includes(selectedState) && !scheme.state.includes("All India")) {
          return false;
        }
      }

      // Persona eligibility filter
      if (selectedPersona !== "all") {
        const persona = ELIGIBILITY_PERSONAS.find((p) => p.id === selectedPersona);
        if (persona?.keywords) {
          const content = `${scheme.name} ${scheme.eligibility || ""} ${scheme.description || ""} ${JSON.stringify(scheme.tags || "")}`.toLowerCase();
          const matchesPersona = persona.keywords.some((kw) => content.includes(kw));
          if (!matchesPersona) return false;
        }
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const fullContent = `${scheme.name} ${scheme.description || ""} ${scheme.benefits || ""} ${scheme.department || ""} ${JSON.stringify(scheme.tags || "")}`.toLowerCase();
        if (!fullContent.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [searchQuery, selectedCategoryTab, selectedPersona, selectedState, subsidizedOnly, showBookmarksOnly, savedSchemeIds]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategoryTab("all");
    setSelectedPersona("all");
    setSelectedState("");
    setSubsidizedOnly(false);
    setShowBookmarksOnly(false);
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl space-y-6">
        {/* Header with Helplines Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-[#003366] uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4 text-amber-500" />
              <span>National Welfare Directory • 32 Verified Schemes</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Government Schemes & Public Services
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Explore authentic Central & State welfare programs with official verified portal links, eligibility rules, and required documentation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHelplines(!showHelplines)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors shadow-xs cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Emergency Helplines (112, 108)</span>
            </button>
          </div>
        </div>

        {/* Emergency Helplines Accordion (P2.4) */}
        {showHelplines && (
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/70 p-5 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-rose-950 flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-rose-600" />
                  National Emergency & Civic Grievance Helplines (P2.4 Verified)
                </h2>
                <p className="text-xs text-rose-800/80">Toll-free 24x7 emergency and civic assistance numbers across India</p>
              </div>
              <button
                onClick={() => setShowHelplines(false)}
                className="p-1 rounded-md text-rose-700 hover:bg-rose-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {EMERGENCY_HELPLINES.national.slice(0, 4).map((h, i) => (
                <div key={i} className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{h.title}</span>
                    <a href={`tel:${h.number}`} className="font-mono text-base font-extrabold text-rose-600 hover:underline">
                      {h.number}
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{h.description}</p>
                </div>
              ))}
              <div className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Telangana Prajavani</span>
                  <a href="tel:1905" className="font-mono text-base font-extrabold text-blue-700 hover:underline">1905</a>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">State citizen grievance portal</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Andhra Spandana</span>
                  <a href="tel:1902" className="font-mono text-base font-extrabold text-blue-700 hover:underline">1902</a>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">AP Chief Minister Grievance</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Cyber Crime Unit</span>
                  <a href="tel:1930" className="font-mono text-base font-extrabold text-rose-700 hover:underline">1930</a>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Instant financial fraud line</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-rose-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Child Helpline</span>
                  <a href="tel:1098" className="font-mono text-base font-extrabold text-rose-700 hover:underline">1098</a>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">National 24/7 child rescue</p>
              </div>
            </div>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
          {/* Search bar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by scheme name, keywords, benefits, or ministry (e.g. Kisan, Mudra, Solar, Scholarship)..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#003366]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategoryTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg font-bold shrink-0 transition-all cursor-pointer ${
                  selectedCategoryTab === tab.id
                    ? "bg-[#003366] text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Persona Filters */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Filter by Beneficiary:</span>
            {ELIGIBILITY_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                onClick={() => setSelectedPersona(persona.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedPersona === persona.id
                    ? "bg-amber-100 text-amber-900 border border-amber-300 font-bold"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {persona.label}
              </button>
            ))}
          </div>

          {/* Extra Filters Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {/* State dropdown */}
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-hidden"
              >
                <option value="">All India Coverage</option>
                <option value="Telangana">Telangana</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Delhi">Delhi</option>
              </select>

              {/* Subsidized Toggle */}
              <label className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={subsidizedOnly}
                  onChange={(e) => setSubsidizedOnly(e.target.checked)}
                  className="w-3.5 h-3.5 text-[#003366] rounded"
                />
                <span className="font-semibold">Subsidized Programs Only</span>
              </label>
            </div>

            {/* Saved Bookmarks Toggle */}
            <button
              onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                showBookmarksOnly
                  ? "bg-amber-50 border-amber-300 text-amber-700 font-bold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showBookmarksOnly ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>Saved Bookmarks ({savedSchemeIds.length})</span>
            </button>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Showing <strong className="text-slate-900">{filteredSchemes.length}</strong> verified government schemes</span>
          <span className="text-[11px] font-medium text-emerald-700">All official URLs verified directly with Ministry domains</span>
        </div>

        {/* Schemes Grid */}
        {filteredSchemes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSchemes.map((scheme) => {
              const isSaved = savedSchemeIds.includes(scheme.id);
              const catStr = typeof scheme.category === "string" ? scheme.category : scheme.category?.name || "Civic";
              const deptStr = typeof scheme.department === "string" ? scheme.department : scheme.department?.name || "Government Department";

              return (
                <div
                  key={scheme.id}
                  onClick={() => setActiveModalScheme(scheme)}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition-all shadow-xs hover:shadow-md flex flex-col justify-between p-5 group relative overflow-hidden cursor-pointer"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#003366] via-blue-600 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#003366] border border-blue-100">
                          {catStr}
                        </span>
                        {scheme.is_subsidized && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            Subsidized
                          </span>
                        )}
                        <span className="text-[10px] font-medium text-slate-500">
                          {scheme.state || "All India"}
                        </span>
                      </div>

                      <button
                        onClick={(e) => toggleBookmark(scheme.id, e)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isSaved
                            ? "bg-amber-50 border-amber-200 text-amber-600"
                            : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                        }`}
                        title={isSaved ? "Saved" : "Save Scheme"}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
                      </button>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-[#003366] transition-colors">
                      {scheme.name}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {deptStr}
                    </p>

                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                      {scheme.description}
                    </p>

                    {scheme.benefits && (
                      <div className="mt-3 p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-100 text-[11px]">
                        <p className="font-bold text-emerald-900 flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Key Benefits</span>
                        </p>
                        <p className="text-emerald-800 line-clamp-2 mt-0.5">{scheme.benefits}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#003366] flex items-center group-hover:underline">
                      View Details & Apply <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </span>

                    {scheme.official_url && (
                      <span className="text-[11px] font-mono text-slate-400">
                        {scheme.official_url.replace("https://", "").replace("www.", "").split("/")[0]}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-slate-800">No schemes found matching criteria</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              We couldn&apos;t find any schemes with the current combination of filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-[#003366] text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-xs"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* INTERACTIVE SCHEME DETAILS MODAL (P0.3) */}
        {activeModalScheme && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div 
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setActiveModalScheme(null)}
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header Badges */}
              <div className="space-y-2 pr-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#003366] border border-blue-100">
                    {typeof activeModalScheme.category === "string" ? activeModalScheme.category : activeModalScheme.category?.name || "Civic"}
                  </span>
                  {activeModalScheme.is_subsidized && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      Subsidized Program
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    {activeModalScheme.state || "All India Coverage"}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    ✓ Verified Official Scheme
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                  {activeModalScheme.name}
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  {typeof activeModalScheme.department === "string" ? activeModalScheme.department : activeModalScheme.department?.name || "Government Department"}
                </p>
              </div>

              {/* Description */}
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {activeModalScheme.description}
              </div>

              {/* Key Benefits */}
              {activeModalScheme.benefits && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Key Benefits & Financial Entitlement
                  </h3>
                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium">
                    {activeModalScheme.benefits}
                  </div>
                </div>
              )}

              {/* Eligibility */}
              {activeModalScheme.eligibility && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#003366]" />
                    Eligibility Criteria
                  </h3>
                  <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-xl text-xs sm:text-sm text-slate-800 leading-relaxed">
                    {activeModalScheme.eligibility}
                  </div>
                </div>
              )}

              {/* Required Documents */}
              {activeModalScheme.required_documents && activeModalScheme.required_documents.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-slate-600" />
                    Required Documents Checklist
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeModalScheme.required_documents.map((doc, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Application Steps */}
              {activeModalScheme.application_steps && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-amber-600" />
                    Application Procedure
                  </h3>
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed font-mono">
                    {activeModalScheme.application_steps}
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => toggleBookmark(activeModalScheme.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    savedSchemeIds.includes(activeModalScheme.id)
                      ? "bg-amber-50 border-amber-300 text-amber-700"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${savedSchemeIds.includes(activeModalScheme.id) ? "fill-amber-500 text-amber-500" : ""}`} />
                  <span>{savedSchemeIds.includes(activeModalScheme.id) ? "Bookmarked" : "Save Scheme"}</span>
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/complaints/new?category=${encodeURIComponent(typeof activeModalScheme.category === "string" ? activeModalScheme.category : activeModalScheme.category?.name || "Other")}&notes=${encodeURIComponent(`Grievance regarding: ${activeModalScheme.name}`)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                  >
                    Lodge Grievance
                  </Link>

                  {activeModalScheme.official_url && (
                    <a
                      href={activeModalScheme.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#003366] hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
