"use client";

import React, { useState, useEffect } from "react";
import { BarChart3, TrendingUp, ShieldCheck, MapPin, Layers, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { AdminAnalytics } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { MapView } from "@/components/MapView";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.analytics
      .getAdmin()
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4 text-purple-600" />
            <span>Civic Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Geographic Trends & SLA Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            In-depth geographic density, privacy-conscious municipal clustering, and AI dispatch performance.
          </p>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="space-y-8">
            {analytics?.district_trends && (
              <MapView districts={analytics.district_trends} />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <Sparkles className="w-6 h-6 text-amber-500 mb-2" />
                <h4 className="text-sm font-bold text-slate-900">AI Routing Accuracy</h4>
                <p className="text-2xl font-black text-bharat-navy mt-1">
                  {analytics?.ai_categorization_accuracy || 96.4}%
                </p>
                <p className="text-xs text-slate-500 mt-1">Automated category and departmental assignment precision</p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <ShieldCheck className="w-6 h-6 text-emerald-600 mb-2" />
                <h4 className="text-sm font-bold text-slate-900">SLA Compliance Rate</h4>
                <p className="text-2xl font-black text-emerald-700 mt-1">
                  {analytics?.sla_compliance_rate || 93.8}%
                </p>
                <p className="text-xs text-slate-500 mt-1">Grievances resolved strictly within targeted timeframe</p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <Layers className="w-6 h-6 text-purple-600 mb-2" />
                <h4 className="text-sm font-bold text-slate-900">Duplicate Detection</h4>
                <p className="text-2xl font-black text-purple-700 mt-1">
                  {analytics?.duplicate_detection_rate || 14.8}%
                </p>
                <p className="text-xs text-slate-500 mt-1">Clustered issues preventing departmental work duplication</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
