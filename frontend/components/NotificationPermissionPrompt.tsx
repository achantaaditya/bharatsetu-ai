"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { getFCMToken } from "@/lib/firebase/client";
import { api } from "@/lib/api";
import { BellRing, X } from "lucide-react";

export function NotificationPermissionPrompt() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Only show if user is authenticated
    if (!user) {
      setIsVisible(false);
      return;
    }

    const checkPermission = async () => {
      // Check if dismissed before
      const dismissed = localStorage.getItem("notification_prompt_dismissed");
      if (dismissed === "true") {
        return;
      }

      // Check if permission is already granted or denied
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "default") {
          setIsVisible(true);
        }
      }
    };

    // Small delay so it doesn't show immediately on login
    const timer = setTimeout(() => {
      checkPermission();
    }, 3000);

    return () => clearTimeout(timer);
  }, [user]);

  const handleEnable = async () => {
    setIsProcessing(true);
    try {
      const token = await getFCMToken();
      if (token) {
        await api.notifications.registerDevice(token, {
          deviceName: navigator.userAgent,
          platform: navigator.platform,
          browser: "web"
        });
        setIsVisible(false);
      } else {
        // Permission might have been denied during the prompt
        if (Notification.permission === "denied") {
          setIsVisible(false);
        }
      }
    } catch (error) {
      console.error("Failed to enable notifications:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem("notification_prompt_dismissed", "true");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 max-w-sm w-full bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-bharat-navy/10 p-2 rounded-full">
              <BellRing className="w-6 h-6 text-bharat-navy" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{t("notification_enable_title")}</h3>
            </div>
          </div>
          <button 
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-3 text-sm text-gray-600 leading-relaxed">
          {t("notification_enable_desc")}
        </p>
        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={handleEnable}
            disabled={isProcessing}
            className="flex-1 bg-bharat-navy text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-bharat-navy/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessing ? "..." : t("notification_enable_btn")}
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 bg-gray-50 text-gray-700 border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            {t("notification_not_now")}
          </button>
        </div>
      </div>
    </div>
  );
}
