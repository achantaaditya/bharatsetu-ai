"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Landmark,
  ShieldAlert,
  Coins,
  CreditCard,
  Building,
  PiggyBank,
  CheckCircle2,
  ExternalLink
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function FinancialInclusionPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .list({ category: "financial-inclusion" })
      .then((data) => setServices(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Statutory Financial Disclaimer */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center space-x-3 text-xs text-bharat-navy shadow-2xs">
          <ShieldAlert className="w-5 h-5 text-bharat-royal shrink-0" />
          <p className="leading-relaxed">
            <strong>Financial Information Notice:</strong> BharatSetu AI provides verified public welfare scheme information.
            This service does <strong>not</strong> provide personalized financial advice, investment recommendations, or credit approval.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <Landmark className="w-4 h-4 text-amber-600" />
            <span>Inclusive Economic Growth</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Financial Inclusion & Empowerment Schemes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Universal zero-balance banking, micro-enterprise loans, collateral-free credit, and lifelong pensions for all.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <CreditCard className="w-6 h-6 text-bharat-royal mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Jan Dhan Banking</h4>
            <p className="text-xs text-slate-500 mt-1">Zero balance accounts, RuPay debit cards, and insurance cover.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <Coins className="w-6 h-6 text-amber-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Mudra Micro Loans</h4>
            <p className="text-xs text-slate-500 mt-1">Collateral-free enterprise credit up to ₹10 Lakhs under PMMY.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <PiggyBank className="w-6 h-6 text-emerald-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Atal Pension (APY)</h4>
            <p className="text-xs text-slate-500 mt-1">Guaranteed monthly pension of ₹1,000 to ₹5,000 for workers post-60.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <Building className="w-6 h-6 text-purple-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">PM SVANidhi</h4>
            <p className="text-xs text-slate-500 mt-1">Subsidized working capital loan of ₹10,000 to ₹50,000 for vendors.</p>
          </div>
        </div>

        {/* Services List */}
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Direct Benefit & Credit Programs
        </h3>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
