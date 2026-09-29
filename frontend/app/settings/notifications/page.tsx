"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { getFCMToken } from "@/lib/firebase/client";
import { Save, Bell, Shield, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotificationSettingsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [prefs, setPrefs] = useState({
    push_enabled: false,
    email_enabled: true,
    sms_enabled: true,
    complaint_updates: true,
    application_updates: true,
    health_updates: true,
    service_alerts: true
  });

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    const loadPrefs = async () => {
      try {
        const data = await api.notifications.getPreferences();
        if (data && data.preferences) {
          setPrefs({
            ...prefs,
            ...data.preferences
          });
        }
      } catch (error) {
        console.error("Failed to load preferences:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPrefs();
  }, [user, router]);

  const handleToggle = (key: keyof typeof prefs) => {
    setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePushToggle = async () => {
    if (!prefs.push_enabled) {
      // Trying to enable
      try {
        const token = await getFCMToken();
        if (token) {
          await api.notifications.registerDevice(token, {
            deviceName: navigator.userAgent,
            platform: navigator.platform,
            browser: "web"
          });
          setPrefs(prev => ({ ...prev, push_enabled: true }));
        } else {
          alert(t("notification_unavailable"));
        }
      } catch (error) {
        console.error("Failed to enable push:", error);
        alert(t("notification_unavailable"));
      }
    } else {
      // Disabling
      setPrefs(prev => ({ ...prev, push_enabled: false }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.notifications.savePreferences(prefs);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save preferences:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bharat-navy"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/profile" className="p-2 text-slate-500 hover:text-bharat-navy bg-white rounded-full shadow-sm hover:shadow-md transition-all">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{t("notification_settings")}</h1>
              <p className="text-sm text-slate-500">Manage how you receive updates and alerts</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-bharat-navy text-white px-5 py-2.5 rounded-lg font-medium shadow-md hover:bg-bharat-navy/90 hover:shadow-lg transition-all disabled:opacity-70"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : t("btn_save")}
          </button>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-fade-in">
            <Shield className="w-5 h-5 text-green-500" />
            <p className="font-medium">{t("notification_saved")}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-bharat-blue" />
              Delivery Methods
            </h2>
            <p className="text-sm text-slate-500 mt-1">Choose how you want to be notified.</p>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Push Notifications */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{t("notification_push")}</h3>
                <p className="text-sm text-slate-500 mt-0.5">Receive real-time alerts on this device via browser notifications.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.push_enabled}
                  onChange={handlePushToggle}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-bharat-blue"></div>
              </label>
            </div>

            <hr className="border-slate-100" />

            {/* Email Notifications */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{t("notification_email")}</h3>
                <p className="text-sm text-slate-500 mt-0.5">Receive detailed updates and reports to your registered email.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.email_enabled}
                  onChange={() => handleToggle('email_enabled')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-bharat-blue"></div>
              </label>
            </div>

            <hr className="border-slate-100" />

            {/* SMS Notifications */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{t("notification_sms")}</h3>
                <p className="text-sm text-slate-500 mt-0.5">Receive critical short alerts to your registered mobile number.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.sms_enabled}
                  onChange={() => handleToggle('sms_enabled')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-bharat-blue"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-bharat-saffron" />
              Notification Categories
            </h2>
            <p className="text-sm text-slate-500 mt-1">Select which types of updates you want to receive.</p>
          </div>
          
          <div className="p-6 space-y-6">
            
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-800">{t("notification_complaint_updates")}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.complaint_updates}
                  onChange={() => handleToggle('complaint_updates')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-800">{t("notification_app_updates")}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.application_updates}
                  onChange={() => handleToggle('application_updates')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-800">{t("notification_health_updates")}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.health_updates}
                  onChange={() => handleToggle('health_updates')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-800">{t("notification_service_alerts")}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={prefs.service_alerts}
                  onChange={() => handleToggle('service_alerts')}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
