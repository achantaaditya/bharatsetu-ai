"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  FileText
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
  const complaintId = params?.id as string;
  const { user } = useAuth();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);

  // Feedback form
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Status transition state
  const [actionLoading, setActionLoading] = useState(false);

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

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await api.complaints.addFeedback(complaintId, {
        rating,
        comment: feedbackComment,
        is_satisfied: rating >= 3
      });
      setFeedbackSubmitted(true);
      fetchComplaint();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleConfirmClose = async () => {
    setActionLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: "CLOSED",
        remarks: "Citizen confirmed satisfactory completion of grievance."
      });
      fetchComplaint();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopen = async () => {
    const reason = prompt("Please provide reason for reopening this grievance:");
    if (!reason) return;
    setActionLoading(true);
    try {
      await api.complaints.updateStatus(complaintId, {
        status: "REOPENED",
        remarks: `Citizen reopened grievance: ${reason}`
      });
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

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl">
        <Link
          href="/complaints"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-bharat-blue mb-6 transition-colors"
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
                <span className="font-mono text-xs font-bold text-bharat-navy bg-slate-100 px-3 py-1 rounded-md border border-slate-200">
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
                  <span className="font-semibold">{complaint.department?.name || "Nodal Department"}</span>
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

              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Citizen Grievance Description
                </p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </p>
              </div>

              {/* Priority Justification Box */}
              {complaint.priority_reason && (
                <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                  <p className="font-bold text-slate-700 mb-1 flex items-center space-x-1">
                    <Shield className="w-3.5 h-3.5 text-bharat-royal" />
                    <span>Transparent Priority Rationale & SLA Standard</span>
                  </p>
                  <p className="text-slate-600 whitespace-pre-line leading-relaxed text-[11px]">
                    {complaint.priority_reason}
                  </p>
                </div>
              )}

              {/* Citizen Actions: Close or Reopen if Resolved */}
              {complaint.status === "RESOLVED" && user?.role === "CITIZEN" && (
                <div className="mt-6 p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-emerald-900 text-xs sm:text-sm">
                      Officer reported resolution. Please verify satisfactory redressal:
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Confirming will close this ticket and archive the audit trail.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleConfirmClose}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm & Close</span>
                    </button>
                    <button
                      onClick={handleReopen}
                      disabled={actionLoading}
                      className="px-3 py-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl transition-all flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen</span>
                    </button>
                  </div>
                </div>
              )}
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

            {/* Feedback Section (if Resolved or Closed) */}
            {(complaint.status === "RESOLVED" || complaint.status === "CLOSED") && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <h4>Citizen Satisfaction Feedback</h4>
                </div>

                {feedbackSubmitted ? (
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
                    <p className="text-slate-700 mt-1">&ldquo;{feedbackComment || "Satisfaction verified."}&rdquo;</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitFeedback} className="space-y-3">
                    <p className="text-xs text-slate-500">
                      Rate your experience with the departmental redressal speed and quality:
                    </p>
                    <div className="flex items-center space-x-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-6 h-6 ${s <= rating ? "fill-amber-500 text-amber-500" : "text-slate-300"}`}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="Add an optional comment for the nodal team..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-bharat-blue"
                    />

                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="px-4 py-2 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                    >
                      {submittingFeedback ? "Submitting..." : "Submit Feedback"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Comments & Communication Thread */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm mb-4">
                <MessageSquare className="w-4 h-4 text-bharat-royal" />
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
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-bharat-blue"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="px-4 py-2.5 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1 disabled:opacity-50"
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
      </main>
    </div>
  );
}
