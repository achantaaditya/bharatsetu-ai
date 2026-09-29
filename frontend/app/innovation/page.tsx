"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  Scale, 
  CopyCheck, 
  Languages, 
  Compass, 
  Lock, 
  Activity,
  CheckCircle,
  ArrowRight,
  Code2,
  Terminal,
  FileCheck,
  Server,
  Database,
  Smartphone,
  Check
} from "lucide-react";

export default function InnovationPage() {
  const [activeTab, setActiveTab] = useState<"architecture" | "priority" | "duplicate" | "recommendations">("priority");

  const INNOVATIONS = [
    {
      icon: <Scale className="w-6 h-6 text-[#003366]" />,
      title: "Explainable 4-Factor Priority Engine",
      subtitle: "0–100 Mathematical Scoring Matrix",
      desc: "Unlike opaque 'black-box' models that risk municipal bias, BharatSetu computes priority deterministically using 4 explainable factors: Safety (0-40), Vulnerability (0-25), Recurrence (0-20), and Public Health (0-15) with AI-recommended SLAs."
    },
    {
      icon: <CopyCheck className="w-6 h-6 text-amber-600" />,
      title: "Spatial & Semantic Deduplication",
      subtitle: "Cluster & Token Similarity",
      desc: "Prevents government department overload by scanning newly lodged complaints against existing municipal clusters using token similarity and location heuristics, alerting citizens and consolidating civic tickets."
    },
    {
      icon: <Languages className="w-6 h-6 text-emerald-600" />,
      title: "Multilingual Citizen Parity",
      subtitle: "English, हिन्दी, & తెలుగు",
      desc: "Native regional language parity with simulated voice toggle, zero-dependency offline deterministic civic fallback, and unified dictionary translations for all civic actions."
    },
    {
      icon: <Compass className="w-6 h-6 text-blue-600" />,
      title: "32+ Verified Welfare Schemes",
      subtitle: "Official Ministry Cross-Referencing",
      desc: "Cross-references citizen demographic parameters (farmers, students, women, street vendors, MSMEs, senior citizens, BPL) against authentic Central and State schemes with verified direct portal links."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-purple-600" />,
      title: "DPDP 2023 & Guardrails",
      subtitle: "Ethical & Responsible AI Standards",
      desc: "Explicit prototype demarcations, medical non-diagnostic guardrails on healthcare, non-financial advice disclaimers on welfare programs, and transparent audit logging for every administrative action."
    },
    {
      icon: <Layers className="w-6 h-6 text-orange-600" />,
      title: "End-to-End Civic Accountability",
      subtitle: "Citizen -> Officer -> Verification",
      desc: "Complete role-based separation of concerns with instant 1-click evaluation personas, SLA countdown tracking, officer resolution proof uploads, and citizen [Yes/No] reopening verification."
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-[#003366]">
          <Sparkles className="w-4 h-4 text-amber-500" />
          Viksit Bharat 2047 Innovation Challenge
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Architectural Innovations & Engineering Highlights
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          BharatSetu AI combines production-grade full-stack software architecture with explainable, ethical civic AI designed to power transparent, multilingual Indian public administration.
        </p>
      </div>

      {/* 6 Core Innovation Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INNOVATIONS.map((item, idx) => (
          <div
            key={idx}
            className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-3"
          >
            <div className="p-3 w-fit rounded-xl bg-slate-50 border border-slate-100">
              {item.icon}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
              <span className="text-xs font-semibold text-[#003366]">{item.subtitle}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Interactive Deep-Dive Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tabs Bar */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("priority")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "priority"
                ? "border-[#003366] text-[#003366] bg-white font-bold"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            1. Explainable 4-Factor Priority Engine
          </button>
          <button
            onClick={() => setActiveTab("duplicate")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "duplicate"
                ? "border-[#003366] text-[#003366] bg-white font-bold"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            2. Deduplication Algorithm
          </button>
          <button
            onClick={() => setActiveTab("recommendations")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "recommendations"
                ? "border-[#003366] text-[#003366] bg-white font-bold"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            3. Scheme Eligibility Recommender
          </button>
          <button
            onClick={() => setActiveTab("architecture")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "architecture"
                ? "border-[#003366] text-[#003366] bg-white font-bold"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            4. End-to-End System Architecture (P15)
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          {activeTab === "priority" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Explainable 4-Factor Priority Engine (P1.1 Verified)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every grievance filed in BharatSetu is scored from 0 to 100 based on four transparent factors. Citizens and municipal officers see the precise breakdown of why a ticket is categorized as CRITICAL, HIGH, MEDIUM, or LOW.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">1. Public Safety Risk (0–40 pts)</span>
                    <span className="text-[11px] font-mono text-rose-600 font-semibold">Immediate Danger</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Assesses life hazards: live hanging electrical cables, deep open manholes, contaminated drinking water, or structural bridge/building collapse.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">2. Vulnerable Vicinity (0–25 pts)</span>
                    <span className="text-[11px] font-mono text-amber-600 font-semibold">Sensitive Zone</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Triggers when within 50 meters of primary schools, government hospitals, maternity clinics, bus terminals, or high-density pedestrian junctions.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">3. Recurrence & Impact (0–20 pts)</span>
                    <span className="text-[11px] font-mono text-blue-600 font-semibold">Chronic Disruption</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Accounts for repeated municipal failures in the same ward within the last 14 days and broader area disruption.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">4. Public Health Hazard (0–15 pts)</span>
                    <span className="text-[11px] font-mono text-emerald-600 font-semibold">Biohazard & Sanitation</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Evaluates sewage backflows, stagnant stormwater breeding dengue vectors, rotting carcass/solid waste piles, and toxic burning.
                  </p>
                </div>
              </div>

              {/* Exact Formula Box */}
              <div className="p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto space-y-3">
                <div className="text-slate-400">{"// Canonical Priority Score Formula (Max 100):"}</div>
                <div className="text-emerald-400 font-bold text-sm">
                  Priority Score = Safety(0–40) + Vulnerability(0–25) + Recurrence(0–20) + Public_Health(0–15)
                </div>
                <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <div className="p-2 rounded bg-rose-950/60 border border-rose-800 text-rose-300">
                    <strong>80–100: CRITICAL</strong><br/>
                    AI-recommended SLA: 24h
                  </div>
                  <div className="p-2 rounded bg-orange-950/60 border border-orange-800 text-orange-300">
                    <strong>60–79: HIGH</strong><br/>
                    AI-recommended SLA: 48h
                  </div>
                  <div className="p-2 rounded bg-amber-950/60 border border-amber-800 text-amber-300">
                    <strong>35–59: MEDIUM</strong><br/>
                    AI-recommended SLA: 72h
                  </div>
                  <div className="p-2 rounded bg-blue-950/60 border border-blue-800 text-blue-300">
                    <strong>0–34: LOW</strong><br/>
                    AI-recommended SLA: 120h
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "duplicate" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Spatial & Semantic Deduplication Engine
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Municipalities often receive dozens of duplicate reports for the same pipeline burst or pothole. BharatSetu flags probable duplicates before submission, consolidating citizen voice rather than fracturing departmental attention.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">1. Spatial & Category Bounding</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Restricts duplicate candidate search to active unresolved grievances in the same municipal ward and department cluster.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">2. Tokenized Jaccard Similarity</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Computes set-overlap ratio between normalized query tokens:
                      <code className="ml-1 px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded text-[11px] font-mono">
                        J(A, B) = |A ∩ B| / |A ∪ B|
                      </code>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">3. Citizen Upvoting & Demand Consolidation</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Citizens can attach themselves to an existing ticket, increasing its recurrence factor and urgency without generating duplicate paperwork for the officer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "recommendations" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  32+ Scheme Demographic Matching Engine
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Surfaces relevant government benefits by matching demographic profiles against verified statutory scheme guidelines across agriculture, health, education, and finance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-slate-900 block">Verified Ministry Portals</span>
                  <p className="text-xs text-slate-600">
                    Every scheme links directly to official government domains (e.g. <code className="text-[#003366] font-bold">pmkisan.gov.in</code>, <code className="text-[#003366] font-bold">mudra.org.in</code>, <code className="text-[#003366] font-bold">pmsvanidhi.mohua.gov.in</code>).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-slate-900 block">Up-to-Date Entitlement Caps</span>
                  <p className="text-xs text-slate-600">
                    Reflects latest central budget updates: PM MUDRA up to ₹20 Lakhs, PM SVANidhi enhanced 3rd tranche to ₹50,000, and PM Surya Ghar up to ₹78,000 subsidy.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* P15: ARCHITECTURE VISUALIZATION */}
          {activeTab === "architecture" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  BharatSetu AI End-to-End System Architecture (P15)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Decoupled, resilient civic technology pipeline built for 99.9% uptime, zero-dependency offline fallback, and transparent citizen verification.
                </p>
              </div>

              {/* Visual Pipeline Flow */}
              <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-6 overflow-x-auto">
                <div className="text-xs uppercase tracking-wider font-bold text-amber-400">
                  Civic Telemetry & Action Pipeline
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 min-w-[650px]">
                  {/* Step 1 */}
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
                      <Smartphone className="w-4 h-4" />
                      <span>1. Ingestion</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Citizen Web Portal or Wakit WhatsApp OTP Channel
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                      <Cpu className="w-4 h-4" />
                      <span>2. Triage</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Explainable 4-Factor Priority & Spatial Deduplication
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <Server className="w-4 h-4" />
                      <span>3. Routing</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Department Assignment & SLA Countdown Timer
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400">
                      <ShieldCheck className="w-4 h-4" />
                      <span>4. Action</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Nodal Officer Crew Dispatch & Resolution Proof Upload
                    </p>
                  </div>

                  {/* Step 5 */}
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
                      <Check className="w-4 h-4" />
                      <span>5. Verification</span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Citizen Confirmation or In-UI Reopen Workflow
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                  <span>Stack: Next.js 14 App Router • TypeScript • Tailwind CSS • Vercel Serverless</span>
                  <span className="font-mono text-emerald-400">STATUS: PRODUCTION_READY</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Evaluation Callout for Hackathon Judges */}
      <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <CheckCircle className="w-3.5 h-3.5" /> Ready for Live Evaluation
          </div>
          <h3 className="text-xl font-bold">Experience the Full End-to-End Workflow</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Use the Hackathon evaluation persona buttons on <strong>/login</strong> to inspect <strong>Citizen</strong> (lodge complaints, verify resolution), <strong>Officer</strong> (dispatch crews, upload resolution proofs), and <strong>Open Impact Observatory</strong> (/impact).
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/assistant"
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-colors shadow-sm"
          >
            Launch AI Assistant
          </Link>
          <Link
            href="/impact"
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl backdrop-blur-sm transition-colors border border-white/20"
          >
            Impact Observatory
          </Link>
        </div>
      </div>
    </div>
  );
}
