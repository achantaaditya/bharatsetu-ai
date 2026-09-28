"use client";

import React, { useState, useEffect } from "react";
import { Search, Filter, Compass, Bookmark, CheckCircle2, Building2 } from "lucide-react";
import { api } from "@/lib/api";
import { Service, ServiceCategory } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function ServicesDirectoryPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [schemesOnly, setSchemesOnly] = useState<boolean>(false);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services.getCategories().then(setCategories).catch(() => {});
  }, []);

  const fetchServices = async () => {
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
          is_scheme: schemesOnly ? true : undefined
        });
        setServices(data || []);
      }
    } catch (err) {
      console.error("Failed to fetch services", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, selectedState, schemesOnly, showSavedOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchServices();
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4 text-bharat-saffron" />
            <span>Digital Public Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Public Services & Government Schemes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Verified national and state welfare schemes across education, agriculture, healthcare, and financial empowerment.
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
                placeholder="Search by keyword, scheme name, or eligibility (e.g. Kisan, Scholarship, Solar)..."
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
                <option value="">All Categories ({categories.length})</option>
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
                <option value="Karnataka">Karnataka</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Delhi">Delhi</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
              </select>

              {/* Schemes Only Toggle */}
              <label className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={schemesOnly}
                  onChange={(e) => { setSchemesOnly(e.target.checked); setShowSavedOnly(false); }}
                  className="w-3.5 h-3.5 text-bharat-blue rounded"
                />
                <span className="font-semibold">Subsidized Schemes Only</span>
              </label>
            </div>

            {/* Saved bookmarks toggle */}
            <button
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
                showSavedOnly
                  ? "bg-amber-50 border-amber-300 text-amber-700 font-bold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showSavedOnly ? "fill-amber-500" : ""}`} />
              <span>Saved Bookmarks</span>
            </button>
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : services.length > 0 ? (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
              <span>Displaying {services.length} public services</span>
              <span className="text-[11px] font-medium text-emerald-700">Verified Indian Public Welfare Programs • National Directory</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map((svc) => (
                <ServiceCard key={svc.id} service={svc} />
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="No matching services found"
            description="Try loosening your search terms or selecting 'All Categories'."
            actionText="Reset Filters"
            onAction={() => {
              setSelectedCategory("");
              setSelectedState("");
              setSearchQuery("");
              setSchemesOnly(false);
              setShowSavedOnly(false);
            }}
          />
        )}
      </main>
    </div>
  );
}
