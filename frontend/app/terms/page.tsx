"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Scale, FileText, CheckCircle2 } from "lucide-react";

export default function TermsPage() {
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
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-bharat-blue flex items-center justify-center font-bold">
            <Scale className="w-5 h-5 text-bharat-royal" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
            <p className="text-xs text-slate-500">BharatSetu AI • Public Civic Digital Infrastructure</p>
          </div>
        </div>

        <div className="prose prose-slate prose-sm max-w-none space-y-6 text-slate-600 text-xs sm:text-sm leading-relaxed">
          <section className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <h2 className="text-sm font-bold text-slate-900 mb-1 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Viksit Bharat 2047 Innovation Platform (PS-15)</span>
            </h2>
            <p className="text-xs text-slate-600">
              BharatSetu AI is an open innovation digital civic platform developed under Problem Statement PS-15
              for the Viksit Bharat 2047 Challenge. By accessing this platform, you agree to these terms.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">1. Identity Verification via WhatsApp OTP</h3>
            <p>
              To maintain transparency, eliminate duplicate grievance submissions, and ensure accountable public communication,
              BharatSetu AI requires phone number authentication via Wakit WhatsApp Business OTP. A valid Indian mobile number
              is mandatory to access civic services.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">2. Truthful Grievance Reporting</h3>
            <p>
              Citizens filing grievances regarding roads, water supply, power, education, or healthcare agree to provide
              accurate descriptions, correct municipal locations, and honest documentation. Misuse of the platform to file
              fraudulent or malicious claims is strictly prohibited.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">3. Welfare Scheme Information Disclaimer</h3>
            <p>
              BharatSetu AI indexes public welfare schemes published by ministries of the Government of India and State Governments.
              Scheme rules, eligibility criteria, and disbursement amounts are determined solely by the respective administrative
              departments and are subject to official guidelines.
            </p>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-900 mb-2">4. Digital Personal Data Protection Compliance</h3>
            <p>
              Your personal data, including your mobile number and grievance records, is managed in accordance with the
              Digital Personal Data Protection (DPDP) Act of India 2023. Data is never commercialized, sold, or shared with
              third-party advertising networks.
            </p>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Last updated: September 2026</span>
          <Link href="/privacy" className="text-bharat-blue font-bold hover:underline">
            View Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
