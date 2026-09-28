"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe,
  Bell,
  User as UserIcon,
  ShieldAlert,
  Menu,
  X,
  Compass,
  FileText,
  Sparkles,
  Award,
  ChevronDown,
  LogOut
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage, SupportedLanguage } from "@/lib/language-context";
import { UserRole } from "@/types";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, switchDemoUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const handleRoleSwitch = async (role: UserRole) => {
    setRoleDropdownOpen(false);
    await switchDemoUser(role);
    if (role === "OFFICER") {
      router.push("/officer/dashboard");
    } else if (role === "ADMIN" || role === "SUPER_ADMIN") {
      router.push("/admin/dashboard");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Civic Banner */}
      <div className="bg-bharat-navy text-white text-[11px] py-1 px-4 text-center font-medium tracking-wide flex items-center justify-center space-x-2">
        <span className="bg-bharat-saffron text-white text-[9px] uppercase px-1.5 py-0.5 rounded-sm font-bold tracking-wider">
          Viksit Bharat 2047
        </span>
        <span className="hidden sm:inline">
          {t("disclaimer_banner")}
        </span>
        <span className="sm:hidden">
          Viksit Bharat 2047 Open Innovation Prototype
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Emblem */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-bharat-blue to-bharat-royal flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform">
                {/* Ashoka Wheel SVG icon */}
                <svg className="w-6 h-6 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M5.6 18.4l4.2-4.2M14.2 9.8l4.2-4.2" />
                </svg>
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-bharat-navy font-sans">
                    BharatSetu
                  </span>
                  <span className="bg-bharat-saffron text-white text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                    AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                  Viksit Bharat 2047 Civic Engine
                </p>
              </div>
            </Link>
          </div>

          {/* Center Navigation Links for Quick Access */}
          <nav className="hidden lg:flex items-center space-x-1">
            <Link
              href="/dashboard"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                pathname === "/dashboard" ? "bg-slate-100 text-bharat-blue" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t("nav_dashboard")}
            </Link>
            <Link
              href="/assistant"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg flex items-center space-x-1 transition-colors ${
                pathname === "/assistant" ? "bg-blue-50 text-bharat-royal" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{t("nav_assistant")}</span>
            </Link>
            <Link
              href="/services"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                pathname.startsWith("/services") ? "bg-slate-100 text-bharat-blue" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t("nav_services")}
            </Link>
            <Link
              href="/complaints"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                pathname.startsWith("/complaints") ? "bg-slate-100 text-bharat-blue" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t("nav_complaints")}
            </Link>
            <Link
              href="/impact"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                pathname === "/impact" ? "bg-slate-100 text-bharat-blue" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t("nav_impact")}
            </Link>
            <Link
              href="/innovation"
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                pathname === "/innovation" ? "bg-slate-100 text-bharat-blue" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t("nav_innovation")}
            </Link>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center space-x-2">
            {/* Language Selector */}
            <div className="relative flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-1" />
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === "en" ? "bg-white text-bharat-blue shadow-xs font-semibold" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === "hi" ? "bg-white text-bharat-blue shadow-xs font-semibold" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage("te")}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === "te" ? "bg-white text-bharat-blue shadow-xs font-semibold" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                తెలుగు
              </button>
            </div>

            {/* Hackathon Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="hidden md:flex items-center space-x-1.5 bg-gradient-to-r from-slate-100 to-slate-200 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 shadow-xs"
                title="1-Click Role Switcher for Hackathon Evaluation"
              >
                <Award className="w-3.5 h-3.5 text-bharat-saffron" />
                <span>Role: {user?.role || "CITIZEN"}</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Quick Role Switcher
                  </div>
                  <button
                    onClick={() => handleRoleSwitch("CITIZEN")}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 flex items-center justify-between ${
                      user?.role === "CITIZEN" ? "font-bold text-bharat-royal bg-blue-50/50" : "text-slate-700"
                    }`}
                  >
                    <span>Citizen Dashboard</span>
                    <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">Public</span>
                  </button>
                  <button
                    onClick={() => handleRoleSwitch("OFFICER")}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 flex items-center justify-between ${
                      user?.role === "OFFICER" ? "font-bold text-amber-700 bg-amber-50/50" : "text-slate-700"
                    }`}
                  >
                    <span>Officer Console</span>
                    <span className="text-[10px] bg-amber-100 px-1.5 py-0.5 rounded text-amber-700">SLA/Action</span>
                  </button>
                  <button
                    onClick={() => handleRoleSwitch("ADMIN")}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-50 flex items-center justify-between ${
                      user?.role === "ADMIN" ? "font-bold text-purple-700 bg-purple-50/50" : "text-slate-700"
                    }`}
                  >
                    <span>Admin Console</span>
                    <span className="text-[10px] bg-purple-100 px-1.5 py-0.5 rounded text-purple-700">Analytics</span>
                  </button>
                </div>
              )}
            </div>

            {/* Notifications Link */}
            <Link
              href="/notifications"
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-bharat-saffron rounded-full ring-2 ring-white" />
            </Link>

            {/* User Profile / Auth */}
            {user ? (
              <div className="flex items-center space-x-2 pl-1 border-l border-slate-200">
                <Link
                  href="/profile"
                  className="flex items-center space-x-2 text-xs font-medium text-slate-700 hover:text-slate-900"
                >
                  <div className="w-8 h-8 rounded-full bg-bharat-blue text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.full_name ? user.full_name[0].toUpperCase() : "U"}
                  </div>
                  <div className="hidden xl:block text-left">
                    <p className="font-semibold text-slate-900 leading-tight">{user.full_name}</p>
                    <p className="text-[10px] text-slate-500">{user.role}</p>
                  </div>
                </Link>
                <button
                  onClick={async () => {
                    await logout();
                    router.push("/login");
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1"
                  title="Sign Out of Citizen Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5">
                <Link
                  href="/login"
                  className="text-xs font-semibold px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  {t("nav_login")}
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-semibold px-3 py-1.5 bg-bharat-blue hover:bg-bharat-navy text-white rounded-lg transition-colors shadow-xs"
                >
                  {t("nav_register")}
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_dashboard")}
          </Link>
          <Link
            href="/assistant"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-bharat-royal bg-blue-50/50"
          >
            {t("nav_assistant")}
          </Link>
          <Link
            href="/services"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_services")}
          </Link>
          <Link
            href="/complaints"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_complaints")}
          </Link>
          <Link
            href="/education"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_education")}
          </Link>
          <Link
            href="/agriculture"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_agriculture")}
          </Link>
          <Link
            href="/healthcare"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_healthcare")}
          </Link>
          <Link
            href="/financial-inclusion"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_finance")}
          </Link>
          <Link
            href="/sustainability"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_sustainability")}
          </Link>
          <Link
            href="/impact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_impact")}
          </Link>
          <Link
            href="/innovation"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            {t("nav_innovation")}
          </Link>

          {/* Mobile Role Switcher */}
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Switch Demo Persona</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { handleRoleSwitch("CITIZEN"); setMobileMenuOpen(false); }}
                className="py-1.5 text-xs font-semibold rounded bg-blue-50 text-bharat-royal border border-blue-200"
              >
                Citizen
              </button>
              <button
                onClick={() => { handleRoleSwitch("OFFICER"); setMobileMenuOpen(false); }}
                className="py-1.5 text-xs font-semibold rounded bg-amber-50 text-amber-700 border border-amber-200"
              >
                Officer
              </button>
              <button
                onClick={() => { handleRoleSwitch("ADMIN"); setMobileMenuOpen(false); }}
                className="py-1.5 text-xs font-semibold rounded bg-purple-50 text-purple-700 border border-purple-200"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
