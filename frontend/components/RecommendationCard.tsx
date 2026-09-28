import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { ServiceRecommendationItem } from "@/types";

interface RecommendationCardProps {
  item: ServiceRecommendationItem;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ item }) => {
  const confidencePercent = Math.round(item.confidence * 100);

  return (
    <div className="bg-gradient-to-br from-blue-50/70 via-white to-slate-50 border border-blue-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100/70 text-bharat-royal">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>AI Recommended</span>
          </span>
          <div className="text-right">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              {confidencePercent}% Relevance
            </span>
          </div>
        </div>

        <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1 mt-1">
          {item.name}
        </h4>
        <p className="text-[11px] text-slate-500">{item.department || item.category}</p>

        <div className="mt-2.5 p-2 bg-white/90 rounded-xl border border-blue-100 text-xs">
          <p className="text-[11px] text-slate-700 leading-relaxed">
            <strong>Why:</strong> {item.reason}
          </p>
        </div>

        {item.eligibility_hint && (
          <p className="text-[11px] text-slate-600 mt-2 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
            <span className="truncate">{item.eligibility_hint}</span>
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-blue-100 flex items-center justify-between">
        {item.official_url ? (
          <a
            href={item.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-slate-500 hover:text-bharat-blue flex items-center space-x-1"
          >
            <span>Official Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-[11px] text-slate-400">Public Scheme</span>
        )}

        <Link
          href={`/services/${item.service_id}`}
          className="text-xs font-bold text-bharat-blue hover:text-bharat-navy flex items-center space-x-1 hover:translate-x-0.5 transition-transform"
        >
          <span>View Service</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
