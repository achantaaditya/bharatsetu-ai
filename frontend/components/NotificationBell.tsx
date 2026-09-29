"use client";

import React, { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";

export function NotificationBell() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const fetchCount = async () => {
      try {
        const count = await api.notifications.getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        console.error("Failed to fetch unread notifications count:", error);
      }
    };

    fetchCount();

    // Poll every 60 seconds
    const intervalId = setInterval(fetchCount, 60000);

    return () => clearInterval(intervalId);
  }, [user]);

  const displayCount = unreadCount > 99 ? "99+" : unreadCount;

  return (
    <Link
      href="/notifications"
      className="relative p-2 text-gray-600 hover:text-bharat-navy hover:bg-gray-100 rounded-full transition-colors"
      aria-label="Notifications"
    >
      <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white shadow-sm">
          {displayCount}
        </span>
      )}
    </Link>
  );
}
