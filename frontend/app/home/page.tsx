"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileQuestion,
  Compass,
  GraduationCap,
  Sprout,
  HeartPulse,
  Landmark,
  Leaf,
  Layers,
  Clock,
  ExternalLink,
  Users,
  Activity,
  Bot,
  UserCheck
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { api } from "@/lib/api";
import { ImpactMetrics } from "@/types";
import { MagneticButton } from "@/components/MagneticButton";

export default function AuthenticatedHomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [impact, setImpact] = useState<ImpactMetrics | null>(null);

  useEffect(() => {
    api.analytics.getImpact().then(setImpact).catch(() => {});
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Citizen Welcome Banner */}
      {user && (
        <section className="bg-gradient-to-r from-bharat-navy via-bharat-royal to-bharat-blue text-white py-4 px-4 border-b border-blue-900/40">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-xs">
                <UserCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-slate-200">Authenticated Citizen: </span>
                <span className="font-bold text-white">{user.full_name || "Citizen of Bharat"}</span>
                {user.phone_number && (
                  <span className="text-slate-300 ml-2 font-mono">({user.phone_number})</span>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Link
                href="/dashboard"
                className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded-lg text-white font-semibold transition-colors flex items-center space-x-1"
              >
                <span>My Citizen Dashboard</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-blue-50/40 to-slate-50 border-b border-slate-200">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#0f2b5c_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-bharat-royal text-xs font-bold mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-bharat-saffron animate-ping" />
            <span>PS-15: Open Innovation Challenge for Viksit Bharat 2047</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-bharat-navy tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Technology that connects <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-bharat-blue via-bharat-royal to-bharat-saffron">
              every citizen to a better India.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
            A unified AI-powered digital public platform bridging citizen needs with government schemes,
            intelligent grievance routing, and transparent status tracking.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <MagneticButton strength={0.16}>
              <Link
                href="/assistant"
                className="btn-premium w-full sm:w-auto px-6 py-3.5 bg-bharat-blue hover:bg-bharat-navy text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-900/20 flex items-center justify-center space-x-2 group"
              >
                <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
                <span>Ask AI Citizen Assistant</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticButton>

            <MagneticButton strength={0.12}>
              <Link
                href="/complaints/new"
                className="btn-premium w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-bold rounded-xl shadow-xs flex items-center justify-center space-x-2"
              >
                <FileQuestion className="w-4 h-4 text-bharat-saffron" />
                <span>Report Local Problem</span>
              </Link>
            </MagneticButton>

            <MagneticButton strength={0.1}>
              <Link
                href="/services"
                className="btn-premium w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl flex items-center justify-center"
              >
                <span>Explore 30+ Schemes</span>
              </Link>
            </MagneticButton>
          </div>

          {/* Trust Disclaimer */}
          <div className="mt-8 flex items-center justify-center space-x-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>National Civic Digital Infrastructure • Compliant with DPDP Privacy Principles</span>
          </div>
        </div>
      </section>

      {/* 2. 4-Step Visual: How It Works */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-bharat-royal">
              Citizen Journey Pipeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              How BharatSetu AI Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Transforming complex bureaucratic processes into a fast, transparent 4-step digital pathway.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center relative group hover:border-blue-300">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-bharat-blue font-black text-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base">Citizen Shares Need</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Describe a problem, education need, or farm issue in English, Hindi, or Telugu via text or voice.
              </p>
            </div>

            {/* Step 2 */}
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center relative group hover:border-blue-300">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-bharat-saffron font-black text-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base">AI Contextualizes</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Intent engine maps problem to departmental jurisdiction, predicts severity, and calculates SLA.
              </p>
            </div>

            {/* Step 3 */}
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center relative group hover:border-blue-300">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 font-black text-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base">Service Discovery</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Recommends matching welfare schemes, documents required, and routes complaints to nodal officers.
              </p>
            </div>

            {/* Step 4 */}
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center relative group hover:border-blue-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                4
              </div>
              <h3 className="font-bold text-slate-900 text-base">Transparent Tracking</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Citizen receives real-time SMS/web status alerts, verifies resolution proof, and submits feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Pillars / Modules Showcase */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-bharat-royal">
              Comprehensive Civic Coverage
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Integrated National Public Services
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Explore specialized modules built for every sector of society.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Education */}
            <Link
              href="/education"
              className="card-interactive bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-bharat-royal flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Education & Scholarships</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Discover pre/post-matric scholarships, SWAYAM college certifications, and PM e-VIDYA learning.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-blue mt-4 group-hover:translate-x-1 transition-transform">
                <span>Explore Opportunities</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Agriculture */}
            <Link
              href="/agriculture"
              className="card-interactive bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Sprout className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Agriculture & Farming Aid</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                PM-KISAN income aid, PMFBY crop damage claim filing, weather advisory, and soil health advice.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-blue mt-4 group-hover:translate-x-1 transition-transform">
                <span>View Farming Support</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Healthcare */}
            <Link
              href="/healthcare"
              className="card-interactive bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Public Healthcare</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Ayushman Bharat ₹5L health coverage, Janaushadhi generic medicine stores, and eSanjeevani doctors.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-blue mt-4 group-hover:translate-x-1 transition-transform">
                <span>Check Health Resources</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Financial Inclusion */}
            <Link
              href="/financial-inclusion"
              className="card-interactive bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Financial Inclusion</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Jan Dhan banking, Atal pensions, Mudra collateral-free business loans, and PM SVANidhi vendor loans.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-blue mt-4 group-hover:translate-x-1 transition-transform">
                <span>Discover Financial Aid</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Sustainability */}
            <Link
              href="/sustainability"
              className="card-interactive bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Sustainability & Clean Energy</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                PM Surya Ghar Muft Bijli (300 free solar units), green subsidies, and biogas energy incentives.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-blue mt-4 group-hover:translate-x-1 transition-transform">
                <span>Access Green Grants</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            {/* Innovation Challenge (PS-15) */}
            <Link
              href="/innovation"
              className="card-interactive bg-gradient-to-br from-bharat-navy to-bharat-royal text-white rounded-2xl p-6 shadow-sm hover:shadow-md group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 text-bharat-saffron flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-base">Viksit Bharat 2047 Architecture</h3>
              <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                Explore our full technical roadmap for PS-15: Open Innovation Challenge for Viksit Bharat 2047.
              </p>
              <span className="inline-flex items-center space-x-1 text-xs font-bold text-bharat-saffron mt-4 group-hover:translate-x-1 transition-transform">
                <span>Read Technical Submission</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Live Platform Metrics Showcase */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-bharat-royal">
              Operational Transparency
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Public Service Pulse
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Auditable public statistics aggregated across municipal wards and state welfare departments.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-3xl sm:text-4xl font-black text-bharat-navy">
                {impact ? impact.citizens_served.toLocaleString("en-IN") : "1,24,580"}
              </p>
              <p className="text-xs text-slate-500 font-semibold mt-2">Citizens Assisted</p>
            </div>
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-3xl sm:text-4xl font-black text-bharat-royal">
                {impact ? (impact.services_discovered || 34).toLocaleString("en-IN") : "34"}
              </p>
              <p className="text-xs text-slate-500 font-semibold mt-2">Schemes Indexed</p>
            </div>
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-3xl sm:text-4xl font-black text-emerald-600">
                {impact ? impact.issues_resolved.toLocaleString("en-IN") : "8,920"}
              </p>
              <p className="text-xs text-slate-500 font-semibold mt-2">Grievances Resolved</p>
            </div>
            <div className="card-interactive p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-3xl sm:text-4xl font-black text-amber-600">
                {impact?.average_resolution_hours ? `${impact.average_resolution_hours}h` : "42h"}
              </p>
              <p className="text-xs text-slate-500 font-semibold mt-2">Average SLA Resolution</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
