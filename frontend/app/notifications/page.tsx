"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  FileText, 
  ExternalLink,
  CheckCheck,
  Filter
} from "lucide-react";
import { api } from "@/lib/api";
import { Notification } from "@/types";
import { formatDate } from "@/lib/utils";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { useLanguage } from "@/lib/language-context";

export default function NotificationsPage() {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, [unreadOnly]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.notifications.list(unreadOnly);
      setNotifications(data || []);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.notifications.markRead(id);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark notification read", err);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.notifications.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filterType === "ALL") return true;
    return n.notification_type === filterType;
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "RESOLUTION":
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case "ASSIGNMENT":
        return <Clock className="w-5 h-5 text-blue-600" />;
      case "RECOMMENDATION":
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case "COMPLAINT_UPDATE":
        return <FileText className="w-5 h-5 text-bharat-navy" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{t("notifications")}</h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-bharat-saffron/10 text-bharat-saffron border border-bharat-saffron/20">
                {unreadCount} new
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time status updates on your lodged grievances, scheme eligibility notices, and official announcements.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={markingAll}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-bharat-navy bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4" />
            {markingAll ? "Marking..." : "Mark all as read"}
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 my-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setUnreadOnly(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              !unreadOnly ? "bg-bharat-navy text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Updates
          </button>
          <button
            onClick={() => setUnreadOnly(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              unreadOnly ? "bg-bharat-navy text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Unread Only ({unreadCount})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs font-medium border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-bharat-navy"
          >
            <option value="ALL">All Categories</option>
            <option value="COMPLAINT_UPDATE">Grievance Updates</option>
            <option value="ASSIGNMENT">Officer Assignments</option>
            <option value="RESOLUTION">Resolutions</option>
            <option value="RECOMMENDATION">AI Recommendations</option>
            <option value="SYSTEM">System Notices</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton count={5} />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          title="No notifications to display"
          description={
            unreadOnly
              ? "You have caught up with all updates! Switch to 'All Updates' to view past history."
              : "Updates regarding your grievances, service applications, and reminders will appear here."
          }
          icon="bell"
          actionLabel="Go to Dashboard"
          actionHref="/dashboard"
        />
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border transition-all duration-150 flex items-start justify-between gap-4 ${
                !n.is_read
                  ? "bg-amber-50/40 border-amber-200/80 shadow-xs"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 p-2 rounded-lg bg-slate-100">
                  {getNotificationIcon(n.notification_type || n.type || "SYSTEM")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-semibold ${!n.is_read ? "text-slate-900" : "text-slate-700"}`}>
                      {n.title}
                    </h3>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-bharat-saffron" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span>{formatDate(n.created_at)}</span>
                    <span>•</span>
                    <span className="uppercase tracking-wider font-semibold text-[10px] text-slate-500">
                      {(n.notification_type || n.type || "SYSTEM").replace("_", " ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 flex-shrink-0">
                {n.link_url && (
                  <Link
                    href={n.link_url}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-bharat-navy bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    className="text-xs text-slate-500 hover:text-bharat-navy font-medium px-2 py-1 transition-colors"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
