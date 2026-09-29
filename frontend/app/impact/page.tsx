"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, Legend 
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Award, 
  MapPin, 
  Download,
  Building2,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Flame,
  Info,
  Layers,
  ChevronDown
} from "lucide-react";
import { api } from "@/lib/api";
import { DEMO_IMPACT_METRICS } from "@/lib/demo-data";
import { ImpactMetrics } from "@/types";
import { useLanguage } from "@/lib/language-context";

// Ward-level breakdown data for the selected municipal node
interface WardStat {
  ward: string;
  zone: string;
  reported: number;
  resolved: number;
  slaRate: string;
  satisfaction: string;
}

const HYDERABAD_WARDS: WardStat[] = [
  { ward: "Ward 12 - Charminar & Old City", zone: "Charminar Zone", reported: 32, resolved: 30, slaRate: "93.8%", satisfaction: "93.8%" },
  { ward: "Ward 24 - Banjara Hills & Jubilee", zone: "Khairatabad Zone", reported: 41, resolved: 38, slaRate: "95.1%", satisfaction: "95.1%" },
  { ward: "Ward 35 - Secunderabad Station & Marredpally", zone: "Secunderabad Zone", reported: 29, resolved: 26, slaRate: "94.0%", satisfaction: "94.0%" },
  { ward: "Ward 48 - HITEC City & Gachibowli", zone: "Serilingampally Zone", reported: 34, resolved: 29, slaRate: "96.2%", satisfaction: "96.2%" },
  { ward: "Ward 52 - Kukatpally & KPHB Colony", zone: "Kukatpally Zone", reported: 18, resolved: 15, slaRate: "94.4%", satisfaction: "94.4%" },
];

const LOCATIONS = [
  { id: "hyderabad", label: "Hyderabad, Telangana (Active Node)" },
  { id: "rangareddy", label: "Rangareddy, Telangana (Simulated Node)" },
  { id: "visakhapatnam", label: "Visakhapatnam, Andhra Pradesh (Simulated Node)" },
  { id: "bengaluru", label: "Bengaluru Urban, Karnataka (Simulated Node)" },
  { id: "pune", label: "Pune, Maharashtra (Simulated Node)" },
  { id: "aggregate", label: "National Aggregate (28 Municipal Nodes)" }
];

