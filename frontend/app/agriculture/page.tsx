"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sprout,
  CloudRain,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Plus
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function AgricultureModulePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .list({ category: "agriculture" })
      .then((data) => setServices(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>Annadata Support Architecture</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Agriculture & Farmer Welfare Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Crop insurance redressal, subsidized credit, live agro-meteorological advisories, and Mandi market linkages.
            </p>
          </div>

          <Link
            href="/complaints/new?title=Crop Damage Due to Unexpected Rainfall&cat=Agriculture Support"
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center space-x-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>File Crop Damage Grievance</span>
          </Link>
        </div>

        {/* Real-time Simulated Weather & Mandi Architecture Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Weather Advisory Architecture Card */}
          <div className="bg-gradient-to-br from-blue-900 to-bharat-navy rounded-3xl p-6 text-white shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-sky-300">
                  Agro-Weather API Adapter
                </span>
                <span className="text-[10px] text-slate-400">Demo Stream • IMD Compatible</span>
              </div>

              <div className="flex items-center space-x-3 mb-4">
                <CloudRain className="w-10 h-10 text-sky-400" />
                <div>
                  <h4 className="text-xl font-bold">Hyderabad & Deccan Plateau</h4>
                  <p className="text-xs text-sky-200">Light scattered showers expected within 36 hours</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 bg-white/10 rounded-2xl text-center text-xs">
                <div>
                  <p className="text-slate-300 text-[10px]">Precipitation</p>
                  <p className="font-extrabold text-sm mt-0.5">65% Chance</p>
                </div>
                <div>
                  <p className="text-slate-300 text-[10px]">Humidity</p>
                  <p className="font-extrabold text-sm mt-0.5">78%</p>
                </div>
                <div>
                  <p className="text-slate-300 text-[10px]">Wind Speed</p>
                  <p className="font-extrabold text-sm mt-0.5">14 km/h</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-sky-200">
              <span>Farming Advisory: Defer pesticide spraying until rain passes.</span>
            </div>
          </div>

          {/* Mandi Market Prices Architecture Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  e-NAM Mandi Price Integration
                </span>
                <span className="text-[10px] text-slate-400">Live National Average (Demo)</span>
              </div>

              <h4 className="text-base font-bold text-slate-900 mb-3 flex items-center space-x-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>Today&apos;s Notified Mandi Benchmarks</span>
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Paddy (Common):</span>
                  <span className="font-bold text-slate-900">₹2,300 / Qtl</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Wheat (Sharbati):</span>
                  <span className="font-bold text-slate-900">₹2,425 / Qtl</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Cotton (Medium):</span>
                  <span className="font-bold text-slate-900">₹7,121 / Qtl</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Maize:</span>
                  <span className="font-bold text-slate-900">₹2,090 / Qtl</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Source: Agmarknet & e-NAM portal</span>
              <a
                href="https://enam.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-bharat-blue flex items-center space-x-1 hover:underline text-[11px]"
              >
                <span>Visit e-NAM Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Schemes Grid */}
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Government Schemes for Cultivators & Allied Sectors
        </h3>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
