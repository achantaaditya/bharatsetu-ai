"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe,
  Bell,
  User as UserIcon,
  Menu,
  X,
  Sparkles,
  LogOut,
  ShieldCheck
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { MagneticButton } from "@/components/MagneticButton";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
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
          Viksit Bharat 2047 Civic Engine
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Emblem */}
          <div className="flex items-center space-x-3">
            <Link href={user ? "/home" : "/login"} className="flex items-center space-x-2.5 group">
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

          {/* Center Navigation Links (Visible when citizen is authenticated) */}
          {user && (
            <nav className="hidden lg:flex items-center space-x-1">
              <Link
                href="/home"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname === "/home" ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                Home
                {pathname === "/home" && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/dashboard"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname === "/dashboard" ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_dashboard")}
                {pathname === "/dashboard" && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/assistant"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg flex items-center space-x-1 transition-all duration-200 ${
                  pathname === "/assistant" ? "bg-blue-50 text-bharat-royal font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{t("nav_assistant")}</span>
                {pathname === "/assistant" && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-royal rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/services"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname.startsWith("/services") ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_services")}
                {pathname.startsWith("/services") && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/complaints"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname.startsWith("/complaints") ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_complaints")}
                {pathname.startsWith("/complaints") && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/healthcare"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname.startsWith("/healthcare") ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_healthcare")}
                {pathname.startsWith("/healthcare") && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/impact"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname === "/impact" ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_impact")}
                {pathname === "/impact" && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
              <Link
                href="/innovation"
                className={`relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname === "/innovation" ? "bg-slate-100 text-bharat-blue font-bold shadow-2xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {t("nav_innovation")}
                {pathname === "/innovation" && (
                  <span className="absolute bottom-0.5 left-3 right-3 h-0.5 bg-bharat-blue rounded-full transition-all duration-300" />
                )}
              </Link>
            </nav>
          )}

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

            {/* Notifications Link (Authenticated only) */}
            {user && (
              <Link
                href="/notifications"
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-bharat-saffron rounded-full ring-2 ring-white" />
              </Link>
            )}

            {/* User Profile / Auth Actions */}
            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                <Link
                  href="/profile"
                  className="flex items-center space-x-2 text-xs font-medium text-slate-700 hover:text-slate-900"
                >
                  <div className="w-8 h-8 rounded-full bg-bharat-blue text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.full_name ? user.full_name[0].toUpperCase() : "U"}
                  </div>
                  <div className="hidden xl:block text-left">
                    <p className="font-semibold text-slate-900 leading-tight">{user.full_name}</p>
                    <p className="text-[10px] text-emerald-600 font-semibold">{user.role}</p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1"
                  title="Sign Out of Citizen Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <MagneticButton strength={0.18}>
                  <Link
                    href="/login"
                    className="text-xs font-semibold px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors inline-block"
                  >
                    {t("nav_login")}
                  </Link>
                </MagneticButton>
                <MagneticButton strength={0.22}>
                  <Link
                    href="/register"
                    className="btn-premium text-xs font-semibold px-3.5 py-1.5 bg-bharat-blue hover:bg-bharat-navy text-white rounded-lg transition-colors shadow-xs inline-block"
                  >
                    {t("nav_register")}
                  </Link>
                </MagneticButton>
              </div>
            )}

            {/* Mobile menu toggle (Only shown when user is logged in or for mobile drawer) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-dropdown-enter">
          {user ? (
            <>
              <Link
                href="/home"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Home
              </Link>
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

              <div className="pt-3 border-t border-slate-200">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2 text-center text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Citizen Session</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3 py-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 text-center text-sm font-bold text-bharat-navy bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Login with WhatsApp OTP
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 text-center text-sm font-bold text-white bg-bharat-blue hover:bg-bharat-navy rounded-xl shadow-xs"
              >
                Register as Citizen
              </Link>
              <div className="pt-2 flex items-center justify-center space-x-4 text-xs text-slate-500">
                <Link href="/terms" onClick={() => setMobileMenuOpen(false)}>Terms of Service</Link>
                <span>•</span>
                <Link href="/privacy" onClick={() => setMobileMenuOpen(false)}>Privacy Policy</Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
