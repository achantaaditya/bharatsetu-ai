"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Landmark,
  ShieldAlert,
  Coins,
  CreditCard,
  Building,
  PiggyBank,
  CheckCircle2,
  ExternalLink,
  Search,
  Calculator,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useLanguage } from "@/lib/language-context";

// Curated verified financial inclusion schemes
const FEATURED_FINANCIAL_SCHEMES: Service[] = [
  {
    id: "pmjdy",
    name: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Banking Access", slug: "financial-inclusion" },
    department: { id: "dfs", name: "Department of Financial Services, Ministry of Finance", contact_email: "pmjdy.dfs@nic.in" },
    description: "National Mission for Financial Inclusion providing universal access to banking with zero balance accounts, RuPay debit card, ₹2 Lakh accidental insurance cover, and ₹10,000 overdraft facility.",
    eligibility: "Any Indian citizen aged 10 years and above without a basic bank account.",
    required_documents: ["Aadhaar Card", "PAN Card or Form 60", "Passport size photograph"],
    official_url: "https://pmjdy.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pmmy-mudra",
    name: "Pradhan Mantri Mudra Yojana (PMMY)",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Credit & Micro Loans", slug: "financial-inclusion" },
    department: { id: "mudra", name: "MUDRA Ltd / Department of Financial Services", contact_email: "help@mudra.org.in" },
    description: "Collateral-free business loans up to ₹10 Lakhs for micro and small enterprises across Shishu (up to ₹50k), Kishore (₹50k-₹5L), and Tarun (₹5L-₹10L) categories.",
    eligibility: "Non-corporate, non-farm small/micro enterprises engaged in manufacturing, trading, or services.",
    required_documents: ["Business Plan", "KYC Documents", "Bank Statement (6 Months)", "Category Certificate"],
    official_url: "https://www.mudra.org.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "atal-pension-yojana",
    name: "Atal Pension Yojana (APY)",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Pension & Security", slug: "financial-inclusion" },
    department: { id: "pfrda", name: "Pension Fund Regulatory and Development Authority (PFRDA)", contact_email: "support@pfrda.org.in" },
    description: "Guaranteed monthly pension scheme of ₹1,000 to ₹5,000 per month starting at age 60 for unorganized sector workers, backed by the Government of India.",
    eligibility: "Indian citizen aged 18 to 40 years holding a savings bank account (non-income tax payer).",
    required_documents: ["Savings Bank Account Number", "Aadhaar Card", "Mobile Number"],
    official_url: "https://www.pfrda.org.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pmjjby",
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Insurance & Security", slug: "financial-inclusion" },
    department: { id: "dfs-insurance", name: "Department of Financial Services", contact_email: "insurance-dfs@gov.in" },
    description: "Life insurance cover of ₹2 Lakhs for death due to any reason at an affordable premium of ₹436 per annum, automatically debited from linked bank account.",
    eligibility: "Savings bank account holders aged 18 to 50 years.",
    required_documents: ["Bank Account Auto-Debits Consent Form", "Aadhaar Card"],
    official_url: "https://www.jansuraksha.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pmsby",
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Insurance & Security", slug: "financial-inclusion" },
    department: { id: "dfs-insurance", name: "Department of Financial Services", contact_email: "insurance-dfs@gov.in" },
    description: "Accidental insurance scheme offering ₹2 Lakh cover for accidental death/full disability at a nominal premium of ₹20 per year.",
    eligibility: "Savings bank account holders aged 18 to 70 years.",
    required_documents: ["Bank Account Auto-Debits Consent Form", "Aadhaar Card"],
    official_url: "https://www.jansuraksha.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pm-svanidhi",
    name: "PM SVANidhi - Street Vendor Loan Scheme",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Micro-Credit", slug: "financial-inclusion" },
    department: { id: "mohua", name: "Ministry of Housing and Urban Affairs", contact_email: "pmsvanidhi-mohua@gov.in" },
    description: "Special micro-credit facility providing affordable working capital loans of ₹10,000, ₹20,000, and ₹50,000 with 7% interest subsidy for urban street vendors.",
    eligibility: "Street vendors vending in urban areas on or before March 24, 2020.",
    required_documents: ["Certificate of Vending / ID Card", "Aadhaar Card", "Bank Account"],
    official_url: "https://pmsvanidhi.mohua.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "stand-up-india",
    name: "Stand Up India Scheme",
    category_id: "financial-inclusion",
    category: { id: "financial-inclusion", name: "Entrepreneurship", slug: "financial-inclusion" },
    department: { id: "sidbi", name: "SIDBI / Ministry of Finance", contact_email: "support@standupmitra.in" },
    description: "Bank loans between ₹10 Lakhs and ₹1 Crore to at least one SC/ST borrower and at least one woman borrower per bank branch for setting up greenfield enterprises.",
    eligibility: "SC/ST and/or woman entrepreneurs aged 18+ setting up a greenfield venture.",
    required_documents: ["Detailed Project Report", "Category Certificate", "KYC & Income Proof"],
    official_url: "https://www.standupmitra.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export default function FinancialInclusionPage() {
  const { t } = useLanguage();
  const [services, setServices] = useState<Service[]>(FEATURED_FINANCIAL_SCHEMES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Calculator State
  const [loanAmount, setLoanAmount] = useState(100000); // Mudra loan
  const [loanTenure, setLoanTenure] = useState(36); // Months
  const [interestRate, setInterestRate] = useState(9.5); // % per annum

  useEffect(() => {
    async function loadFinancialData() {
      try {
        setLoading(true);
        const fetched = await api.services.list({ category: "financial-inclusion" }).catch(() => []);
        if (fetched && fetched.length > 0) {
          const apiIds = new Set(fetched.map((s: Service) => s.id));
          const filteredFeatured = FEATURED_FINANCIAL_SCHEMES.filter((f) => !apiIds.has(f.id));
          setServices([...fetched, ...filteredFeatured]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadFinancialData();
  }, []);

  // Calculate Mudra EMI
  const monthlyRate = interestRate / (12 * 100);
  const emi =
    monthlyRate > 0
      ? Math.round((loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTenure)) / (Math.pow(1 + monthlyRate, loanTenure) - 1))
      : Math.round(loanAmount / loanTenure);
  const totalRepayment = emi * loanTenure;

  const categories = [
    { key: "all", label: "All Financial Schemes" },
    { key: "Banking Access", label: t("fin_banking") },
    { key: "Credit & Micro Loans", label: "Credit & Loans" },
    { key: "Pension & Security", label: t("fin_pension") },
    { key: "Insurance & Security", label: t("fin_insurance") }
  ];

  const filteredServices = services.filter((svc) => {
    const matchesSearch =
      !searchQuery ||
      svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      svc.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      activeTab === "all" ||
      svc.category?.name?.toLowerCase() === activeTab.toLowerCase() ||
      svc.description.toLowerCase().includes(activeTab.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Statutory Financial Disclaimer Banner */}
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start space-x-3 text-xs text-amber-900 shadow-2xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Official Notice:</strong> {t("fin_tool_disclaimer")} BharatSetu AI provides verified information directly from official ministerial sources (DFS, PFRDA, MUDRA). All loan sanctions and pension enrollment are subject to bank terms and official verification.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <Landmark className="w-4 h-4 text-amber-600" />
            <span>Inclusive Economic Growth • Viksit Bharat 2047</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            {t("fin_title")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            {t("fin_subtitle")}
          </p>
        </div>

        {/* Feature Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all">
            <CreditCard className="w-6 h-6 text-bharat-royal mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Jan Dhan Banking</h4>
            <p className="text-xs text-slate-500 mt-1">Zero balance accounts, RuPay debit cards, and insurance cover.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all">
            <Coins className="w-6 h-6 text-amber-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Mudra Micro Loans</h4>
            <p className="text-xs text-slate-500 mt-1">Collateral-free enterprise credit up to ₹10 Lakhs under PMMY.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all">
            <PiggyBank className="w-6 h-6 text-emerald-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">Atal Pension (APY)</h4>
            <p className="text-xs text-slate-500 mt-1">Guaranteed monthly pension of ₹1,000 to ₹5,000 post-60.</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-purple-300 transition-all">
            <Building className="w-6 h-6 text-purple-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-900">PM SVANidhi</h4>
            <p className="text-xs text-slate-500 mt-1">Subsidized working capital loan of ₹10k to ₹50k for vendors.</p>
          </div>
        </div>

        {/* Interactive Financial Calculator Tool */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
            <Calculator className="w-4 h-4 text-amber-600" />
            <span>{t("fin_tool_title")}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Mudra Micro Loan (PMMY) Estimator</h3>
          <p className="text-xs text-slate-500 mb-6">Estimate your monthly installments for collateral-free business loans.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Loan Amount (₹): <span className="text-amber-700 font-extrabold">₹{loanAmount.toLocaleString("en-IN")}</span>
                </label>
                <input
                  type="range"
                  min="10000"
                  max="1000000"
                  step="10000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                  <span>₹10,000 (Shishu)</span>
                  <span>₹5 Lakh (Kishore)</span>
                  <span>₹10 Lakh (Tarun)</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tenure: <span className="text-amber-700 font-extrabold">{loanTenure} Months ({Math.round(loanTenure/12)} yrs)</span>
                </label>
                <input
                  type="range"
                  min="12"
                  max="60"
                  step="6"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Estimated Monthly EMI</span>
                <span className="text-2xl sm:text-3xl font-black text-amber-700">₹{emi.toLocaleString("en-IN")} / mo</span>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span>Total Repayment:</span>
                  <span className="font-bold text-slate-800">₹{totalRepayment.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Interest Rate (approx):</span>
                  <span className="font-bold text-slate-800">9.5% p.a.</span>
                </div>
              </div>
            </div>

            <div className="p-5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl text-white flex flex-col justify-between shadow-xs">
              <div>
                <div className="inline-flex items-center space-x-1 text-[11px] font-bold text-amber-100 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Collateral-Free Credit</span>
                </div>
                <h4 className="text-base font-bold">Apply under PMMY</h4>
                <p className="text-xs text-amber-100 mt-1 leading-relaxed">
                  No collateral required. Available through all public sector, private, and regional rural banks.
                </p>
              </div>
              <a
                href="https://www.mudra.org.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-white text-slate-900 text-xs font-bold rounded-xl transition-all shadow-xs self-start"
              >
                <span>{t("btn_verify_official")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-xs space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search financial schemes (e.g. Jan Dhan, Mudra Loan, Atal Pension, PMJJBY, SVANidhi)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveTab(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === cat.key
                    ? "bg-amber-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <h3 className="text-base font-bold text-slate-900 mb-4">
          {t("fin_direct_benefit")} ({filteredServices.length})
        </h3>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 text-center rounded-2xl border border-slate-200">
            <p className="text-xs text-slate-500">No financial inclusion schemes match your search.</p>
          </div>
        )}
      </main>
    </div>
  );
}
