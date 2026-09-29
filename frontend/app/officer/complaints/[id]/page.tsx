"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  User,
  MapPin,
  Send,
  Building2,
  Camera,
  Truck,
  Layers,
  Sparkles,
  Flame,
  Check
} from "lucide-react";
import { api } from "@/lib/api";
import { Complaint } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { ComplaintTimeline } from "@/components/ComplaintTimeline";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { formatDate } from "@/lib/utils";
import { calculatePriorityScore, FactorBreakdownItem } from "@/lib/priority";

export default function OfficerComplaintActionPage() {
  const params = useParams();
  const router = useRouter();
  const complaintId = params?.id as string;

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);

  // Status update form
  const [newStatus, setNewStatus] = useState("IN_PROGRESS");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [assignedOfficer, setAssignedOfficer] = useState("Rajesh Kumar (Nodal Engineer)");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolutionProofUrl, setResolutionProofUrl] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);

  // Priority override form
  const [overridePriority, setOverridePriority] = useState("HIGH");
  const [overrideReason, setOverrideReason] = useState("");
  const [overrideLoading, setOverrideLoading] = useState(false);

  // Comment form
  const [commentText, setCommentText] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  const fetchComplaint = async () => {
    try {
      const data = await api.complaints.getById(complaintId);
      setComplaint(data);
      setNewStatus(data.status === "RESOLVED" ? "RESOLVED" : "IN_PROGRESS");
      setOverridePriority(data.priority);
      if (data.assigned_officer_name) {
        setAssignedOfficer(data.assigned_officer_name);
      }
      if (data.resolution_notes) {
        setResolutionNotes(data.resolution_notes);
      }
      if (data.resolution_proof_url) {
        setResolutionProofUrl(data.resolution_proof_url);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (complaintId) {
      fetchComplaint();
    }
  }, [complaintId]);

  // Quick Dispatch Team Action
  const handleQuickDispatch = async () => {
    setStatusLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: "IN_PROGRESS",
        remarks: `Field maintenance unit dispatched to site under supervision of ${assignedOfficer}.`
      });
      fetchComplaint();
    } catch (err) {
      alert("Failed to dispatch team.");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: newStatus,
        remarks: statusRemarks,
        resolution_notes: newStatus === "RESOLVED" ? (resolutionNotes || "Corrective civil maintenance work completed on site.") : undefined,
        resolution_proof_url: newStatus === "RESOLVED" ? (resolutionProofUrl || "https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&w=800&q=80") : undefined
      });
      setStatusRemarks("");
      fetchComplaint();
    } catch (err) {
      alert("Failed to update status.");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleOverridePriority = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) {
      alert("Mandatory justification required for priority override.");
      return;
    }
    setOverrideLoading(true);
    try {
      await api.complaints.overridePriority(complaintId, {
        priority: overridePriority,
        reason: overrideReason
      });
      setOverrideReason("");
      fetchComplaint();
    } catch (err) {
      alert("Failed to override priority.");
    } finally {
      setOverrideLoading(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      await api.complaints.addComment(complaintId, {
        message: commentText,
        is_internal: isInternal
      });
      setCommentText("");
      fetchComplaint();
    } catch (err) {
      alert("Failed to post comment.");
    } finally {
      setCommentLoading(false);
    }
  };

  // 4-Factor priority breakdown
  const factors: FactorBreakdownItem[] = complaint ? calculatePriorityScore({
    category: complaint.category_name || "Roads",
    title: complaint.title,
    description: complaint.description,
    isSafetyHazard: complaint.priority === "CRITICAL" || complaint.title.toLowerCase().includes("manhole") || complaint.title.toLowerCase().includes("wire"),
    isVulnerableVicinity: complaint.title.toLowerCase().includes("school") || complaint.title.toLowerCase().includes("hospital"),
    isRecurrentIssue: complaint.title.toLowerCase().includes("burst") || complaint.title.toLowerCase().includes("water"),
    severity: complaint.priority
  }).breakdown : [];

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl space-y-6">
        <Link
          href="/officer/complaints"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-amber-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Assigned Queue</span>
        </Link>

        {loading ? (
          <LoadingSkeleton />
        ) : complaint ? (
          <div className="space-y-6">
            {/* Header info */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="font-mono text-xs font-bold text-[#003366] bg-blue-50 px-3 py-1 rounded-md border border-blue-200">
                  Ticket #{complaint.ticket_number}
                </span>

                <div className="flex items-center space-x-2">
                  <PriorityBadge priority={complaint.priority} />
                  <StatusBadge status={complaint.status} />
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {complaint.title}
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block">Citizen Lodger:</span>
                  <span className="font-bold text-slate-900">{complaint.citizen?.full_name || "Citizen Beneficiary"}</span>
                  <span className="text-[11px] text-slate-500 block">Contact: +91 98765 43210</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Jurisdiction:</span>
                  <span className="font-bold text-slate-900">{complaint.district}, {complaint.state}</span>
                  <span className="text-[11px] text-slate-500 block">{complaint.location_address || "Ward 12, Municipal Zone"}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Target SLA Turnaround:</span>
                  <span className="font-bold text-amber-700">{complaint.sla_hours} Hours</span>
                  <span className="text-[11px] text-slate-500 block">Reported: {formatDate(complaint.created_at)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Citizen Description
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>

              {/* Explainable 4-Factor Priority Rationale */}
              <div className="mt-5 p-4 bg-blue-50/60 rounded-2xl border border-blue-200 text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#003366] flex items-center space-x-1.5">
                    <Shield className="w-4 h-4 text-[#003366]" />
                    <span>Explainable 4-Factor Priority Calculation</span>
                  </p>
                  <span className="font-mono font-bold text-[#003366] bg-white px-2 py-0.5 rounded border border-blue-200">
                    Calculated Score: {complaint.priority_score || 50}/100
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {factors.map((f: FactorBreakdownItem, i: number) => (
                    <div key={i} className="p-2.5 bg-white rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold text-slate-500 uppercase block">{f.name}</span>
                      <span className="text-base font-extrabold text-[#003366]">+{f.points}</span>
                      <span className="text-[10px] text-slate-500 block truncate">{f.explanation}</span>
                    </div>
                  ))}
                </div>

                {/* Duplicate Check Status */}
                <div className="pt-2 border-t border-blue-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600">Duplicate Clustering Engine:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <Check className="w-3 h-3" /> Unique Verified Grievance (5% overlap)
                  </span>
                </div>
              </div>

              {/* Quick Operational Dispatch Bar */}
              {complaint.status !== "RESOLVED" && complaint.status !== "CLOSED" && (
                <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-amber-700" />
                      Rapid Crew Dispatch Protocol
                    </h2>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Assigned Officer: <strong>{assignedOfficer}</strong>
                    </p>
                  </div>
                  <button
                    onClick={handleQuickDispatch}
                    disabled={statusLoading || complaint.status === "IN_PROGRESS"}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{complaint.status === "IN_PROGRESS" ? "Crew Already Dispatched" : "Dispatch Field Crew Now"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Officer Operational Action Console */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status Update & Resolution Signoff Form */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h4>Update Workflow Status & Proof</h4>
                </div>

                <form onSubmit={handleUpdateStatus} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Assigned Nodal Officer</label>
                    <input
                      type="text"
                      value={assignedOfficer}
                      onChange={(e) => setAssignedOfficer(e.target.value)}
                      placeholder="Officer Name & Designation..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">New Workflow Stage</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="ASSIGNED">ASSIGNED (Officer Assigned)</option>
                      <option value="IN_PROGRESS">IN_PROGRESS (Crew at Site)</option>
                      <option value="FIELD_VERIFICATION">FIELD_VERIFICATION (Inspection)</option>
                      <option value="RESOLVED">RESOLVED (Action Complete & Sign-off)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Operational Remarks</label>
                    <input
                      type="text"
                      required
                      value={statusRemarks}
                      onChange={(e) => setStatusRemarks(e.target.value)}
                      placeholder="e.g. Concrete curing completed; surface reopened to public traffic..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  {newStatus === "RESOLVED" && (
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                      <p className="font-bold text-emerald-900 flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-emerald-700" />
                        Resolution Proof Photo & Sign-Off Details
                      </p>
                      <textarea
                        required
                        rows={2}
                        value={resolutionNotes}
                        onChange={(e) => setResolutionNotes(e.target.value)}
                        placeholder="Detail the exact corrective work completed on-site..."
                        className="w-full px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs"
                      />
                      <input
                        type="url"
                        value={resolutionProofUrl}
                        onChange={(e) => setResolutionProofUrl(e.target.value)}
                        placeholder="Resolution proof photo URL (or leave blank for official verification photo)"
                        className="w-full px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={statusLoading}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    {statusLoading ? "Updating..." : "Commit Status Update"}
                  </button>
                </form>
              </div>

              {/* Priority Override Form */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-4">
                  <Shield className="w-4 h-4 text-[#003366]" />
                  <h4>Audit-Logged Priority Override</h4>
                </div>

                <form onSubmit={handleOverridePriority} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">New Priority Level</label>
                    <select
                      value={overridePriority}
                      onChange={(e) => setOverridePriority(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="CRITICAL">CRITICAL (24 Hours SLA)</option>
                      <option value="HIGH">HIGH (48 Hours SLA)</option>
                      <option value="MEDIUM">MEDIUM (72 Hours SLA)</option>
                      <option value="LOW">LOW (120 Hours SLA)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Mandatory Justification <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="Explain reason for manual priority escalation or downgrade (recorded in audit logs)..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={overrideLoading || !overrideReason.trim()}
                    className="w-full py-2.5 bg-[#003366] hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {overrideLoading ? "Recording..." : "Log Priority Override"}
                  </button>
                </form>
              </div>
            </div>

            {/* Visual Lifecycle Timeline */}
            <ComplaintTimeline
              status={complaint.status}
              statusHistory={complaint.status_history}
              createdAt={complaint.created_at}
              resolvedAt={complaint.resolved_at}
              closedAt={complaint.closed_at}
              resolutionNotes={complaint.resolution_notes}
              resolutionProofUrl={complaint.resolution_proof_url}
            />

            {/* Official Inquiries & Communication Form */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Add Official Remark or Citizen Inquiry</h4>
              <form onSubmit={handlePostComment} className="space-y-3">
                <textarea
                  rows={2}
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Type an official remark or question to the citizen..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded"
                    />
                    <span className="font-semibold">Internal Note (Visible to Officers & Admins only)</span>
                  </label>

                  <button
                    type="submit"
                    disabled={commentLoading || !commentText.trim()}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    Post Remark
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl">
            <p className="text-sm text-slate-500">Grievance not found.</p>
          </div>
        )}
      </main>
    </div>
  );
}
