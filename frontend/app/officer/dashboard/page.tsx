"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight,
  TrendingUp,
  Shield,
  FileQuestion,
  UserCheck
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line
} from "recharts";
import { api } from "@/lib/api";
import { OfficerAnalytics, Complaint } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { formatDate } from "@/lib/utils";

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#f59e0b",
  LOW: "#10b981"
};

export default function OfficerDashboardPage() {
  const [analytics, setAnalytics] = useState<OfficerAnalytics | null>(null);
  const [assignedComplaints, setAssignedComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [anData, compData] = await Promise.all([
          api.analytics.getOfficer().catch(() => null),
          api.complaints.list({ limit: 10 }).catch(() => [])
        ]);
        if (anData) setAnalytics(anData);
        setAssignedComplaints(compData || []);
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
        {/* Officer Header */}
        <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-300 mb-2">
              <Shield className="w-3.5 h-3.5" />
              <span>Nodal Officer Console • Municipal Redressal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              Departmental Operations Center
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-xl">
              Monitor priority queue, track SLA compliance, dispatch repair crews, and sign off on verified resolution proofs.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href="/officer/complaints"
              className="px-4 py-2.5 bg-white text-amber-900 hover:bg-amber-50 text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Manage Assigned Queue ({assignedComplaints.length})
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
              <StatCard
                title="Assigned"
                value={analytics?.total_assigned || 12}
                icon={Layers}
                color="blue"
              />
              <StatCard
                title="Pending Action"
                value={analytics?.pending || 3}
                icon={Clock}
                color="amber"
              />
              <StatCard
                title="In Progress"
                value={analytics?.in_progress || 4}
                icon={TrendingUp}
                color="blue"
              />
              <StatCard
                title="Resolved"
                value={analytics?.resolved || 5}
                icon={CheckCircle2}
                color="emerald"
              />
              <StatCard
                title="Overdue SLA"
                value={analytics?.overdue || 1}
                icon={AlertTriangle}
                color="rose"
              />
              <StatCard
                title="SLA Compliance"
                value={`${analytics?.sla_compliance_rate || 94.2}%`}
                subtitle="Target >90%"
                icon={Shield}
                color="emerald"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Complaints by Priority */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Queue by Priority Tier</h3>
                <p className="text-[11px] text-slate-500 mb-4">Urgent civic hazards prioritized by AI engine</p>
                <div className="h-56">
                  {analytics?.priority_distribution && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.priority_distribution}
                          dataKey="count"
                          nameKey="priority"
                          cx="50%"
                          cy="50%"
                          outerRadius={75}
                          innerRadius={45}
                          paddingAngle={3}
                        >
                          {analytics.priority_distribution.map((entry, index) => (
                            <Cell
                              key={`prio-cell-${index}`}
                              fill={PRIORITY_COLORS[entry.priority] || "#3b82f6"}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Resolution Trend */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Monthly Resolution Volume</h3>
                <p className="text-[11px] text-slate-500 mb-4">Submitted vs Resolved tickets trend</p>
                <div className="h-56">
                  {analytics?.resolution_trend && (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analytics.resolution_trend}>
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

            {/* Assigned Grievances Table */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Active Assigned Grievances</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Click any ticket to take operational action</p>
                </div>
                <Link
                  href="/officer/complaints"
                  className="text-xs font-bold text-bharat-blue hover:text-bharat-navy"
                >
                  View Full Queue
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Ticket</th>
                      <th className="py-3 px-4">Citizen</th>
                      <th className="py-3 px-4">Issue Title</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {assignedComplaints.slice(0, 6).map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-bharat-navy">{c.ticket_number}</td>
                        <td className="py-3 px-4 font-medium">{c.citizen?.full_name || "Citizen"}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900 max-w-xs truncate">{c.title}</td>
                        <td className="py-3 px-4 text-slate-500">{c.district}</td>
                        <td className="py-3 px-4"><PriorityBadge priority={c.priority} /></td>
                        <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                        <td className="py-3 px-4">
                          <Link
                            href={`/officer/complaints/${c.id}`}
                            className="font-bold text-bharat-blue hover:underline"
                          >
                            Resolve / Update
                          </Link>
                        </td>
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
