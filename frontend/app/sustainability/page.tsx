"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Leaf,
  SunMedium,
  Trash2,
  Droplets,
  Wind,
  Plus,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Search,
  Filter,
  Bookmark
} from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useLanguage } from "@/lib/language-context";

// Curated verified real sustainability schemes
const FEATURED_SUSTAINABILITY_SCHEMES: Service[] = [
  {
    id: "pm-surya-ghar",
    name: "PM Surya Ghar: Muft Bijli Yojana",
    category_id: "environment",
    category: { id: "environment", name: "Clean Energy", slug: "environment" },
    department: { id: "mnre", name: "Ministry of New and Renewable Energy (MNRE)", contact_email: "support@pmsuryaghar.gov.in" },
    description: "Free electricity scheme providing up to ₹78,000 subsidy for residential solar rooftop installations up to 3kW. Enables households to get up to 300 units of free electricity every month.",
    eligibility: "Indian citizen household with suitable roof area and valid electricity connection.",
    required_documents: ["Electricity Bill", "Aadhaar Card", "Proof of Roof Ownership", "Bank Account Details"],
    official_url: "https://pmsuryaghar.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "fame-india-ii",
    name: "FAME II - Faster Adoption & Manufacturing of Electric Vehicles",
    category_id: "environment",
    category: { id: "environment", name: "Clean Mobility", slug: "environment" },
    department: { id: "dhi", name: "Ministry of Heavy Industries", contact_email: "fame.india@gov.in" },
    description: "Direct purchase incentives and charging infrastructure grants for electric two-wheelers, three-wheelers, and e-buses to lower urban carbon emissions.",
    eligibility: "Electric vehicle buyers and charging station developers across registered OEM networks.",
    required_documents: ["Aadhaar Card", "Vehicle Registration Papers", "OEM Purchase Invoice"],
    official_url: "https://fame2.heavyindustries.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "jal-jeevan-mission",
    name: "Jal Jeevan Mission (Har Ghar Jal)",
    category_id: "environment",
    category: { id: "environment", name: "Water Conservation", slug: "environment" },
    department: { id: "jal-shakti", name: "Ministry of Jal Shakti", contact_email: "jjm@gov.in" },
    description: "Ensures functional household tap connections (FHTC) to every rural home by providing 55 litres of potable water per capita per day.",
    eligibility: "Rural households across all states and union territories.",
    required_documents: ["Aadhaar Card", "Panchayat Verification"],
    official_url: "https://jaljeevanmission.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "swachh-bharat-2",
    name: "Swachh Bharat Mission (Urban 2.0)",
    category_id: "environment",
    category: { id: "environment", name: "Waste Management", slug: "environment" },
    department: { id: "mohua", name: "Ministry of Housing and Urban Affairs", contact_email: "sbm-urban@gov.in" },
    description: "Achieving Garbage Free status for all cities through 100% source segregation, legacy dumpsite remediation, and scientific waste processing.",
    eligibility: "Municipalities, Urban Local Bodies, and resident welfare associations.",
    required_documents: ["ULB Application", "Property Verification"],
    official_url: "https://sbmurban.org",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "ncap-india",
    name: "National Clean Air Programme (NCAP)",
    category_id: "environment",
    category: { id: "environment", name: "Climate Action", slug: "environment" },
    department: { id: "moefcc", name: "Ministry of Environment, Forest and Climate Change", contact_email: "ncap.moef@gov.in" },
    description: "Targeted action plan to achieve 20-40% reduction in particulate matter (PM10 and PM2.5) concentrations in 131 non-attainment cities.",
    eligibility: "City municipal corporations and state pollution control boards.",
    required_documents: ["City Clean Air Action Plan"],
    official_url: "https://prana.cpcb.gov.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "pm-pranam",
    name: "PM-PRANAM (Alternative Fertilizers Scheme)",
    category_id: "environment",
    category: { id: "environment", name: "Soil Health & Sustainability", slug: "environment" },
    department: { id: "fertilizers", name: "Department of Fertilizers, Ministry of Chemicals & Fertilizers", contact_email: "fert@gov.in" },
    description: "Programme for Restoration, Awareness, Nourishment and Amelioration of Mother Earth to promote organic and bio-fertilizer usage among farmers.",
    eligibility: "Farmers and agricultural cooperative societies.",
    required_documents: ["Farmer Aadhaar Card", "Kisan Credit Card / Land Passbook"],
    official_url: "https://www.fert.nic.in",
    is_scheme: true,
    state: "All India",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export default function SustainabilityPage() {
  const { t } = useLanguage();
  const [services, setServices] = useState<Service[]>(FEATURED_SUSTAINABILITY_SCHEMES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    async function loadSustainabilityData() {
      try {
        setLoading(true);
        const fetched = await api.services.list({ category: "environment" }).catch(() => []);
        if (fetched && fetched.length > 0) {
          // Merge API data with featured schemes avoiding duplicates
          const apiIds = new Set(fetched.map((s: Service) => s.id));
          const filteredFeatured = FEATURED_SUSTAINABILITY_SCHEMES.filter((f) => !apiIds.has(f.id));
          setServices([...fetched, ...filteredFeatured]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadSustainabilityData();
  }, []);

  const categories = [
    { key: "all", label: "All Sustainability Schemes" },
    { key: "Clean Energy", label: t("sustain_clean_energy") },
    { key: "Clean Mobility", label: t("sustain_mobility") },
    { key: "Water Conservation", label: t("sustain_water") },
    { key: "Waste Management", label: t("sustain_waste") },
    { key: "Climate Action", label: t("sustain_climate") }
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-teal-700 uppercase tracking-wider mb-1">
              <Leaf className="w-4 h-4 text-teal-600" />
              <span>Clean & Green India Mission • Viksit Bharat 2047</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {t("sustain_title")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              {t("sustain_subtitle")}
            </p>
          </div>

          <Link
            href="/complaints/new?title=Illegal Garbage Dumping and Open Waste Burning&cat=Waste Management"
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center space-x-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t("btn_report_issue")}</span>
          </Link>
        </div>

        {/* Hero Eco-Spotlight (PM Surya Ghar) */}
        <div className="bg-gradient-to-br from-teal-900 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-md mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center space-x-2 text-xs font-bold px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-3">
              <SunMedium className="w-3.5 h-3.5" />
              <span>National Solar Flagship Mission</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">{t("sustain_surya_ghar")}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              {t("sustain_surya_desc")} Save up to ₹15,000 - ₹18,000 annually on electricity bills while feeding clean power back to the regional grid.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="https://pmsuryaghar.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 shadow-sm"
              >
                <span>{t("btn_verify_official")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <Link
                href="/schemes/pm-surya-ghar"
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold rounded-xl transition-all"
              >
                <span>{t("btn_view_details")}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Eco-Action Triggers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link
            href="/complaints/new?title=Severe Pipeline Water Leakage on Main Road&cat=Water Supply & Drainage"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Droplets className="w-6 h-6 text-sky-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Water Leakage Remediation</h4>
            <p className="text-xs text-slate-500 mt-1">Prevent drinking water loss from broken municipal pipelines.</p>
          </Link>

          <Link
            href="/complaints/new?title=Illegal Dumping of Construction Waste&cat=Waste Management"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Trash2 className="w-6 h-6 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Garbage & Bin Overflow</h4>
            <p className="text-xs text-slate-500 mt-1">Report uncollected waste & open burning hazards.</p>
          </Link>

          <Link
            href="/complaints/new?title=Heavy Industrial Smoke Emission in Residential Area&cat=Environment & Pollution"
            className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xs transition-all group"
          >
            <Wind className="w-6 h-6 text-rose-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="text-sm font-bold text-slate-900">Air Pollution Hotspot</h4>
            <p className="text-xs text-slate-500 mt-1">Flag hazardous smoke & chemical effluent discharges.</p>
          </Link>
        </div>

        {/* Search & Category Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-xs space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sustainability programs (e.g. PM Surya Ghar, EV Subsidy, Jal Jeevan, NCAP)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveTab(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === cat.key
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Environmental Programs Grid */}
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-base font-bold text-slate-900">
            Verified Clean Energy & Climate Initiatives ({filteredServices.length})
          </h3>
        </div>

        {loading ? (
          <LoadingSkeleton count={4} />
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 text-center rounded-2xl border border-slate-200">
            <p className="text-xs text-slate-500">No sustainability programs match your filter criteria.</p>
          </div>
        )}
      </main>
    </div>
  );
}
