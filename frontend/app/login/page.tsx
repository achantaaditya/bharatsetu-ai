"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogIn,
  Sparkles,
  User,
  Shield,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Zap,
  CheckCircle2,
  Users
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";

export default function LoginPage() {
  const router = useRouter();
  const { login, switchDemoUser, loginAsGuestCitizen, user } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleInstantCitizenAccess = async () => {
    setError(null);
    setGuestLoading(true);
    try {
      await loginAsGuestCitizen("Citizen of India", "citizen@bharatsetu.in");
      router.push("/dashboard");
    } catch (err: any) {
      setError("Unable to initiate instant session. Please try regular login.");
    } finally {
      setGuestLoading(false);
    }
  };

  const handleQuickDemo = async (role: "CITIZEN" | "OFFICER" | "ADMIN") => {
    setError(null);
    setLoading(true);
    try {
      await switchDemoUser(role);
      if (role === "OFFICER") router.push("/officer/dashboard");
      else if (role === "ADMIN") router.push("/admin/dashboard");
      else router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in as demo persona.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-bharat-blue text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-900/20">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Sign In to BharatSetu AI</h2>
          <p className="text-xs text-slate-500 mt-1">
            Access citizen services, schemes, scholarships, or report civic issues
          </p>
        </div>

        {/* 1-Click Instant Citizen Entry Card */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl text-white shadow-md shadow-blue-900/15">
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="p-1 bg-white/20 rounded-lg">
              <Zap className="w-4 h-4 text-amber-300" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-100">
              Instant Access for Everyone
            </span>
          </div>
          <p className="text-xs text-blue-100 mb-3 leading-relaxed">
            No password required. Explore the complete citizen platform in 1 click.
          </p>
          <button
            type="button"
            onClick={handleInstantCitizenAccess}
            disabled={guestLoading}
            className="w-full py-2.5 px-4 bg-white hover:bg-blue-50 text-bharat-blue text-xs font-black rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2"
          >
            <span>{guestLoading ? "Opening Citizen Gateway..." : "Continue as Citizen (1-Click Instant Access)"}</span>
            <ArrowRight className="w-4 h-4 text-bharat-saffron" />
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-slate-400 font-semibold tracking-wider text-[10px]">
              Or Sign In With Account
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. citizen@demo.local"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-blue focus:bg-white transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <span className="text-[10px] text-slate-400">Demo password: Demo@1234</span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-blue focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-bharat-blue hover:bg-bharat-navy text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/20 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{loading ? "Authenticating..." : "Sign In with Credentials"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 1-Click Demo Evaluation Personas */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center space-x-1.5 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Hackathon Evaluation Personas
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("CITIZEN")}
              className="text-left px-3 py-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Citizen: <strong>Aditya Rao</strong></span>
              </div>
              <span className="text-[10px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">citizen@demo.local</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo("OFFICER")}
              className="text-left px-3 py-2 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Nodal Officer: <strong>Rajesh Kumar</strong></span>
              </div>
              <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">officer@demo.local</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo("ADMIN")}
              className="text-left px-3 py-2 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Administrator: <strong>Vikram Sethi</strong></span>
              </div>
              <span className="text-[10px] text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded">admin@demo.local</span>
            </button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Don&apos;t have an account yet?{" "}
            <Link href="/register" className="font-extrabold text-bharat-blue hover:underline">
              Create Citizen Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
