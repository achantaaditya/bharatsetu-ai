"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Compass, Plus, Trash2, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const data = await api.services.list();
      setServices(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this public service?")) return;
    try {
      await api.services.delete(id);
      fetchAll();
    } catch {
      alert("Failed to delete service.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4 text-purple-600" />
              <span>Public Service Catalog</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Manage Services & Schemes
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Maintain active government schemes, verify guidelines documentation, and manage eligibility rules.
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Service Name</th>
                    <th className="py-3 px-4">Sector</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Coverage</th>
                    <th className="py-3 px-4">Scheme Type</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {services.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">{s.name}</td>
                      <td className="py-3 px-4">{s.category?.name || "General"}</td>
                      <td className="py-3 px-4 text-slate-600">{s.department?.name || "N/A"}</td>
                      <td className="py-3 px-4">{s.state}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.is_scheme ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                        }`}>
                          {s.is_scheme ? "Welfare Scheme" : "Public Service"}
                        </span>
                      </td>
                      <td className="py-3 px-4 flex items-center space-x-3">
                        <Link href={`/services/${s.id}`} className="font-bold text-bharat-blue hover:underline">
                          View
                        </Link>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="text-rose-600 hover:text-rose-800"
                          title="Delete Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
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
