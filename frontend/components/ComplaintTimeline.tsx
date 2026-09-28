"use client";

import React from "react";
import { CheckCircle2, Clock, AlertCircle, Shield, User, FileText } from "lucide-react";
import { ComplaintStatusHistory } from "@/types";
import { formatDate } from "@/lib/utils";

interface ComplaintTimelineProps {
  status: string;
  statusHistory?: ComplaintStatusHistory[];
  createdAt: string;
  resolvedAt?: string;
  closedAt?: string;
  resolutionNotes?: string;
  resolutionProofUrl?: string;
}

const ORDERED_STEPS = [
  { key: "SUBMITTED", label: "Grievance Lodged", desc: "Citizen submitted issue with location coordinates." },
  { key: "ACKNOWLEDGED", label: "AI Categorized", desc: "AI analyzed severity, SLA, and duplicate probability." },
  { key: "ASSIGNED", label: "Officer Assigned", desc: "Department nodal officer assigned for field action." },
  { key: "IN_PROGRESS", label: "Work In Progress", desc: "Field maintenance crew dispatched to site." },
  { key: "RESOLVED", label: "Resolved by Department", desc: "Corrective work completed & quality verified." },
  { key: "CLOSED", label: "Citizen Verified & Closed", desc: "Redressal confirmed satisfactory by citizen." }
];

export const ComplaintTimeline: React.FC<ComplaintTimelineProps> = ({
  status,
  statusHistory = [],
  createdAt,
  resolvedAt,
  closedAt,
  resolutionNotes,
  resolutionProofUrl
}) => {
  const getStepIndex = (st: string) => {
    switch (st.toUpperCase()) {
      case "SUBMITTED": return 0;
      case "ACKNOWLEDGED": return 1;
      case "ASSIGNED": return 2;
      case "IN_PROGRESS": return 3;
      case "WAITING_FOR_INFORMATION": return 3;
      case "RESOLVED": return 4;
      case "CLOSED": return 5;
      case "REOPENED": return 3;
      default: return 0;
    }
  };

  const currentIndex = getStepIndex(status);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">Redressal Lifecycle Timeline</h3>
          <p className="text-xs text-slate-500 mt-0.5">End-to-end transparent civic tracking</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
          Current State: {status.replace("_", " ")}
        </span>
      </div>

      <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {ORDERED_STEPS.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          // Find relevant history event
          const historyEntry = statusHistory.find(
            (h) => h.to_status.toUpperCase() === step.key || (step.key === "ACKNOWLEDGED" && h.to_status.toUpperCase() === "ACKNOWLEDGED")
          );

          return (
            <div key={step.key} className="relative group">
              {/* Timeline marker icon */}
              <div
                className={`absolute -left-[29px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                  isDone
                    ? "bg-bharat-blue border-white text-white shadow-xs"
                    : "bg-white border-slate-300 text-slate-300"
                } ${isCurrent ? "ring-4 ring-blue-100 ring-offset-1" : ""}`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-slate-300" />}
              </div>

              {/* Step info */}
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between">
                <p className={`text-sm font-bold ${isDone ? "text-slate-900" : "text-slate-400"}`}>
                  {step.label}
                </p>
                <span className="text-[11px] text-slate-400 mt-0.5 sm:mt-0 font-medium">
                  {historyEntry?.created_at ? formatDate(historyEntry.created_at) : (idx === 0 ? formatDate(createdAt) : (step.key === "RESOLVED" && resolvedAt ? formatDate(resolvedAt) : (step.key === "CLOSED" && closedAt ? formatDate(closedAt) : "")))}
                </span>
              </div>

              <p className={`text-xs mt-1 leading-relaxed ${isDone ? "text-slate-600" : "text-slate-400"}`}>
                {historyEntry?.remarks || step.desc}
              </p>

              {/* Officer / User attribution if present */}
              {historyEntry?.changed_by && (
                <div className="flex items-center space-x-1.5 mt-2 text-[11px] text-slate-500 bg-slate-50 border border-slate-100 rounded-md px-2 py-1 w-fit">
                  <User className="w-3 h-3 text-slate-400" />
                  <span>Actioned by: <strong>{historyEntry.changed_by.full_name}</strong> ({historyEntry.changed_by.role})</span>
                </div>
              )}

              {/* Resolution proof for resolved complaints */}
              {step.key === "RESOLVED" && isDone && resolutionNotes && (
                <div className="mt-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                  <p className="font-bold flex items-center space-x-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Official Resolution Note</span>
                  </p>
                  <p className="mt-1 text-slate-700">{resolutionNotes}</p>
                  {resolutionProofUrl && (
                    <a
                      href={resolutionProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 mt-2 text-[11px] font-bold text-emerald-700 underline"
                    >
                      <FileText className="w-3 h-3" />
                      <span>View Inspection / Resolution Proof Document</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
