"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Sparkles, User, Shield, AlertCircle, ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";

export default function LoginPage() {
  const router = useRouter();
  const { login, switchDemoUser, user } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center p-4 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-bharat-blue text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-900/20">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Sign In to BharatSetu AI</h2>
          <p className="text-xs text-slate-500 mt-1">
            Access citizen services, track grievances, or enter administration consoles
          </p>
        </div>

        {/* 1-Click Demo Evaluation Pills */}
        <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100 rounded-2xl">
          <div className="flex items-center space-x-1.5 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <p className="text-[11px] font-bold text-bharat-navy uppercase tracking-wider">
              Hackathon Quick Demo Logins
            </p>
          </div>
          <p className="text-[11px] text-slate-600 mb-3">
            Click any persona below for instant 1-click evaluation:
          </p>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("CITIZEN")}
              className="text-left px-3 py-2 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Citizen: <strong>Aditya Rao</strong></span>
              </div>
              <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">citizen@demo.local</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo("OFFICER")}
              className="text-left px-3 py-2 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Nodal Officer: <strong>Rajesh Kumar</strong></span>
              </div>
              <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">officer@demo.local</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemo("ADMIN")}
              className="text-left px-3 py-2 bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between transition-colors shadow-2xs"
            >
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Administrator: <strong>Vikram Sethi</strong></span>
              </div>
              <span className="text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">admin@demo.local</span>
            </button>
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
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. citizen@demo.local"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-bharat-blue"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <span className="text-[10px] text-slate-400">Default demo: Demo@1234</span>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-bharat-blue"
            />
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

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Don&apos;t have an account yet?{" "}
            <Link href="/register" className="font-bold text-bharat-blue hover:underline">
              Register as Citizen
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
