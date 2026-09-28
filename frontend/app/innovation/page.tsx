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
  FileCheck
} from "lucide-react";

export default function InnovationPage() {
  const [activeTab, setActiveTab] = useState<"architecture" | "priority" | "duplicate" | "recommendations">("priority");

  const INNOVATIONS = [
    {
      icon: <Scale className="w-6 h-6 text-bharat-navy" />,
      title: "Transparent Rule-Based Priority Engine",
      subtitle: "0–100 Explainable Scoring Matrix",
      desc: "Unlike unexplainable 'black-box' AI that risks municipal bias, BharatSetu computes priority deterministically using 5 verified vectors (Safety, Vulnerability, Recurrence, Infrastructure Hazard, Severity) with full human-readable rationale and statutory SLAs."
    },
    {
      icon: <CopyCheck className="w-6 h-6 text-bharat-saffron" />,
      title: "Smart Spatial & Semantic Duplicate Detection",
      subtitle: "Cluster & Token Similarity",
      desc: "Prevents government department overload by scanning newly lodged complaints against existing district clusters using Jaccard token similarity and spatial heuristics, alerting citizens and aggregating civic demand."
    },
    {
      icon: <Languages className="w-6 h-6 text-emerald-600" />,
      title: "Multilingual Regional Citizen Assistant",
      subtitle: "English, Hindi (हिंदी), & Telugu (తెలుగు)",
      desc: "Complete regional language parity with simulated voice toggle, zero-dependency offline deterministic civic fallback, and seamless Google Gemini hybrid scaling for natural citizen interaction."
    },
    {
      icon: <Compass className="w-6 h-6 text-blue-600" />,
      title: "Demographic Welfare Scheme Recommender",
      subtitle: "Privacy-Preserving Eligibility Matching",
      desc: "Cross-references citizen demographic parameters (farmers, students, senior citizens, BPL, Divyang) against central & state schemes to surface entitlements with confidence scores and statutory links."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-purple-600" />,
      title: "Statutory Disclaimers & Integrity Guardrails",
      subtitle: "Responsible AI Standards",
      desc: "Explicit prototype demarcations, medical non-diagnostic guardrails on healthcare, non-financial advice disclaimers on welfare programs, and immutable cryptographic audit logging for every administrative action."
    },
    {
      icon: <Layers className="w-6 h-6 text-amber-600" />,
      title: "Full RBAC with SLA Lifecycle Enforcement",
      subtitle: "Citizen, Officer, Admin Roles",
      desc: "Complete role-based separation of concerns with instant 1-click evaluation switchers, SLA countdown tracking, officer resolution proof uploads, and citizen satisfaction ratings."
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-bharat-navy/5 border border-bharat-navy/20 text-xs font-semibold text-bharat-navy">
          <Sparkles className="w-4 h-4 text-bharat-saffron" />
          PS-15: Innovation for Viksit Bharat 2047
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Architectural Innovations & Engineering Highlights
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          BharatSetu AI combines production-grade full-stack software architecture with explainable, ethical civic AI designed to power the next generation of Indian public administration.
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
              <span className="text-xs font-semibold text-bharat-navy">{item.subtitle}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Interactive Deep-Dive Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tabs Bar */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 overflow-x-auto">
          <button
            onClick={() => setActiveTab("priority")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "priority"
                ? "border-bharat-navy text-bharat-navy bg-white"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            1. Transparent Priority Engine
          </button>
          <button
            onClick={() => setActiveTab("duplicate")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "duplicate"
                ? "border-bharat-navy text-bharat-navy bg-white"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            2. Duplicate Detection Algorithm
          </button>
          <button
            onClick={() => setActiveTab("recommendations")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "recommendations"
                ? "border-bharat-navy text-bharat-navy bg-white"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            3. Scheme Matching Recommender
          </button>
          <button
            onClick={() => setActiveTab("architecture")}
            className={`px-6 py-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "architecture"
                ? "border-bharat-navy text-bharat-navy bg-white"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            4. Monorepo System Architecture
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          {activeTab === "priority" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Explainable 5-Factor Priority Matrix
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every grievance filed in BharatSetu is scored from 0 to 100 based on statutory civil impact heuristics. Officers and citizens see exactly why a grievance is flagged as CRITICAL, HIGH, MEDIUM, or LOW.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">1. Life & Safety Risk (+40 pts)</span>
                    <span className="text-[11px] font-mono text-rose-600 font-semibold">Immediate Hazard</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Triggers on open live electrical wires, contaminated drinking water, open manholes, structural collapse.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">2. Vulnerable Demographics (+25 pts)</span>
                    <span className="text-[11px] font-mono text-amber-600 font-semibold">Equity Multiplier</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Prioritizes grievances near schools, hospitals, primary health centers, or filed by senior citizens / Divyang.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">3. Recurrence & Escalation (+20 pts)</span>
                    <span className="text-[11px] font-mono text-blue-600 font-semibold">Chronic Failure</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Adds weight if multiple reports have surfaced in the same ward within the last 14 days without resolution.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">4. Environmental & Public Health (+15 pts)</span>
                    <span className="text-[11px] font-mono text-emerald-600 font-semibold">Epidemic Prevention</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Monitors stagnation, open sewage leaks, dengue risk factors, and burning municipal waste.
                  </p>
                </div>
              </div>

              {/* Formula Preview */}
              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto space-y-2">
                <div className="text-slate-400">{"// Algorithmic SLA Classification Formula:"}</div>
                <div className="text-emerald-400">
                  Priority Score = Base_Weight(Category) + Safety_Vector(0..40) + Vulnerability_Vector(0..25) + Recurrence_Multiplier(0..20)
                </div>
                <div className="text-amber-300">
                  if Score &gt;= 80: CRITICAL (SLA: 24 Hours) | if Score &gt;= 60: HIGH (SLA: 72 Hours) | if Score &gt;= 35: MEDIUM (SLA: 120 Hours) | else: LOW (SLA: 240 Hours)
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
                  Municipalities often receive hundreds of duplicate tickets for the exact same burst pipe or broken streetlight. BharatSetu detects these before lodging, allowing citizens to reinforce existing complaints rather than splitting officer attention.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">1. District & Category Spatial Filter</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Restricts the candidate search space strictly to active grievances within the same district and department to maintain ultra-fast $O(1)$ query times.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">2. Tokenized Jaccard Similarity</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Analyzes token sets after stripping civic stop words (e.g., &quot;problem&quot;, &quot;issue&quot;, &quot;street&quot;). Scores &ge; 0.45 trigger a high-confidence similarity alert to the citizen.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">3. Citizen Upvoting & Aggregation</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Rather than submitting an identical ticket, the citizen is offered a one-click button to view and track the active master ticket, boosting its priority score without clogging officer inboxes.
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
                  Demographic Welfare Scheme Recommender
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Citizens often miss out on central and state welfare benefits due to awareness gaps. BharatSetu matches their profile against eligibility matrices in real time.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-xs font-bold text-bharat-navy uppercase tracking-wider block mb-1">
                    Farmers
                  </span>
                  <p className="text-xs text-slate-600">
                    Matches PM-KISAN (₹6,000 direct income support), PM Fasal Bima Yojana (crop insurance), and subsidized solar irrigation pumps.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-xs font-bold text-bharat-navy uppercase tracking-wider block mb-1">
                    Students
                  </span>
                  <p className="text-xs text-slate-600">
                    Surfaces National Scholarship Portal (NSP), SWAYAM free online degree credits, and PMKVY skill vouchers.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-xs font-bold text-bharat-navy uppercase tracking-wider block mb-1">
                    BPL / Low-Income
                  </span>
                  <p className="text-xs text-slate-600">
                    Matches Ayushman Bharat PM-JAY (₹5 Lakh health cover), PM Awas Yojana (housing subsidy), and Antyodaya Anna Yojana.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "architecture" && (
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Modern Production Monorepo Stack
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Engineered with separation of concerns, strict type-safety, containerized deployment, and high-concurrency async Python runtime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block mb-1">Frontend Layer</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Next.js 14.2 (App Router)</li>
                    <li>• TypeScript 5.x</li>
                    <li>• Tailwind CSS & Civic Palette</li>
                    <li>• Recharts Interactive Charts</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block mb-1">Backend Core</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• FastAPI (Python 3.14 / 3.11)</li>
                    <li>• SQLAlchemy 2.0 ORM</li>
                    <li>• Alembic DB Migrations</li>
                    <li>• Bcrypt & PyJWT Authentication</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block mb-1">AI & Heuristics</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Multi-Factor Priority Engine</li>
                    <li>• Semantic Jaccard Deduplication</li>
                    <li>• MockAIProvider (Zero-API fallback)</li>
                    <li>• GeminiProvider (Hybrid AI)</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block mb-1">DevOps & CI/CD</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Multi-stage Dockerfiles</li>
                    <li>• Docker Compose Orchestration</li>
                    <li>• Pytest Automated Test Suite</li>
                    <li>• GitHub Actions Workflow</li>
                  </ul>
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
            Use the top navigation role switcher to toggle instantly between <strong>Citizen</strong> (lodge complaints, explore schemes), <strong>Officer</strong> (resolve grievances, track SLAs), and <strong>Admin</strong> (monitor city-wide analytics and audit trails).
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/assistant"
            className="px-5 py-2.5 bg-bharat-saffron hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-colors shadow-sm"
          >
            Launch AI Assistant
          </Link>
          <Link
            href="/officer/dashboard"
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl backdrop-blur-sm transition-colors border border-white/20"
          >
            Officer Queue
          </Link>
        </div>
      </div>
    </div>
  );
}
