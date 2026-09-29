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
  CheckCircle2,
  Hospital,
  AlertTriangle,
  ArrowRight,
  FileQuestion,
  Sparkles,
  Search,
  Activity,
  Baby,
  Syringe,
  Droplet,
  UserCheck,
  Stethoscope,
  Building2,
  Ambulance,
  Phone
} from "lucide-react";
import { api } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";

export default function HealthcareHubPage() {
  const [abhaInfo, setAbhaInfo] = useState<any | null>(null);
  const [healthServices, setHealthServices] = useState<any[]>([]);

  useEffect(() => {
    // Load ABHA info and health services from backend
    api.health.getAbhaInfo().then(setAbhaInfo).catch(() => {});
    api.health.getServices().then(setHealthServices).catch(() => {});
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Statutory Medical & Emergency Non-Diagnostic Disclaimer */}
        <div className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-2xl flex items-start sm:items-center space-x-3 text-xs text-amber-900 shadow-2xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed">
            <strong>Statutory Medical Notice:</strong> BharatSetu AI is an informational public welfare portal.
            This service <strong>does NOT</strong> provide clinical diagnoses, medical advice, or pharmaceutical prescriptions.
            In case of life-threatening symptoms, immediately dial <strong>108</strong> or proceed to the nearest emergency room.
          </p>
        </div>

        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>National Health Mission Ecosystem • Viksit Bharat 2047</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Citizen Healthcare & Welfare Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Access free government hospital locators, Ayushman Bharat PM-JAY health assurance, eSanjeevani teleconsultation, generic medicines, and ABHA digital health accounts.
          </p>
        </div>

        {/* SECTION 1: PROMINENT EMERGENCY ASSISTANCE CARD */}
        <div className="mb-8 bg-gradient-to-br from-rose-600 to-red-700 rounded-3xl p-5 sm:p-7 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider">
                <Ambulance className="w-3.5 h-3.5 animate-pulse" />
                <span>24x7 National Medical Emergency Response</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black leading-tight">
                Emergency Assistance • Dial 108 Immediately
              </h2>
              <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
                If you or anyone nearby experiences <strong>chest pain, difficulty breathing, loss of consciousness, severe bleeding, or stroke symptoms</strong>, do not delay. Request an immediate government emergency ambulance.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0 w-full sm:w-auto">
              <a
                href="tel:108"
                className="w-full sm:w-auto px-5 py-3 bg-white text-rose-700 hover:bg-rose-50 text-xs sm:text-sm font-black rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 shrink-0"
              >
                <Phone className="w-4 h-4" />
                <span>Call 108 Ambulance</span>
              </a>

              <Link
                href="/healthcare/hospitals?emergency=true"
                className="w-full sm:w-auto px-5 py-3 bg-rose-800/80 hover:bg-rose-900 border border-white/20 text-white text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-2 shrink-0"
              >
                <Hospital className="w-4 h-4" />
                <span>Find Nearest Emergency ER</span>
              </Link>
            </div>
          </div>
        </div>

        {/* CORE HEALTHCARE PILLARS (4 Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* 1. Hospital Finder */}
          <Link
            href="/healthcare/hospitals"
            className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-bharat-navy flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Hospital className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-bharat-navy">
                Government Hospitals & PHCs
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Find AIIMS, District Hospitals, CHCs, and PHCs with OPD timings and 24x7 trauma care.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-bharat-navy">
              <span>Find Hospitals</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 2. Telemedicine eSanjeevani */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                <Video className="w-5 h-5" />
              </div>
              <div className="flex items-center space-x-1.5 mb-1">
                <h3 className="text-sm font-bold text-slate-900">
                  eSanjeevani Telemedicine
                </h3>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Official MoHFW
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Consult verified government doctors and specialists online via free video call.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <a
                href="https://esanjeevani.mohfw.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
              >
                <span>Consult Doctor Online</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* 3. Jan Aushadhi Generic Drugs */}
          <Link
            href="/healthcare/janaushadhi"
            className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Pill className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700">
                PM Jan Aushadhi Kendras
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Locate outlets offering WHO-GMP generic medicines at 50% to 90% cheaper prices.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-700">
              <span>Locate Medicine Outlets</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 4. Health Scheme Eligibility */}
          <Link
            href="/healthcare/schemes"
            className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-rose-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-rose-600">
                Health Schemes & PM-JAY
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Check eligibility for ₹5 Lakh hospitalization coverage & Senior Citizen (70+) cards.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-rose-600">
              <span>Check Eligibility</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* SECTION 2: AYUSHMAN BHARAT HEALTH ACCOUNT (ABHA) */}
        <div className="mb-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center space-x-2 text-xs font-bold text-bharat-navy uppercase tracking-wider">
                <UserCheck className="w-4 h-4 text-bharat-royal" />
                <span>Ayushman Bharat Digital Mission (ABDM)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Create & Manage Your 14-Digit ABHA Health ID
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Ayushman Bharat Health Account (ABHA) empowers you with seamless digital health records across public and private hospitals, scan-and-share queue bypass, and longitudinal health summaries.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start space-x-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Paperless Medical History:</strong> Lab reports and prescriptions saved securely.</span>
                </div>
                <div className="flex items-start space-x-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Consent-Based Sharing:</strong> You decide which doctor sees your data.</span>
                </div>
                <div className="flex items-start space-x-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Instant OPD Registration:</strong> Skip queues with QR Code scan-and-share.</span>
                </div>
                <div className="flex items-start space-x-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>DPDP Act Compliant:</strong> 100% encrypted, Aadhaar-linked citizen privacy.</span>
                </div>
              </div>
            </div>

            <div className="shrink-0 w-full lg:w-auto">
              <a
                href="https://abha.abdm.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 bg-bharat-navy hover:bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-xs flex items-center justify-center space-x-2"
              >
                <span>Create ABHA on Official Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* SECTION 3: DIRECTORY OF PUBLIC HEALTHCARE SERVICES */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Essential Public Healthcare Services
              </h2>
              <p className="text-xs text-slate-500">
                Primary, preventive, maternal, child, and emergency services available across government centers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {healthServices.map((svc) => (
              <div
                key={svc.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {svc.category}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      {svc.charges_info || "Free / Subsidized"}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{svc.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{svc.description}</p>

                  <div className="mt-3 p-2 bg-slate-50 rounded-xl text-[11px] text-slate-600">
                    <p className="font-semibold text-slate-800">Provided at:</p>
                    <p className="text-slate-500 line-clamp-1">
                      {(svc.delivery_centres || [svc.delivery_mode || "Government Hospitals & PHCs"]).join(", ")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400">Target: {svc.target_beneficiary || "All Citizens"}</span>
                  <a
                    href={svc.official_guideline_url || svc.official_portal || "https://nhm.gov.in/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-bharat-navy hover:underline flex items-center space-x-1"
                  >
                    <span>Guidelines</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4: GRIEVANCES & AI ASSISTANT PROMO (Two Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {/* Healthcare Grievance Card */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 shadow-2xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Healthcare Grievance Redressal
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Report absent doctors, medicine stockouts, unhygienic hospital wards, or delayed ambulance services.
                Complaints are automatically routed to DMHO and State Health Nodal Officers with strict SLAs.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/healthcare/grievance"
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                <span>Report Hospital Grievance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* AI Health Information Assistant Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl p-6 shadow-2xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-bharat-navy text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                AI Health Information Assistant
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ask questions about Ayushman Bharat PM-JAY eligibility, ABHA card registration, Mission Indradhanush newborn vaccination schedules, and Janaushadhi generic medicines.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/assistant?mode=healthcare"
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                <span>Open Health Assistant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