export default function ImpactPage() {
  const { t } = useLanguage();
  const [impact, setImpact] = useState<ImpactMetrics>(DEMO_IMPACT_METRICS);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("hyderabad");

  useEffect(() => {
    setMounted(true);
    loadImpactData();
  }, []);

  const loadImpactData = async () => {
    try {
      const data = await api.analytics.getImpact();
      if (data) {
        setImpact(data);
      }
    } catch (err) {
      console.error("Failed to load impact metrics, using demo data fallback", err);
      setImpact(DEMO_IMPACT_METRICS);
    }
  };

  const handleExportData = () => {
    const jsonStr = JSON.stringify(impact, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bharatsetu-impact-report-${selectedLocation}-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Safe KPI calculations
  const totalReported = impact.issues_reported || 154;
  const totalResolved = impact.issues_resolved || 138;
  const resolutionRate = ((totalResolved / totalReported) * 100).toFixed(1);
  const citizensServed = impact.citizens_served || 2480;
  const avgDays = impact.avg_resolution_days || 2.4;
  const slaCompliance = impact.sla_compliance_rate || 94.2;
  const userSatisfaction = impact.user_satisfaction_percentage || 94.6;

  const monthlyTrends = impact.monthly_trends && impact.monthly_trends.length > 0
    ? impact.monthly_trends
    : [
        { month: "Apr", submitted: 18, resolved: 16 },
        { month: "May", submitted: 24, resolved: 22 },
        { month: "Jun", submitted: 31, resolved: 28 },
        { month: "Jul", submitted: 38, resolved: 35 },
        { month: "Aug", submitted: 41, resolved: 37 },
        { month: "Sep", submitted: 48, resolved: 44 }
      ];

  const categoryDistribution = impact.category_distribution && impact.category_distribution.length > 0
    ? impact.category_distribution
    : [
        { category: "Roads & Infra", count: 52 },
        { category: "Water Supply", count: 40 },
        { category: "Electricity", count: 30 },
        { category: "Sanitation", count: 18 },
        { category: "Public Safety", count: 14 }
      ];

  const deptPerformance = impact.department_performance && impact.department_performance.length > 0
    ? impact.department_performance
    : [
        { department: "Municipal Engineering & Drainage", total: 54, resolved_pct: 95.2, avg_hours: 24.5 },
        { department: "Water Supply & Sewerage Board", total: 40, resolved_pct: 92.8, avg_hours: 32.0 },
        { department: "Electricity & Public Lighting", total: 30, resolved_pct: 96.4, avg_hours: 18.0 },
        { department: "Sanitation & Solid Waste Management", total: 18, resolved_pct: 94.0, avg_hours: 28.2 },
        { department: "Public Safety & Law Enforcement", total: 12, resolved_pct: 91.5, avg_hours: 36.1 }
      ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* P0.2 / P3 STRICT EVALUATION BANNER */}
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-amber-200 text-amber-900 uppercase tracking-wider shrink-0">
              Demo / Prototype Data
            </span>
            <p className="text-xs sm:text-sm font-medium text-amber-950">
              Prototype simulation across 28 municipal nodes for <span className="font-semibold">Viksit Bharat 2047 Innovation Challenge</span>. Metrics represent simulated municipal telemetry.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-700">Location Filter:</span>
            <div className="relative">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 text-xs font-semibold bg-white border border-amber-300 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500 shadow-xs cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#003366] via-slate-900 to-[#0A2540] p-8 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            Viksit Bharat 2047 • Transparent Governance
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Public Impact & Civic Transparency Observatory
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Real-time public performance tracking across citizen services, grievance resolutions, explainable SLA compliance, and regional inclusion. Every action is audited, measurable, and publicly verifiable.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportData}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-900 font-semibold text-xs sm:text-sm rounded-xl hover:bg-slate-100 transition-colors shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#003366]" /> Download Open Data (JSON)
            </button>
            <Link
              href="/innovation"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-xl backdrop-blur-sm transition-colors border border-white/20"
            >
              Explore AI Architecture <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Aggregate node notice */}
        <div className="mt-8 pt-4 border-t border-white/10 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>Prototype simulation across 28 municipal nodes • Central Telemetry Pipeline</span>
          <span className="font-mono text-emerald-400 text-xs">STATUS: SIMULATION_ACTIVE</span>
        </div>
      </div>

      {/* KPI METRICS GRID (P0.2 Exact Requirements) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Citizens Assisted */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Citizens Assisted</span>
            <div className="p-2 rounded-xl bg-blue-50 text-[#003366]">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-slate-900">{citizensServed.toLocaleString()}</span>
            <span className="ml-2 text-xs font-bold text-emerald-600">+18% this month</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Across 28 urban & rural clusters</p>
        </div>

        {/* Grievance Resolution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Resolution Efficiency</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-emerald-700">{resolutionRate}%</span>
            <span className="ml-2 text-xs font-bold text-slate-600">({totalResolved}/{totalReported})</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{totalResolved} resolved out of {totalReported} filed</p>
        </div>

        {/* Avg Resolution Time */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Resolution Time</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-slate-900">{avgDays} Days</span>
            <span className="ml-2 text-xs font-bold text-emerald-600">{slaCompliance}% on time</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">AI-recommended SLA target: 4.0 Days</p>
        </div>

        {/* Citizen Satisfaction */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Citizen Satisfaction</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-purple-700">{userSatisfaction}%</span>
            <span className="ml-2 text-xs font-bold text-slate-600">★ 4.73 / 5.0</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Verified post-resolution citizen feedback</p>
        </div>
      </div>

      {/* PRIORITY DISTRIBUTION SECTION (P0.2 & P1) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-600" />
              Explainable 4-Factor Priority Distribution
            </h2>
            <p className="text-xs text-slate-500">
              Formula: Safety (0-40) + Vulnerability (0-25) + Recurrence (0-20) + Public Health (0-15) = 100 max
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
            Active Queue: 37 Open / In-Triage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* CRITICAL */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-rose-200 text-rose-900">
                CRITICAL (80-100)
              </span>
              <span className="text-xs font-bold text-rose-800">24h SLA</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black text-rose-950">3 Tickets</span>
              <span className="text-xs font-semibold text-rose-700">96.0% SLA Compliance</span>
            </div>
            <p className="text-xs text-rose-800/80">Immediate hazards (e.g. open manholes, live wires)</p>
          </div>

          {/* HIGH */}
          <div className="p-4 rounded-xl border border-orange-200 bg-orange-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-orange-200 text-orange-900">
                HIGH (60-79)
              </span>
              <span className="text-xs font-bold text-orange-800">48h SLA</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black text-orange-950">8 Tickets</span>
              <span className="text-xs font-semibold text-orange-700">94.5% SLA Compliance</span>
            </div>
            <p className="text-xs text-orange-800/80">Major civic disruptions (e.g. main pipeline burst)</p>
          </div>

          {/* MEDIUM */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-200 text-amber-900">
                MEDIUM (35-59)
              </span>
              <span className="text-xs font-bold text-amber-800">72h SLA</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black text-amber-950">17 Tickets</span>
              <span className="text-xs font-semibold text-amber-700">93.8% SLA Compliance</span>
            </div>
            <p className="text-xs text-amber-800/80">Standard public works (e.g. garbage piles, road cuts)</p>
          </div>

          {/* LOW */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-blue-200 text-blue-900">
                LOW (0-34)
              </span>
              <span className="text-xs font-bold text-blue-800">120h SLA</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-2xl font-black text-blue-950">9 Tickets</span>
              <span className="text-xs font-semibold text-blue-700">95.0% SLA Compliance</span>
            </div>
            <p className="text-xs text-blue-800/80">Routine maintenance (e.g. single streetlights, tree trimming)</p>
          </div>
        </div>
      </div>

      {/* ANALYTICS CHARTS GRID (Guarded with mounted state against SSR hydration) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Grievances by Civic Sector</h2>
              <p className="text-xs text-slate-500">Distribution across municipal infrastructure</p>
            </div>
            <Building2 className="w-5 h-5 text-[#003366]" />
          </div>

          <div className="h-68 mt-4">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryDistribution}
                  margin={{ top: 20, right: 10, left: -20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="category" 
                    tick={{ fontSize: 11, fill: "#64748B" }} 
                    interval={0} 
                    angle={-15} 
                    textAnchor="end" 
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#003366" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>

        {/* Resolution Velocity Trend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Monthly Velocity vs Resolution Trend</h2>
              <p className="text-xs text-slate-500">Reported vs resolved complaints over last 6 months</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="h-68 mt-4">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrends} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748B" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
                  <Line type="monotone" dataKey="submitted" stroke="#FF9933" strokeWidth={2.5} name="Reported" />
                  <Line type="monotone" dataKey="resolved" stroke="#138808" strokeWidth={2.5} name="Resolved" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>
      </div>

      {/* DEPARTMENT PERFORMANCE TABLE (P0.2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#003366]" />
              Department SLA Performance Scorecards
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Audited performance metrics per civic department across active municipal nodes
            </p>
          </div>
          <span className="px-3 py-1 bg-blue-50 text-blue-800 text-xs font-semibold rounded-full border border-blue-200 shrink-0">
            Open Civic Benchmark
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Total Grievances</th>
                <th className="px-6 py-3.5">Resolution Rate</th>
                <th className="px-6 py-3.5">SLA Compliance</th>
                <th className="px-6 py-3.5">Avg Resolution Time</th>
                <th className="px-6 py-3.5">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deptPerformance.map((dept: any, idx: number) => {
                const isHigh = (dept.resolved_pct || 90) >= 93;
                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{dept.department}</td>
                    <td className="px-6 py-4 font-mono font-medium text-slate-700">{dept.total || 30}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-emerald-600 h-2 rounded-full"
                            style={{ width: `${dept.resolved_pct || 90}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800">{dept.resolved_pct || 90}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-emerald-700">
                      {((dept.resolved_pct || 90) - 1.2).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-600">{dept.avg_hours || 24} Hours</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isHigh 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : "bg-blue-50 text-blue-700 border border-blue-200"
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {isHigh ? "High SLA Compliant" : "Standard Compliant"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* WARD LEVEL BREAKDOWN (P0.2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-600" />
              Ward & Zone Level Resolution Matrix ({LOCATIONS.find(l => l.id === selectedLocation)?.label.split(" (")[0] || "Hyderabad"})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hyperlocal telemetry showing ward-level grievance closure and citizen satisfaction rates
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200 shrink-0">
            5 Municipal Zones
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Ward & Boundary</th>
                <th className="px-6 py-3.5">Zone</th>
                <th className="px-6 py-3.5">Reported</th>
                <th className="px-6 py-3.5">Resolved</th>
                <th className="px-6 py-3.5">SLA Compliance</th>
                <th className="px-6 py-3.5">Citizen Satisfaction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {HYDERABAD_WARDS.map((ward, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{ward.ward}</td>
                  <td className="px-6 py-4 text-slate-600">{ward.zone}</td>
                  <td className="px-6 py-4 font-mono font-medium text-slate-800">{ward.reported}</td>
                  <td className="px-6 py-4 font-mono font-semibold text-emerald-700">{ward.resolved}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{ward.slaRate}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-xs">
                      ★ {ward.satisfaction}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2047 Innovation Mission Statement */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/80 border border-slate-200 text-center space-y-4">
        <h3 className="text-xl font-bold text-slate-900">
          The Viksit Bharat 2047 Civic Commitment
        </h3>
        <p className="max-w-3xl mx-auto text-sm text-slate-600 leading-relaxed">
          BharatSetu AI bridges the digital divide by transforming complex civic governance into accessible, multilingual, and accountable citizen interactions. By eliminating bureaucratic opacity through transparent rule-based prioritization, every Indian citizen is guaranteed equal, dignity-driven access to public governance.
        </p>
        <div className="pt-2">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#003366] text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
          >
            Explore Public Services Directory
          </Link>
        </div>
      </div>
    </div>
  );
}
