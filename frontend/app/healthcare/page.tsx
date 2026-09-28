"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  HeartPulse,
  PhoneCall,
  Video,
  Pill,
  ShieldAlert,
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function HealthcareModulePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .list({ category: "healthcare" })
      .then((data) => setServices(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Statutory Medical Disclaimer Alert */}
        <div className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-2xl flex items-center space-x-3 text-xs text-amber-900 shadow-2xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="leading-relaxed">
            <strong>Statutory Notice:</strong> This platform provides general public-service and government welfare scheme information.
            It is <strong>not</strong> a substitute for professional medical advice, clinical diagnosis, or emergency healthcare services.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>National Health Mission Ecosystem</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Public Healthcare & Assurance Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Access Ayushman Bharat cashless hospitalization, Janaushadhi generic medicines, and free teleconsultations.
          </p>
        </div>

        {/* Emergency & Quick Access Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center">
            <PhoneCall className="w-6 h-6 text-rose-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-900">108 Emergency</p>
            <p className="text-[10px] text-rose-700">Ambulance & Trauma</p>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-center">
            <Video className="w-6 h-6 text-bharat-royal mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-900">eSanjeevani</p>
            <p className="text-[10px] text-bharat-royal">Online Doctor Video Call</p>
          </div>

          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
            <Pill className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-900">Janaushadhi</p>
            <p className="text-[10px] text-emerald-700">50-90% Cheaper Drugs</p>
          </div>

          <div className="p-4 bg-purple-50 border border-purple-200 rounded-2xl text-center">
            <PhoneCall className="w-6 h-6 text-purple-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-900">104 Helpline</p>
            <p className="text-[10px] text-purple-700">Health Information Line</p>
          </div>
        </div>

        {/* Healthcare Services Grid */}
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Government Health Assurance Schemes
        </h3>

        {loading ? (
          <LoadingSkeleton rows={3} />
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
