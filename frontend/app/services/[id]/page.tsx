"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  CheckCircle2,
  FileText,
  Building2,
  ShieldCheck,
  AlertTriangle,
  FileQuestion,
  Share2
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function ServiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params?.id as string;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (serviceId) {
      api.services
        .getById(serviceId)
        .then((data) => {
          setService(data);
          setIsSaved(!!data.is_saved);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [serviceId]);

  const toggleSave = async () => {
    if (!service) return;
    try {
      if (isSaved) {
        await api.services.unsave(service.id);
        setIsSaved(false);
      } else {
        await api.services.save(service.id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl">
        <Link
          href="/services"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-bharat-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Public Services</span>
        </Link>

        {loading ? (
          <LoadingSkeleton />
        ) : service ? (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-bharat-royal border border-blue-100">
                    {service.category?.name || "Civic Service"}
                  </span>
                  {service.is_scheme && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Government Welfare Scheme
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    Coverage: {service.state}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleSave}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                      isSaved
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
                    <span>{isSaved ? "Bookmarked" : "Save Scheme"}</span>
                  </button>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {service.name}
              </h1>

              <div className="flex items-center space-x-2 text-xs text-slate-600 mt-2">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{service.department?.name || "Government Department"}</span>
                {service.department?.contact_email && (
                  <span className="text-slate-400">({service.department.contact_email})</span>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Program Overview
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {service.description}
                </p>
              </div>

              {/* Official Action Bar */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {service.official_url ? (
                  <a
                    href={service.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/20 flex items-center space-x-2"
                  >
                    <span>Verify on official source</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-500 bg-slate-100 px-4 py-2.5 rounded-xl">
                    Digital Municipal Service
                  </span>
                )}

                <Link
                  href={`/complaints/new?title=Issue with ${encodeURIComponent(service.name)}&cat=Other Civic Issues`}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                >
                  <FileQuestion className="w-4 h-4 text-bharat-saffron" />
                  <span>Report Grievance on this Service</span>
                </Link>
              </div>
            </div>

            {/* Eligibility & Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Eligibility */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h4>Eligibility Criteria</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {service.eligibility || "Open to all general public residents fulfilling standard departmental prerequisites."}
                </p>

                <div className="mt-4 p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl text-[11px] text-emerald-800">
                  <p>
                    <strong>Tip:</strong> You can verify personalized eligibility through your citizen profile or by asking the AI Assistant.
                  </p>
                </div>
              </div>

              {/* Required Documents */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-3">
                  <FileText className="w-4 h-4 text-bharat-royal" />
                  <h4>Mandatory Documents Checklist</h4>
                </div>

                {service.required_documents && service.required_documents.length > 0 ? (
                  <ul className="space-y-2">
                    {service.required_documents.map((doc, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-xs text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-bharat-blue" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    Aadhaar card and standard residential address proof required.
                  </p>
                )}
              </div>
            </div>

            {/* Application Process */}
            {service.application_process && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 mb-2">Step-by-Step Application Process</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {service.application_process}
                </p>
              </div>
            )}

            {/* Legal Notice */}
            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-slate-500 text-[11px] text-center">
              <p>
                BharatSetu AI is an independent innovation prototype. This directory lists prototype/demo data for the Viksit Bharat 2047 Innovation Challenge.
                Verify all operational procedures on official ministerial domains.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl">
            <p className="text-sm text-slate-500">Service not found.</p>
          </div>
        )}
      </main>
    </div>
  );
}
