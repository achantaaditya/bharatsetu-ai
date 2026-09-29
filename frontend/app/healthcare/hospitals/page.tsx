"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Hospital,
  MapPin,
  Phone,
  Clock,
  ShieldAlert,
  Search,
  RotateCcw,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Filter,
  ExternalLink,
  ChevronRight,
  Bed,
  Ambulance
} from "lucide-react";
import { api } from "@/lib/api";
import { HealthFacility } from "@/lib/db/types";
import { Sidebar } from "@/components/Sidebar";

const INDIAN_STATES = [
  "All States",
  "Telangana",
  "Andhra Pradesh",
  "Delhi",
  "Maharashtra",
  "Karnataka"
];

const FACILITY_TYPES = [
  "All Facility Types",
  "AIIMS / Central Institute",
  "Super Speciality Hospital",
  "District Hospital",
  "Area Hospital",
  "Community Health Centre (CHC)",
  "Primary Health Centre (PHC)"
];

function GovernmentHospitalsContent() {
  const searchParams = useSearchParams();
  const initialEmergency = searchParams?.get("emergency") === "true";

  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedState, setSelectedState] = useState<string>("All States");
  const [districtQuery, setDistrictQuery] = useState<string>("");
  const [pincodeQuery, setPincodeQuery] = useState<string>("");
  const [facilityType, setFacilityType] = useState<string>("All Facility Types");
  const [emergencyOnly, setEmergencyOnly] = useState<boolean>(initialEmergency);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchFacilities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.health.getFacilities({
        state: selectedState !== "All States" ? selectedState : undefined,
        district: districtQuery.trim() || undefined,
        pincode: pincodeQuery.trim() || undefined,
        facility_type: facilityType !== "All Facility Types" ? facilityType : undefined,
        emergency_available: emergencyOnly ? true : undefined,
        search: searchQuery.trim() || undefined
      });
      setFacilities(data || []);
    } catch (err: any) {
      console.error("Failed to fetch government hospitals:", err);
      setError("Unable to load public health facilities. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilities();
  }, [selectedState, emergencyOnly, facilityType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFacilities();
  };

  const handleResetFilters = () => {
    setSelectedState("All States");
    setDistrictQuery("");
    setPincodeQuery("");
    setFacilityType("All Facility Types");
    setEmergencyOnly(false);
    setSearchQuery("");
    setTimeout(() => {
      api.health.getFacilities().then(setFacilities).catch(() => {});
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
          <span className="font-semibold text-slate-800">Government Hospital Finder</span>
        </div>

        {/* Emergency Notice Banner */}
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Ambulance className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-rose-950">
                Medical Emergency? Call 108 Immediately
              </h2>
              <p className="text-[11px] text-rose-800">
                Free 24x7 Government Emergency Ambulance & Trauma Care across all States.
              </p>
            </div>
          </div>
          <a
            href="tel:108"
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1.5 shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call 108 (Toll-Free)</span>
          </a>
        </div>

        {/* Page Title & Mission */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <Hospital className="w-4 h-4 text-bharat-navy" />
            <span>Public Health Network • National Health Mission</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Government Hospital & PHC Finder
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Locate verified public hospitals, AIIMS institutions, Community Health Centres (CHCs), and Primary Health Centres (PHCs) offering free and subsidized healthcare.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs mb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="space-y-4">
            {/* Search Input */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by hospital name or specialty (e.g., Osmania, Cardiology, Maternity)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20 focus:border-bharat-royal"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center justify-center space-x-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Facilities</span>
              </button>
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              {/* State */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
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

              {/* District */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">District</label>
                <input
                  type="text"
                  value={districtQuery}
                  onChange={(e) => setDistrictQuery(e.target.value)}
                  placeholder="e.g. Hyderabad, Guntur"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                />
              </div>

              {/* Facility Type */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Facility Type</label>
                <select
                  value={facilityType}
                  onChange={(e) => setFacilityType(e.target.value)}
                  aria-label="Filter by Facility Type"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                >
                  {FACILITY_TYPES.map((ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  ))}
                </select>
              </div>

              {/* PIN Code */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeQuery}
                  onChange={(e) => setPincodeQuery(e.target.value)}
                  placeholder="e.g. 500012"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                />
              </div>
            </div>

            {/* Toggle & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="inline-flex items-center cursor-pointer select-none space-x-2">
                <input
                  type="checkbox"
                  checked={emergencyOnly}
                  onChange={(e) => setEmergencyOnly(e.target.checked)}
                  className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Show 24x7 Emergency / Trauma Facilities Only
                </span>
              </label>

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
            {loading ? "Searching facilities..." : `Showing ${facilities.length} Public Health Facilities`}
          </p>
          <span className="text-[11px] text-slate-500">
            Source: National Health Portal & State Health Directorates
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
                <div className="h-4 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
                <div className="h-10 bg-slate-100 rounded-xl w-full" />
                <div className="h-8 bg-slate-200 rounded-xl w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 bg-white border border-rose-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Failed to Load Hospitals
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
            <button
              onClick={fetchFacilities}
              className="px-4 py-2 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && facilities.length === 0 && (
          <div className="p-10 bg-white border border-slate-200 rounded-2xl text-center max-w-lg mx-auto shadow-2xs space-y-4">
            <Hospital className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              No Health Facilities Found
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              No government hospitals or health centres matched your selected location and filters.
              Try broadening your search criteria or resetting filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Facility Cards Grid */}
        {!loading && !error && facilities.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {facilities.map((fac) => {
              const mapsQuery = encodeURIComponent(
                `${fac.name}, ${fac.address}, ${fac.district}, ${fac.state}`
              );
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

              return (
                <div
                  key={fac.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Facility Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-100">
                        {fac.facility_type}
                      </span>
                      {fac.emergency_available ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 flex items-center space-x-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                          <span>24x7 Emergency</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          OPD Only
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {fac.name}
                    </h3>

                    {/* Location */}
                    <div className="flex items-start space-x-2 mt-2.5 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">
                        {fac.address}, {fac.district}, {fac.state} - {fac.pincode}
                      </p>
                    </div>

                    {/* Key Attributes */}
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span className="truncate">{fac.opd_timings || (fac.opd_available ? "OPD: 9:00 AM - 2:00 PM" : "Emergency 24x7")}</span>
                      </div>
                      {fac.bed_capacity && (
                        <div className="flex items-center space-x-1.5">
                          <Bed className="w-3 h-3 text-slate-400" />
                          <span>{fac.bed_capacity} Beds</span>
                        </div>
                      )}
                    </div>

                    {/* Ayushman Empaneled Badge */}
                    {fac.ayushman_empaneled && (
                      <div className="mt-3 p-2 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex items-center space-x-1.5 text-[10px] text-emerald-800 font-semibold">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Empaneled under Ayushman Bharat PM-JAY</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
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
                      href={`tel:${(fac.phone || fac.phone_number || "108").replace(/[^0-9+]/g, "")}`}
                      className="px-3 py-2 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-xs"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call Facility</span>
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

export default function GovernmentHospitalsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-65px)] bg-slate-50 items-center justify-center">
          <div className="p-4 text-xs font-semibold text-slate-500">Loading Hospitals...</div>
        </div>
      }
    >
      <GovernmentHospitalsContent />
    </Suspense>
  );
}
