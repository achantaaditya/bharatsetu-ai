"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Pill,
  MapPin,
  Phone,
  Search,
  RotateCcw,
  Navigation,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  Info
} from "lucide-react";
import { api } from "@/lib/api";
import { JanAushadhiKendra } from "@/lib/db/types";
import { Sidebar } from "@/components/Sidebar";

const INDIAN_STATES = [
  "All States",
  "Telangana",
  "Andhra Pradesh",
  "Delhi",
  "Maharashtra",
  "Karnataka"
];

// Verified Price Comparison Matrix (MoC&F PMBI benchmarks)
const MEDICINE_SAVINGS_SAMPLE = [
  { name: "Paracetamol 500mg (10 tabs)", brandedPrice: "₹25.00", janaushadhiPrice: "₹4.50", savings: "82%" },
  { name: "Metformin 500mg (10 tabs - Diabetes)", brandedPrice: "₹45.00", janaushadhiPrice: "₹9.20", savings: "79%" },
  { name: "Atorvastatin 10mg (10 tabs - Cardiac)", brandedPrice: "₹110.00", janaushadhiPrice: "₹18.00", savings: "84%" },
  { name: "Amoxicillin 500mg (6 caps - Antibiotic)", brandedPrice: "₹95.00", janaushadhiPrice: "₹22.50", savings: "76%" },
  { name: "Pantoprazole 40mg (10 tabs - Antacid)", brandedPrice: "₹120.00", janaushadhiPrice: "₹19.80", savings: "83%" }
];

export default function JanAushadhiPage() {
  const [kendras, setKendras] = useState<JanAushadhiKendra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedState, setSelectedState] = useState<string>("All States");
  const [districtQuery, setDistrictQuery] = useState<string>("");
  const [pincodeQuery, setPincodeQuery] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchKendras = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.health.getJanAushadhi({
        state: selectedState !== "All States" ? selectedState : undefined,
        district: districtQuery.trim() || undefined,
        pincode: pincodeQuery.trim() || undefined,
        search: searchQuery.trim() || undefined
      });
      setKendras(data || []);
    } catch (err) {
      console.error("Failed to fetch Jan Aushadhi kendras:", err);
      setError("Unable to retrieve Jan Aushadhi Kendras. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKendras();
  }, [selectedState]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchKendras();
  };

  const handleResetFilters = () => {
    setSelectedState("All States");
    setDistrictQuery("");
    setPincodeQuery("");
    setSearchQuery("");
    setTimeout(() => {
      api.health.getJanAushadhi().then(setKendras).catch(() => {});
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
          <span className="font-semibold text-slate-800">PM Jan Aushadhi Kendra Locator</span>
        </div>

        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <Pill className="w-4 h-4 text-emerald-600" />
            <span>PMBI • Pharmaceuticals & Medical Devices Bureau of India</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Pradhan Mantri Bhartiya Janaushadhi Pariyojana
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Locate authorized Jan Aushadhi Kendras dispensing WHO-GMP certified quality generic medicines and surgical supplies at 50% to 90% lower prices.
          </p>
        </div>

        {/* Generic Medicine Price Comparison Banner */}
        <div className="mb-8 p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <TrendingDown className="w-5 h-5 text-emerald-600" />
              <h2 className="text-xs sm:text-sm font-bold text-slate-900">
                Verified Medicine Price Benchmarks (50% – 90% Citizen Savings)
              </h2>
            </div>
            <a
              href="http://janaushadhi.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1"
            >
              <span>Official PMBI Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-emerald-100/60 text-slate-800 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-2.5 rounded-l-lg">Essential Generic Drug</th>
                  <th className="p-2.5">Typical Branded MRP</th>
                  <th className="p-2.5">Jan Aushadhi Price</th>
                  <th className="p-2.5 rounded-r-lg">Direct Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100">
                {MEDICINE_SAVINGS_SAMPLE.map((med, i) => (
                  <tr key={i} className="hover:bg-white/50 transition-colors">
                    <td className="p-2.5 font-semibold text-slate-900">{med.name}</td>
                    <td className="p-2.5 text-slate-500 line-through">{med.brandedPrice}</td>
                    <td className="p-2.5 font-bold text-emerald-700">{med.janaushadhiPrice}</td>
                    <td className="p-2.5 font-bold text-emerald-600">{med.savings} OFF</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Search & Filter Form */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs mb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Kendra name, landmark, or medicine..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center justify-center space-x-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Kendras</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              {/* State */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  aria-label="Filter by State"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">District</label>
                <input
                  type="text"
                  value={districtQuery}
                  onChange={(e) => setDistrictQuery(e.target.value)}
                  placeholder="e.g. Hyderabad, Medchal"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* PIN Code */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeQuery}
                  onChange={(e) => setPincodeQuery(e.target.value)}
                  placeholder="e.g. 500001"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center space-x-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </form>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            {loading ? "Locating Kendras..." : `Showing ${kendras.length} Verified Jan Aushadhi Kendras`}
          </p>
          <span className="text-[11px] text-slate-500">
            Certified by Pharmaceuticals & Medical Devices Bureau of India
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs animate-pulse space-y-3"
              >
                <div className="h-4 bg-slate-200 rounded-lg w-2/3" />
                <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
                <div className="h-8 bg-slate-100 rounded-xl w-full" />
                <div className="h-8 bg-slate-200 rounded-xl w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 bg-white border border-rose-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Unable to Load Kendras</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
            <button
              onClick={fetchKendras}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && kendras.length === 0 && (
          <div className="p-10 bg-white border border-slate-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <Pill className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No Jan Aushadhi Kendras Found
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              No generic medicine outlets matched your search parameters.
              Try adjusting your district or search query.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Kendra Cards Grid */}
        {!loading && !error && kendras.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {kendras.map((kendra) => {
              const name = kendra.name || kendra.kendra_name || "Jan Aushadhi Kendra";
              const phone = kendra.phone || kendra.phone_number || "1800-180-8080";
              const mapsQuery = encodeURIComponent(
                `${name}, ${kendra.address}, ${kendra.district}, ${kendra.state}`
              );
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

              return (
                <div
                  key={kendra.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Code: {kendra.kendra_code}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {kendra.operating_agency || "PMBI Authorized"}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {name}
                    </h3>

                    <div className="flex items-start space-x-2 mt-2.5 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">
                        {kendra.address}, {kendra.district}, {kendra.state} - {kendra.pincode}
                      </p>
                    </div>

                    <div className="mt-3 p-2 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-600 space-y-1">
                      <p className="font-semibold text-slate-800">
                        Authorized Product Inventory:
                      </p>
                      <p className="text-[10px] text-slate-500">
                        2,000+ Generic Medicines • 300+ Surgical Devices • Ayush & Nutraceuticals
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Navigation className="w-3 h-3 text-slate-600" />
                      <span>Directions</span>
                    </a>

                    <a
                      href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                      className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-xs"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call Kendra</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
