import React from "react";
import Link from "next/link";
import { Clock, MapPin, ChevronRight, AlertTriangle, ShieldCheck } from "lucide-react";
import { Complaint } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { PriorityBadge } from "./PriorityBadge";
import { formatDate } from "@/lib/utils";

interface ComplaintCardProps {
  complaint: Complaint;
  linkPrefix?: string;
}

export const ComplaintCard: React.FC<ComplaintCardProps> = ({ complaint, linkPrefix = "/complaints" }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-blue-300 transition-all shadow-xs hover:shadow-md p-5 flex flex-col justify-between group">
      <div>
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-xs font-bold text-bharat-navy bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            {complaint.ticket_number}
          </span>
          <div className="flex items-center space-x-1.5">
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>
        </div>

        {/* Title */}
        <Link href={`${linkPrefix}/${complaint.id}`}>
          <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-bharat-blue transition-colors">
            {complaint.title}
          </h3>
        </Link>

        {/* Category & District info */}
        <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500 mt-1.5">
          <span className="font-semibold text-slate-700">{complaint.category?.name || "Civic Grievance"}</span>
          {complaint.subcategory && (
            <>
              <span>•</span>
              <span className="text-slate-600 truncate">{complaint.subcategory}</span>
            </>
          )}
        </div>

        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
          {complaint.description}
        </p>

        {/* Duplicate indicator warning if flagged */}
        {complaint.is_duplicate && (
          <div className="mt-2.5 flex items-center space-x-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-1 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Potential duplicate report clustered with nearby ticket</span>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-1 truncate max-w-[65%]">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{complaint.district}, {complaint.state}</span>
        </div>

        <Link
          href={`${linkPrefix}/${complaint.id}`}
          className="font-bold text-bharat-blue hover:text-bharat-navy flex items-center space-x-0.5 group-hover:translate-x-0.5 transition-transform"
        >
          <span>Track</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
