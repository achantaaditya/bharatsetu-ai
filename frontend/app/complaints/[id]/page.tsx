"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Building2,
  User,
  Shield,
  MessageSquare,
  Send,
  Star,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  FileText,
  X,
  Camera,
  Check,
  Flame,
  Info
} from "lucide-react";
import { api } from "@/lib/api";
import { Complaint } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { StatusBadge } from "@/components/StatusBadge";
import { PriorityBadge } from "@/components/PriorityBadge";
import { ComplaintTimeline } from "@/components/ComplaintTimeline";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/lib/auth-context";
import { formatDate } from "@/lib/utils";

export default function ComplaintTrackingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const complaintId = params?.id as string;
  const { user } = useAuth();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);

  // Resolution verification & feedback
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const fetchComplaint = async () => {
    try {
      const data = await api.complaints.getById(complaintId);
      setComplaint(data);
      if (data.feedback) {
        setFeedbackSubmitted(true);
        setRating(data.feedback.rating);
        setFeedbackComment(data.feedback.comment || "");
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

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    try {
      await api.complaints.addComment(complaintId, { message: newComment });
      setNewComment("");
      fetchComplaint();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // P5: Citizen confirms resolution and closes grievance
  const handleConfirmClose = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: "CLOSED",
        remarks: `Citizen verified and closed. Rating: ${rating}/5 Stars. Note: ${feedbackComment || "Resolution confirmed."}`
      });
      await api.complaints.addFeedback(complaintId, {
        rating,
        comment: feedbackComment || "Issue resolved satisfactorily.",
        is_satisfied: rating >= 3
      });
      setShowCloseModal(false);
      setFeedbackSubmitted(true);
      fetchComplaint();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // P5: Citizen rejects resolution and reopens grievance with explanation
  const handleConfirmReopen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;
    setActionLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: "REOPENED",
        remarks: `Grievance reopened by citizen. Reason: ${reopenReason}`
      });
      setShowReopenModal(false);
      setReopenReason("");
      fetchComplaint();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl space-y-6">
        <Link
          href="/complaints"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-[#003366] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Grievances Console</span>
        </Link>

        {loading ? (
          <LoadingSkeleton />
        ) : complaint ? (
          <div className="space-y-6">
            {/* Header Card */}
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

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-600 mt-2">
                <span className="flex items-center space-x-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{complaint.assigned_department_name || complaint.department?.name || "Nodal Department"}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{complaint.location_address || `${complaint.district}, ${complaint.state}`}</span>
                </span>
                <span className="flex items-center space-x-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reported: {formatDate(complaint.created_at)}</span>
                </span>
              </div>

              {/* Description */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Citizen Grievance Description
                </p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>

              {/* Priority Engine Breakdown */}
              <div className="mt-5 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800 flex items-center space-x-1.5">
                    <Shield className="w-4 h-4 text-[#003366]" />
                    <span>Explainable 4-Factor Priority Engine</span>
                  </p>
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    Score: {complaint.priority_score || 50}/100 • SLA: {complaint.sla_hours} Hours
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  {complaint.priority_reason || "Evaluated based on public safety hazards, vulnerable vicinity, recurrence probability, and public health impact."}
                </p>
              </div>

              {/* REOPENED NOTICE */}
              {complaint.status === "REOPENED" && (
                <div className="mt-5 p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-950 text-sm">
                      Grievance Reopened by Citizen
                    </p>
                    <p className="text-xs text-rose-800 mt-0.5">
                      This ticket has been re-routed back to the Nodal Officer queue with high priority triage.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* P5: CITIZEN RESOLUTION VERIFICATION CARD (When RESOLVED) */}
            {complaint.status === "RESOLVED" && (
              <div className="bg-white rounded-3xl border-2 border-emerald-300 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      P5 Citizen Verification Required
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                      Department Marked Issue as Resolved
                    </h2>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                </div>

                {/* Resolution Proof & Officer Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Proof visual */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-emerald-600" />
                      Resolution Proof Photo
                    </p>
                    <div className="aspect-video w-full rounded-xl bg-slate-200 flex flex-col items-center justify-center overflow-hidden border border-slate-300 relative">
                      {complaint.resolution_proof_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={complaint.resolution_proof_url}
                          alt="Resolution Proof"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="p-4 text-center space-y-1">
                          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                          <p className="text-xs font-bold text-slate-700">Official Work Completion Photo</p>
                          <p className="text-[10px] text-slate-500">Verified by Municipal Engineer at Site</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Officer Signoff Notes */}
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-emerald-700" />
                        Official Department Sign-off
                      </p>
                      <p className="text-xs text-emerald-900 mt-2 leading-relaxed">
                        {complaint.resolution_notes || "Field maintenance crew has executed corrective repairs according to municipal quality codes."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-emerald-200/60 text-xs text-emerald-800 space-y-1">
                      <p>Officer: <strong>{complaint.assigned_officer_name || "Nodal Engineer"}</strong></p>
                      <p>SLA Performance: <strong className="text-emerald-700">Within Target Timeframe (Compliant)</strong></p>
                    </div>
                  </div>
                </div>

                {/* Verification Decision Callout */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">
                      Was the issue actually resolved to your satisfaction?
                    </h3>
                    <p className="text-xs text-slate-500">
                      Your direct feedback verifies municipal accountability. If the repair is incomplete, you can immediately reopen the ticket.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => setShowCloseModal(true)}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Yes, Close Grievance</span>
                    </button>

                    <button
                      onClick={() => setShowReopenModal(true)}
                      className="px-4 py-2.5 bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>No, Issue Not Resolved</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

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

            {/* Feedback Summary (if Closed) */}
            {complaint.status === "CLOSED" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-2">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <h4>Citizen Verification Record</h4>
                </div>
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-800">
                  <div className="flex items-center space-x-1 mb-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < rating ? "fill-amber-500 text-amber-500" : "text-slate-300"}`}
                      />
                    ))}
                    <span className="font-bold ml-2">{rating}/5 Rating</span>
                  </div>
                  <p className="text-slate-700 mt-1">&ldquo;{feedbackComment || "Grievance confirmed resolved and closed by citizen."}&rdquo;</p>
                </div>
              </div>
            )}

            {/* Comments & Communication Thread */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-4">
                <MessageSquare className="w-4 h-4 text-[#003366]" />
                <h4>Official Inquiries & Citizen Remarks</h4>
              </div>

              <div className="space-y-3 mb-4">
                {complaint.comments && complaint.comments.length > 0 ? (
                  complaint.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${
                        comment.author?.role === "OFFICER" || comment.author?.role === "ADMIN"
                          ? "bg-amber-50/50 border-amber-200/70"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 text-[11px] text-slate-500">
                        <span className="font-bold text-slate-800">
                          {comment.author?.full_name || "User"} ({comment.author?.role || "Citizen"})
                        </span>
                        <span>{formatDate(comment.created_at)}</span>
                      </div>
                      <p className="text-slate-700 whitespace-pre-line">{comment.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-3 text-center">
                    No communication remarks posted yet.
                  </p>
                )}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handlePostComment} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Type an inquiry or additional location note..."
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#003366]"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="px-4 py-2.5 bg-[#003366] hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl">
            <p className="text-sm text-slate-500">Grievance not found or access restricted.</p>
          </div>
        )}

        {/* MODAL: CONFIRM & CLOSE GRIEVANCE (P5) */}
        {showCloseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div 
              className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Confirm Satisfactory Resolution
                </h3>
                <button
                  onClick={() => setShowCloseModal(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleConfirmClose} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Rate Departmental Service:
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-slate-800">{rating} of 5 Stars</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Citizen Verification Feedback (Optional):
                  </label>
                  <textarea
                    rows={3}
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Provide comments on the quality of work done by the municipal crew..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCloseModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {actionLoading ? "Closing Ticket..." : "Confirm & Archive Ticket"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: REOPEN GRIEVANCE (P5 - In-UI instead of prompt) */}
        {showReopenModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div 
              className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-rose-600" />
                  Reopen Unresolved Grievance
                </h3>
                <button
                  onClick={() => setShowReopenModal(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleConfirmReopen} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Please tell us why the issue is not resolved. This grievance will immediately re-enter the Officer Queue under escalated priority.
                </p>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Detailed Reason for Reopening: <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder="e.g. Manhole cover was replaced but still loose and rattles; debris has not been cleared from the sidewalk..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReopenModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading || !reopenReason.trim()}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {actionLoading ? "Reopening..." : "Reopen Grievance"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
