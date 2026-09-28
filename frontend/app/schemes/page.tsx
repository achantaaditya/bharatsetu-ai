"use client";

import React, { useState, useEffect } from "react";
import { Search, Filter, Compass, Bookmark, CheckCircle2, Award, Sparkles, Building2 } from "lucide-react";
import { api } from "@/lib/api";
import { Service, ServiceCategory } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function SchemesDirectoryPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services.getCategories().then(setCategories).catch(() => {});
  }, []);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      if (showSavedOnly) {
        const savedList = await api.services.getSaved();
        const extracted = savedList.map((item) => ({ ...item.service, is_saved: true }));
        setServices(extracted.filter(Boolean));
      } else {
        const data = await api.services.list({
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
          state: selectedState || undefined,
          is_scheme: true
        });
        setServices(data || []);
      }
    } catch (err) {
      console.error("Failed to fetch schemes", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [selectedCategory, selectedState, showSavedOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <Award className="w-4 h-4 text-bharat-saffron" />
            <span>National Welfare Repository • Viksit Bharat 2047</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Government Schemes & Entitlements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Discover verified Central and State welfare programs, subsidies, cash benefits, and support for farmers, students, entrepreneurs, and women.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-xs space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search schemes (e.g. Kisan Samman Nidhi, Ayushman Bharat, Mudra Loan, PM Awas)..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-bharat-blue"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Search
            </button>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {/* Category selector */}
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setShowSavedOnly(false); }}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Sectors ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>

              {/* State selector */}
              <select
                value={selectedState}
                onChange={(e) => { setSelectedState(e.target.value); setShowSavedOnly(false); }}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All India Coverage</option>
                <option value="Telangana">Telangana</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Bihar">Bihar</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setShowSavedOnly(!showSavedOnly); setSelectedCategory(""); }}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border font-semibold transition-all ${
                  showSavedOnly
                    ? "bg-amber-50 border-amber-300 text-amber-800"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${showSavedOnly ? "fill-amber-600 text-amber-600" : ""}`} />
                <span>Saved Bookmarks</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="text-xs font-bold text-slate-600">
            Showing <span className="text-slate-900">{services.length}</span> verified welfare scheme{services.length !== 1 ? "s" : ""}
          </div>
          {(selectedCategory || selectedState || searchQuery || showSavedOnly) && (
            <button
              onClick={() => {
                setSelectedCategory("");
                setSelectedState("");
                setSearchQuery("");
                setShowSavedOnly(false);
              }}
              className="text-xs text-bharat-blue hover:underline font-semibold"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Scheme Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LoadingSkeleton variant="card" count={6} />
          </div>
        ) : services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matching government schemes found"
            description="Try relaxing your search query or selecting 'All Sectors' to discover other central and state initiatives."
            actionLabel="View All Schemes"
            onAction={() => {
              setSelectedCategory("");
              setSelectedState("");
              setSearchQuery("");
              setShowSavedOnly(false);
            }}
          />
        )}
      </main>
    </div>
  );
}
