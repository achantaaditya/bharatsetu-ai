"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bookmark, ExternalLink, ShieldCheck, ChevronRight, FileText, CheckCircle2 } from "lucide-react";
import { Service } from "@/types";
import { api } from "@/lib/api";

interface ServiceCardProps {
  service: Service;
  onBookmarkToggle?: (saved: boolean) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onBookmarkToggle }) => {
  const [isSaved, setIsSaved] = useState<boolean>(!!service.is_saved);
  const [saving, setSaving] = useState<boolean>(false);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSaving(true);
    try {
      if (isSaved) {
        await api.services.unsave(service.id);
        setIsSaved(false);
        onBookmarkToggle?.(false);
      } else {
        await api.services.save(service.id);
        setIsSaved(true);
        onBookmarkToggle?.(true);
      }
    } catch (err) {
      console.error("Bookmark failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-blue-300 transition-all shadow-xs hover:shadow-md flex flex-col justify-between p-5 group relative overflow-hidden">
      {/* Top indicator stripe */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-bharat-blue via-bharat-royal to-bharat-saffron opacity-0 group-hover:opacity-100 transition-opacity" />

      <div>
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-bharat-royal border border-blue-100">
              {service.category?.name || "Civic Service"}
            </span>
            {service.is_scheme && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Government Scheme
              </span>
            )}
            <span className="text-[10px] font-medium text-slate-500">
              {service.state || "All India"}
            </span>
          </div>

          <button
            onClick={handleBookmark}
            disabled={saving}
            className={`p-1.5 rounded-lg border transition-colors ${
              isSaved
                ? "bg-amber-50 border-amber-200 text-amber-600"
                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            }`}
            title={isSaved ? "Saved to Bookmarks" : "Save Service"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
          </button>
        </div>

        <Link href={`/services/${service.id}`} className="block group-hover:text-bharat-blue">
          <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-bharat-blue transition-colors">
            {service.name}
          </h3>
        </Link>

        <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1">
          <span>{service.department?.name || "Government Department"}</span>
        </p>

        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
          {service.description}
        </p>

        {service.eligibility && (
          <div className="mt-3 p-2 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
            <p className="font-bold text-slate-700 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>Key Eligibility</span>
            </p>
            <p className="text-slate-600 line-clamp-1 mt-0.5">{service.eligibility}</p>
          </div>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
        {service.official_url ? (
          <a
            href={service.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-slate-500 hover:text-bharat-blue flex items-center space-x-1 transition-colors"
          >
            <span>Verify on official source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-[11px] text-slate-400">Digital Portal</span>
        )}

        <Link
          href={`/services/${service.id}`}
          className="text-xs font-bold text-bharat-blue hover:text-bharat-navy flex items-center space-x-0.5 group-hover:translate-x-0.5 transition-transform"
        >
          <span>View Guidelines</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
