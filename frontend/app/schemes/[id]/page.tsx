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
  FileQuestion,
  Share2,
  Sparkles
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useLanguage } from "@/lib/language-context";

export default function SchemeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const schemeId = params?.id as string;
  const { t } = useLanguage();

  const [scheme, setScheme] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (schemeId) {
      api.services
        .getById(schemeId)
        .then((data) => {
          setScheme(data);
          setIsSaved(!!data.is_saved);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [schemeId]);

  const toggleSave = async () => {
    if (!scheme) return;
    try {
      if (isSaved) {
        await api.services.unsave(scheme.id);
        setIsSaved(false);
      } else {
        await api.services.save(scheme.id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl">
        <Link
          href="/schemes"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-bharat-blue mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("scheme_back")}</span>
        </Link>

        {loading ? (
          <LoadingSkeleton />
        ) : scheme ? (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-bharat-royal border border-blue-100">
                    {scheme.category?.name || "Government Welfare"}
                  </span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Government Welfare Scheme
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Coverage: {scheme.state || "All India"}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleShare}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-600 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copied ? "Link Copied!" : t("scheme_share")}</span>
                  </button>
                  <button
                    onClick={toggleSave}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                      isSaved
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
                    <span>{isSaved ? t("scheme_saved") : t("scheme_save")}</span>
                  </button>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {scheme.name}
              </h1>

              <div className="flex items-center space-x-2 text-xs text-slate-600 mt-2">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{scheme.department?.name || "Government Ministry / Nodal Agency"}</span>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {t("scheme_benefits")} & Overview
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {scheme.description}
                </p>
              </div>

              {/* Official Action Bar */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {scheme.official_url ? (
                  <a
                    href={scheme.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/20 flex items-center space-x-2"
                  >
                    <span>{t("btn_verify_official")}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-500 bg-slate-100 px-4 py-2.5 rounded-xl">
                    Official Portal Guidelines
                  </span>
                )}

                <Link
                  href={`/assistant?q=${encodeURIComponent("Am I eligible for " + scheme.name + "?")}`}
                  className="px-5 py-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Check Eligibility with AI</span>
                </Link>

                <Link
                  href={`/complaints/new?title=Issue with ${encodeURIComponent(scheme.name)}&cat=Other Civic Issues`}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                >
                  <FileQuestion className="w-4 h-4 text-bharat-saffron" />
                  <span>Report Grievance on this Scheme</span>
                </Link>
              </div>
            </div>

            {/* Eligibility & Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Eligibility */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h4>{t("scheme_eligibility")}</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {scheme.eligibility || "Open to all general public citizens meeting nodal agency guidelines."}
                </p>
              </div>

              {/* Required Documents */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-3">
                  <FileText className="w-4 h-4 text-bharat-royal" />
                  <h4>{t("scheme_documents")}</h4>
                </div>

                {scheme.required_documents && scheme.required_documents.length > 0 ? (
                  <ul className="space-y-2">
                    {scheme.required_documents.map((doc, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-xs text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-bharat-blue" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    Aadhaar card, income certificate, and residential proof required.
                  </p>
                )}
              </div>
            </div>

            {/* Application Process */}
            {scheme.application_process && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 mb-2">{t("scheme_process")}</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {scheme.application_process}
                </p>
              </div>
            )}

            {/* Legal Notice */}
            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-slate-500 text-[11px] text-center">
              <p>
                BharatSetu AI aggregates public scheme details directly from official government sources.
                Verify final terms and official documentation with concerned departmental offices.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <p className="text-sm text-slate-500">Scheme details not found.</p>
          </div>
        )}
      </main>
    </div>
  );
}
