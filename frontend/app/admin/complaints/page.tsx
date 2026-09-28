"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FileQuestion, Search, Shield, Filter } from "lucide-react";
import { api } from "@/lib/api";
import { Complaint } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { formatDate } from "@/lib/utils";

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.complaints
      .list({ limit: 50 })
      .then((data) => setComplaints(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">
            <FileQuestion className="w-4 h-4 text-purple-600" />
            <span>Master Redressal Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            System-Wide Grievance Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Cross-departmental monitoring of all 50+ seeded civic reports across Indian districts.
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Citizen</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">SLA</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-bharat-navy">{c.ticket_number}</td>
                      <td className="py-3 px-4 font-medium">{c.citizen?.full_name || "Citizen"}</td>
                      <td className="py-3 px-4 text-slate-600">{c.category?.name}</td>
                      <td className="py-3 px-4 text-slate-500">{c.district}</td>
                      <td className="py-3 px-4"><PriorityBadge priority={c.priority} /></td>
                      <td className="py-3 px-4 font-bold text-amber-700">{c.sla_hours}h</td>
                      <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                      <td className="py-3 px-4">
                        <Link href={`/complaints/${c.id}`} className="font-bold text-bharat-blue hover:underline">
                          View Timeline
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
