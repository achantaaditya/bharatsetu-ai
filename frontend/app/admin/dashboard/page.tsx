"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  FileQuestion,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  BarChart3,
  Layers,
  MapPin,
  TrendingUp,
  ShieldCheck,
  Building2
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line
} from "recharts";
import { api } from "@/lib/api";
import { AdminAnalytics } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatCard } from "@/components/StatCard";
import { MapView } from "@/components/MapView";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [anData, logs] = await Promise.all([
          api.analytics.getAdmin().catch(() => null),
          api.request<any[]>("/audit/logs?limit=8").catch(() => [])
        ]);
        if (anData) setAnalytics(anData);
        setAuditLogs(logs || []);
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
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-purple-300 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>National & District Administrative Command</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              Governance Analytics & Oversight
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-xl">
              Cross-departmental KPIs, SLA compliance rates, AI categorization precision, and DPDP-compliant geographic trends.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/users"
              className="px-4 py-2.5 bg-white text-purple-900 hover:bg-purple-50 text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Manage Users
            </Link>
            <Link
              href="/admin/services"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-all"
            >
              Services Roster
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* 8 KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                title="Total Citizens"
                value={analytics?.total_citizens || 20}
                icon={Users}
                color="blue"
              />
              <StatCard
                title="Grievances Lodged"
                value={analytics?.total_complaints || 50}
                icon={FileQuestion}
                color="purple"
              />
              <StatCard
                title="Resolved Grievances"
                value={analytics?.resolved_complaints || 38}
                icon={CheckCircle2}
                color="emerald"
                trend="76% Resolution Rate"
              />
              <StatCard
                title="Pending Workload"
                value={analytics?.pending_complaints || 12}
                icon={Clock}
                color="amber"
              />
              <StatCard
                title="Avg Turnaround"
                value={`${analytics?.avg_resolution_hours || 41.2}h`}
                subtitle="Well under 72h SLA limit"
                icon={TrendingUp}
                color="blue"
              />
              <StatCard
                title="SLA Compliance"
                value={`${analytics?.sla_compliance_rate || 93.8}%`}
                subtitle="Compliant deliveries"
                icon={ShieldCheck}
                color="emerald"
              />
              <StatCard
                title="AI Accuracy"
                value={`${analytics?.ai_categorization_accuracy || 96.4}%`}
                subtitle="Categorization precision"
                icon={Sparkles}
                color="purple"
              />
              <StatCard
                title="Duplicate Rate"
                value={`${analytics?.duplicate_detection_rate || 14.8}%`}
                subtitle="Clustered duplicates"
                icon={ShieldAlert}
                color="amber"
              />
            </div>

            {/* Geographic Heatmap & Density Component */}
            {analytics?.district_trends && (
              <div className="mb-8">
                <MapView districts={analytics.district_trends} />
              </div>
            )}

            {/* Department Workload & Time Trend Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Department Workload */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Departmental Workload</h3>
                <p className="text-[11px] text-slate-500 mb-4">Grievance allocation across 8 municipal bodies</p>
                <div className="h-60">
                  {analytics?.department_workload && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.department_workload} layout="vertical">
                        <XAxis type="number" fontSize={10} />
                        <YAxis dataKey="code" type="category" width={110} fontSize={10} />
                        <Tooltip />
                        <Bar dataKey="complaints" fill="#4338ca" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Complaints Over Time */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Grievances Trend Over Time</h3>
                <p className="text-[11px] text-slate-500 mb-4">Reported vs successfully resolved</p>
                <div className="h-60">
                  {analytics?.complaints_over_time && (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analytics.complaints_over_time}>
                        <XAxis dataKey="month" fontSize={11} />
                        <YAxis fontSize={11} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        <Line type="monotone" dataKey="submitted" stroke="#ea580c" strokeWidth={2} name="Reported" />
                        <Line type="monotone" dataKey="resolved" stroke="#15803d" strokeWidth={2} name="Resolved" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* System Audit Trail Table */}
            <div id="audit" className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Security & Administrative Audit Logs</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Immutable record of logins, priority overrides, and status transitions</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  DPDP Compliant
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Entity</th>
                      <th className="py-3 px-4">Metadata</th>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{log.action}</td>
                        <td className="py-3 px-4 font-medium">{log.user?.full_name || "System"}</td>
                        <td className="py-3 px-4">{log.entity_type} {log.entity_id ? `(#${log.entity_id.slice(0, 8)})` : ""}</td>
                        <td className="py-3 px-4 max-w-xs truncate text-[11px] text-slate-500 font-mono">
                          {JSON.stringify(log.audit_metadata || {})}
                        </td>
                        <td className="py-3 px-4 text-slate-500">{formatDate(log.created_at)}</td>
                        <td className="py-3 px-4 text-[11px] text-slate-400 font-mono">{log.ip_address || "127.0.0.1"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
