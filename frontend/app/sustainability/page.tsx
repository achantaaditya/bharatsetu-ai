"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Leaf,
  SunMedium,
  Trash2,
  Droplets,
  Wind,
  Plus,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function SustainabilityPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .list({ category: "environment" })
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
              <Leaf className="w-4 h-4 text-teal-600" />
              <span>Clean & Green India Mission</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Sustainability & Environmental Redressal
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Report public environmental hazards, illegal garbage dumping, water pipeline leaks, or apply for clean solar rooftop grants.
            </p>
          </div>

          <Link
            href="/complaints/new?title=Illegal Garbage Dumping and Open Waste Burning&cat=Waste Management"
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center space-x-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Report Environmental Issue</span>
          </Link>
        </div>

        {/* Quick Eco-Action Triggers */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <Link
            href="/complaints/new?title=Severe Pipeline Water Leakage on Main Road&cat=Water Supply & Drainage"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Droplets className="w-6 h-6 text-sky-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Water Leakage</h4>
            <p className="text-xs text-slate-500 mt-1">Prevent drinking water loss from broken pipes.</p>
          </Link>

          <Link
            href="/complaints/new?title=Illegal Dumping of Construction Waste&cat=Waste Management"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Trash2 className="w-6 h-6 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Garbage Dumping</h4>
            <p className="text-xs text-slate-500 mt-1">Report uncollected garbage & bin overflows.</p>
          </Link>

          <Link
            href="/complaints/new?title=Heavy Industrial Smoke Emission in Residential Area&cat=Environment & Pollution"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Wind className="w-6 h-6 text-rose-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Air Pollution Hotspot</h4>
            <p className="text-xs text-slate-500 mt-1">Flag hazardous smoke & chemical discharges.</p>
          </Link>

          <div className="p-5 bg-gradient-to-br from-amber-600 to-orange-700 rounded-2xl text-white shadow-xs">
            <SunMedium className="w-6 h-6 text-amber-200 mb-2" />
            <h4 className="text-sm font-bold">PM Surya Ghar</h4>
            <p className="text-xs text-amber-100 mt-1">Up to ₹78,000 subsidy for residential solar.</p>
            <a
              href="https://pmsuryaghar.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center space-x-1 text-xs font-bold underline"
            >
              <span>Apply Online</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Environmental Programs */}
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Clean Energy & Environmental Welfare Programs
        </h3>

        {loading ? (
          <LoadingSkeleton rows={2} />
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
