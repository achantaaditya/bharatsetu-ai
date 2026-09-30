"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileQuestion,
  Clock,
  CheckCircle2,
  Bookmark,
  Bell,
  Sparkles,
  ArrowRight,
  Plus,
  Compass,
  GraduationCap,
  Sprout,
  HeartPulse,
  Landmark,
  Leaf
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { api } from "@/lib/api";
import { CitizenAnalytics, Complaint, ServiceRecommendationItem } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatCard } from "@/components/StatCard";
import { ComplaintCard } from "@/components/ComplaintCard";
import { RecommendationCard } from "@/components/RecommendationCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: "#3b82f6",
  ACKNOWLEDGED: "#6366f1",
  ASSIGNED: "#a855f7",
  IN_PROGRESS: "#f59e0b",
  RESOLVED: "#10b981",
  CLOSED: "#64748b"
};

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [analytics, setAnalytics] = useState<CitizenAnalytics | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [recommendations, setRecommendations] = useState<ServiceRecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [anData, compData, recData] = await Promise.all([
          api.analytics.getCitizen().catch(() => null),
          api.complaints.list({ limit: 4 }).catch(() => []),
          api.ai.recommendServices({ limit: 3 }).catch(() => ({ recommendations: [] }))
        ]);

        if (anData) setAnalytics(anData);
        setRecentComplaints(compData || []);
        setRecommendations(recData?.recommendations || []);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-bharat-navy via-bharat-blue to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Civic Dashboard • Viksit Bharat 2047</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black">
                Namaste, {user?.full_name || "Citizen"}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                {user?.profile?.district && user?.profile?.state ? (
                  <span>Registered Ward: <strong>{user.profile.district}, {user.profile.state}</strong> • </span>
                ) : null}
                Your single-window gateway for personalized welfare schemes and transparent grievance resolution.
              </p>
            </div>

            {/* Quick Action Button */}
            <div className="flex flex-wrap gap-2">
              <Link
                href="/complaints/new"
                className="btn-premium px-4 py-2.5 bg-bharat-saffron hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Report Civic Issue</span>
              </Link>
              <Link
                href="/assistant"
                className="btn-premium px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Ask AI Assistant</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Authenticated Citizen Profile Summary Card (Requirement 2) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 card-interactive">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-bharat-navy to-bharat-blue text-white flex items-center justify-center font-black text-lg shadow-sm">
              {user?.full_name ? user.full_name[0].toUpperCase() : "C"}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-slate-900">{user?.full_name || "Citizen of Bharat"}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {user?.role || "CITIZEN"}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {user?.phone_number ? `Verified Mobile: ${user.phone_number}` : "Verified Citizen Session"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5">
            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">State</span>
              <span className="font-bold text-slate-800">{user?.profile?.state || "Not specified"}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">District</span>
              <span className="font-bold text-slate-800">{user?.profile?.district || "Not specified"}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Language</span>
              <span className="font-bold text-slate-800 uppercase">{user?.profile?.preferred_language || "EN"}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Category</span>
              <span className="font-bold text-bharat-royal">{user?.profile?.social_category || "General Citizen"}</span>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* KPI Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                title={t("dash_my_grievances")}
                value={analytics?.total_complaints || 0}
                subtitle={t("dash_total_reported")}
                icon={FileQuestion}
                color="blue"
              />
              <StatCard
                title={t("dash_active_progress")}
                value={analytics?.active_complaints || 0}
                subtitle={t("dash_currently_resolving")}
                icon={Clock}
                color="amber"
              />
              <StatCard
                title={t("dash_resolved_tickets")}
                value={analytics?.resolved_complaints || 0}
                subtitle={t("dash_remediation_verified")}
                icon={CheckCircle2}
                color="emerald"
                trend="Avg 2.4 days SLA"
              />
              <StatCard
                title={t("dash_saved_schemes")}
                value={analytics?.saved_services || 0}
                subtitle={t("dash_bookmarked_ref")}
                icon={Bookmark}
                color="purple"
              />
            </div>

            {/* Visual Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Status Breakdown Chart */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">{t("dash_status_breakdown")}</h3>
                <p className="text-[11px] text-slate-500 mb-4">Distribution across current resolution stages</p>
                <div className="h-56">
                  {analytics?.status_distribution && analytics.status_distribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.status_distribution}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          outerRadius={75}
                          innerRadius={45}
                          paddingAngle={3}
                        >
                          {analytics.status_distribution.map((entry: any, index: number) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={STATUS_COLORS[entry.status] || "#3b82f6"}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      No status data available yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Category Breakdown Chart */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">{t("dash_top_categories")}</h3>
                <p className="text-[11px] text-slate-500 mb-4">Frequency by municipal service domain</p>
                <div className="h-56">
                  {analytics?.category_distribution && analytics.category_distribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.category_distribution} layout="vertical">
                        <XAxis type="number" fontSize={10} />
                        <YAxis dataKey="category" type="category" width={110} fontSize={10} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#1e3a8a" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      No category data available yet.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* AI Recommendations Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>{t("dash_ai_recommendations")}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Matched specifically for your citizen demographic profile in {user?.profile?.state || "Telangana"}
                  </p>
                </div>
                <Link
                  href="/services"
                  className="text-xs font-bold text-bharat-blue hover:text-bharat-navy flex items-center space-x-0.5"
                >
                  <span>{t("btn_explore_services")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendations.map((item) => (
                  <RecommendationCard key={item.service_id} item={item} />
                ))}
              </div>
            </div>

            {/* Recent Complaints Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{t("dash_recent_grievances")}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Live status and SLA tracking</p>
                </div>
                <Link
                  href="/complaints"
                  className="text-xs font-bold text-bharat-blue hover:text-bharat-navy flex items-center space-x-0.5"
                >
                  <span>{t("btn_track_complaint")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentComplaints.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recentComplaints.map((c) => (
                    <ComplaintCard key={c.id} complaint={c} />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <h4 className="text-sm font-bold text-slate-800">{t("dash_no_grievances_title")}</h4>
                  <p className="text-xs text-slate-500 mt-1">{t("dash_no_grievances_desc")}</p>
                  <Link
                    href="/complaints/new"
                    className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("btn_report_issue")}</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Quick Sector Pathways */}
            <div className="p-6 bg-white rounded-2xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Fast Civic Pathways
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <Link
                  href="/education"
                  className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-center transition-all group"
                >
                  <GraduationCap className="w-5 h-5 text-blue-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-slate-800 block">{t("nav_education")}</span>
                  <span className="text-[10px] text-slate-500">Scholarships</span>
                </Link>

                <Link
                  href="/agriculture"
                  className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-center transition-all group"
                >
                  <Sprout className="w-5 h-5 text-emerald-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-slate-800 block">{t("nav_agriculture")}</span>
                  <span className="text-[10px] text-slate-500">PMFBY & Kisan</span>
                </Link>

                <Link
                  href="/healthcare"
                  className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-center transition-all group"
                >
                  <HeartPulse className="w-5 h-5 text-rose-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-slate-800 block">{t("nav_healthcare")}</span>
                  <span className="text-[10px] text-slate-500">PM-JAY Cover</span>
                </Link>

                <Link
                  href="/financial-inclusion"
                  className="p-3 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 text-center transition-all group"
                >
                  <Landmark className="w-5 h-5 text-amber-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-slate-800 block">{t("nav_finance")}</span>
                  <span className="text-[10px] text-slate-500">Loans & Pensions</span>
                </Link>

                <Link
                  href="/sustainability"
                  className="p-3 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 text-center transition-all group"
                >
                  <Leaf className="w-5 h-5 text-teal-600 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-slate-800 block">{t("nav_sustainability")}</span>
                  <span className="text-[10px] text-slate-500">Solar & Waste</span>
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
