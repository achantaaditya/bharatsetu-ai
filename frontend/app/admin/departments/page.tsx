"use client";

import React, { useState, useEffect } from "react";
import { Building2, Mail, Phone, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Department } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .getDepartments()
      .then((data) => setDepartments(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4 text-purple-600" />
            <span>Civic Bodies Roster</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Nodal Departments & Authorities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Directory of the 8 participating municipal corporations and state government departments.
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {departments.map((d) => (
              <div key={d.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      {d.code}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base leading-snug">{d.name}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{d.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                  <div className="flex items-center space-x-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{d.contact_email || "nodal@demo.gov.in"}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{d.phone || "+91-1800-11-2047"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
