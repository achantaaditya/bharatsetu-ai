"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Lock, FileCheck, CheckCircle2 } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        <Link
          href="/login"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-bharat-blue hover:underline mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </Link>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <Lock className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
            <p className="text-xs text-slate-500">DPDP Act 2023 Compliant • Citizen Data Protection</p>
          </div>
        </div>

        <div className="prose prose-slate prose-sm max-w-none space-y-6 text-slate-600 text-xs sm:text-sm leading-relaxed">
          <section className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
            <h2 className="text-sm font-bold text-emerald-900 mb-1 flex items-center space-x-2">
              <Shield className="w-4 h-4 text-emerald-700" />
              <span>Digital Personal Data Protection (DPDP) Act Compliance</span>
            </h2>
            <p className="text-xs text-emerald-800">
              BharatSetu AI adheres strictly to the principles of purpose limitation, data minimization,
              and storage limitation specified under India&apos;s Digital Personal Data Protection Act 2023.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">1. Data Collected & Purpose</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>Mobile Number:</strong> Collected solely for two-factor authentication via WhatsApp OTP and for receiving real-time grievance status updates.
              </li>
              <li>
                <strong>Name & Location (State/District):</strong> Used to determine municipal jurisdiction and recommend state-specific welfare benefits.
              </li>
              <li>
                <strong>Grievance Details & Geotag:</strong> Used exclusively to route infrastructure and service issues to assigned nodal officers.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">2. WhatsApp OTP Delivery (Wakit API)</h3>
            <p>
              To protect citizens from SMS spam and ensure secure authentication, One-Time Passcodes are transmitted
              through verified WhatsApp Business API via our gateway partner (Wakit). No plaintext passcodes are stored
              in databases. Wakit securely processes verification codes with cryptographic hashing.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">3. Zero Third-Party Advertising</h3>
            <p>
              BharatSetu AI is non-commercial digital public infrastructure. We never sell, monetize, or transfer
              citizen information to marketing aggregators, data brokers, or advertisers.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">4. Your Rights</h3>
            <p>
              Citizens have the right to inspect their recorded profile, correct demographic preferences,
              or request account deletion at any time via the Profile settings.
            </p>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Last updated: September 2026</span>
          <Link href="/terms" className="text-bharat-blue font-bold hover:underline">
            View Terms of Service
          </Link>
        </div>
      </div>
    </div>
  );
}
