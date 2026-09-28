"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FilePlus,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Upload,
  MapPin,
  ShieldAlert,
  Clock,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Phone,
  FileText,
  RotateCcw,
  Shield,
  Layers
} from "lucide-react";
import { api } from "@/lib/api";
import { Complaint, ComplaintCategory } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/lib/auth-context";
import { DEMO_CATEGORIES } from "@/lib/demo-data";
import { calculatePriorityScore, PriorityScoreResult } from "@/lib/priority";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Maharashtra",
  "Delhi",
  "Uttar Pradesh",
  "Rajasthan",
  "Gujarat",
  "West Bengal",
  "Madhya Pradesh",
  "Kerala",
  "Punjab",
  "Haryana",
  "Odisha",
  "Bihar",
  "Assam",
  "Jharkhand",
  "Chhattisgarh",
  "Uttarakhand",
  "Himachal Pradesh",
  "Goa"
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी (Hindi)" },
  { code: "te", name: "తెలుగు (Telugu)" },
  { code: "ta", name: "தமிழ் (Tamil)" },
  { code: "kn", name: "ಕನ್ನಡ (Kannada)" },
  { code: "mr", name: "मराठी (Marathi)" },
  { code: "bn", name: "বাংলা (Bengali)" },
  { code: "gu", name: "ગુજરાતી (Gujarati)" }
];

function NewComplaintForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [categories, setCategories] = useState<ComplaintCategory[]>(DEMO_CATEGORIES);
  const [title, setTitle] = useState(searchParams?.get("title") || "");
  const [description, setDescription] = useState(searchParams?.get("desc") || "");
  const [categoryId, setCategoryId] = useState(DEMO_CATEGORIES[0].id);
  const [subcategory, setSubcategory] = useState("");
  const [state, setState] = useState(user?.profile?.state || "Telangana");
  const [district, setDistrict] = useState(user?.profile?.district || "Hyderabad");
  const [mandalWard, setMandalWard] = useState("");
  const [locality, setLocality] = useState("");
  const [address, setAddress] = useState("");
  const [contactPhone, setContactPhone] = useState(user?.phone_number || "+91 98765 43210");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [language, setLanguage] = useState(user?.profile?.preferred_language || "en");

  // Transparent Priority criteria factors
  const [severityHint, setSeverityHint] = useState("MEDIUM");
  const [affectedScale, setAffectedScale] = useState("LOCALITY");
  const [isSafetyHazard, setIsSafetyHazard] = useState(false);
  const [publicInfraImpact, setPublicInfraImpact] = useState(false);
  const [vulnerabilityFlag, setVulnerabilityFlag] = useState(false);

  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // AI live analysis & duplicate detection state
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<any | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Success state modal / card
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    api.complaints
      .getCategories()
      .then((cats) => {
        if (cats && cats.length > 0) {
          setCategories(cats);
        }
      })
      .catch(() => {});
  }, []);

  // Compute live priority score in real-time
  const selectedCategoryObj = categories.find((c) => c.id === categoryId) || DEMO_CATEGORIES[0];
  const livePriority: PriorityScoreResult = useMemo(() => {
    return calculatePriorityScore({
      category: selectedCategoryObj.name,
      severity: severityHint,
      isSafetyHazard: isSafetyHazard || title.toLowerCase().includes("wire") || title.toLowerCase().includes("fire"),
      isVulnerableVicinity: vulnerabilityFlag,
      isInfrastructureRisk: publicInfraImpact,
      affectedScale: affectedScale
    });
  }, [selectedCategoryObj.name, severityHint, isSafetyHazard, title, vulnerabilityFlag, publicInfraImpact, affectedScale]);

  // Trigger live AI duplicate detection debounce when title/desc changes
  useEffect(() => {
    if (title.length > 8 && description.length > 15) {
      const timer = setTimeout(async () => {
        setAnalyzing(true);
        try {
          const [analysis, dup] = await Promise.all([
            api.ai.analyzeComplaint({ title, description, category_hint: selectedCategoryObj.name }),
            api.ai.detectDuplicate({ title, description, category_id: categoryId, district })
          ]);
          setAiAnalysis(analysis);
          setDuplicateWarning(dup.is_possible_duplicate ? dup : null);
        } catch {
          // resilient silent catch
        } finally {
          setAnalyzing(false);
        }
      }, 600);

      return () => clearTimeout(timer);
    }
  }, [title, description, categoryId, district, selectedCategoryObj.name]);

  const handleGetLocation = () => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
        },
        () => {
          // Fallback to coordinates for Hyderabad
          setLatitude(17.385);
          setLongitude(78.4867);
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const fullAddress = [
        locality && `Locality: ${locality}`,
        mandalWard && `Ward/Mandal: ${mandalWard}`,
        address && address,
        `${district}, ${state}`
      ]
        .filter(Boolean)
        .join(", ");

      const complaint = await api.complaints.create({
        title,
        description,
        category_id: categoryId,
        subcategory: subcategory || undefined,
        state,
        district,
        location_address: fullAddress,
        latitude,
        longitude,
        preferred_language: language,
        severity_hint: severityHint,
        affected_people_hint: affectedScale,
        public_infrastructure_impact: publicInfraImpact,
        vulnerability_flag: vulnerabilityFlag,
        contact_phone: contactPhone
      });

      // Upload file if selected
      if (selectedFile && complaint.id) {
        try {
          await api.complaints.uploadAttachment(complaint.id, selectedFile);
        } catch (uploadErr) {
          console.warn("Attachment upload warning:", uploadErr);
        }
      }

      setSubmittedComplaint(complaint);
    } catch (err: any) {
      setError(err.message || "Failed to submit grievance. Please review your entries.");
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "HIGH":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "MEDIUM":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  // If complaint was submitted successfully, render canonical Phase 3 success confirmation card
  if (submittedComplaint) {
    return (
      <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto flex items-center justify-center">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-lg text-center space-y-6 w-full">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-xs">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                <span>Viksit Bharat Civic Triage</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Grievance Submitted Successfully!
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Your civic problem has been registered and routed through the automated priority engine.
              </p>
            </div>

            {/* Ticket details summary grid */}
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Tracking Ticket ID
                </span>
                <span className="font-mono text-base font-extrabold text-bharat-navy">
                  {submittedComplaint.ticket_number}
                </span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Current Status
                </span>
                <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  {submittedComplaint.status}
                </span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Calculated Priority
                </span>
                <span
                  className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full font-bold border ${getPriorityColor(
                    submittedComplaint.priority
                  )}`}
                >
                  {submittedComplaint.priority} (Score: {livePriority.score}/100)
                </span>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Statutory SLA Target
                </span>
                <span className="font-bold text-slate-800 text-sm">
                  {submittedComplaint.sla_hours || livePriority.slaHours} Hours
                </span>
              </div>

              <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Issue Title
                </span>
                <span className="font-semibold text-slate-900 text-sm">
                  {submittedComplaint.title}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">
                  Nodal Redressal Department
                </span>
                <span className="text-slate-700">
                  {selectedCategoryObj.name} • {submittedComplaint.district}, {submittedComplaint.state}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href={`/complaints/${submittedComplaint.id}`}
                className="w-full sm:w-auto px-6 py-3 bg-bharat-navy hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
              >
                <span>Track Complaint Live</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl border border-slate-300 transition-all flex items-center justify-center"
              >
                <span>Go to Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedComplaint(null);
                  setTitle("");
                  setDescription("");
                  setAddress("");
                  setSelectedFile(null);
                }}
                className="w-full sm:w-auto px-4 py-3 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                Lodge Another Issue
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-6xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <FilePlus className="w-4 h-4 text-bharat-saffron" />
            <span>Smart Grievance Registration • PS-15</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Lodge a Civic Problem or Public Grievance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Directly connect your issue to municipal authorities. Powered by transparent canonical priority scoring, automatic duplicate detection, and statutory SLA assignment.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              {/* Duplicate Warning Alert if Detected */}
              {duplicateWarning && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-900 space-y-2">
                  <div className="flex items-center space-x-2 font-bold text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Possible Duplicate Grievance Detected</span>
                  </div>
                  <p className="leading-relaxed">
                    {duplicateWarning.match_reason || "A similar problem in your vicinity was recently lodged."}
                  </p>
                  {duplicateWarning.matches && duplicateWarning.matches[0] && (
                    <div className="pt-2 flex items-center space-x-3 text-[11px]">
                      <Link
                        href={`/complaints/${duplicateWarning.matches[0].id}`}
                        target="_blank"
                        className="font-bold text-amber-800 underline flex items-center space-x-1"
                      >
                        <span>View Existing Report ({duplicateWarning.matches[0].ticket_number})</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <span className="text-amber-700">• You may still continue filing if this is distinct.</span>
                    </div>
                  )}
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Issue Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Broken water pipeline causing waterlogging near govt school"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-bharat-blue"
                />
              </div>

              {/* Category & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category & Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-bharat-blue font-medium text-slate-800"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (SLA: {c.default_sla_hours}h)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subcategory / Specific Problem
                  </label>
                  <input
                    type="text"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    placeholder="e.g. Major Pipe Burst, Pothole, Live Wire"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-bharat-blue"
                  />
                </div>
              </div>

              {/* Detailed Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  minLength={15}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please describe the exact civic issue, public hazard, and duration experienced..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-bharat-blue"
                />
                <span className="text-[10px] text-slate-400">
                  Minimum 15 characters. Be as specific as possible to assist field inspection officers.
                </span>
              </div>

              {/* Location Fields (State, District, Mandal/Ward, Locality) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-bharat-royal" />
                  <span>Geographic Location Details</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">State / UT</label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Hyderabad, Rangareddy"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mandal / Municipal Ward</label>
                    <input
                      type="text"
                      value={mandalWard}
                      onChange={(e) => setMandalWard(e.target.value)}
                      placeholder="e.g. Ward No. 12, Ameerpet"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Locality / Landmark</label>
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Near Community Center, Pillar 45"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Plot 14, Main Road, Sector 3"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                {/* GPS Coordinates button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white rounded-xl border border-slate-200 text-xs">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-bharat-royal shrink-0" />
                    <span className="text-slate-700">
                      GPS Coordinates:{" "}
                      {latitude && longitude
                        ? `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`
                        : "Not pinned"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-slate-800 font-bold text-[11px] self-start sm:self-auto"
                  >
                    Pin My Current Location
                  </button>
                </div>
              </div>

              {/* Citizen Contact & Language Preference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone (SMS Updates)</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Language for Updates</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Photo / Proof Attachment</label>
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-slate-500" />
                    <span>{selectedFile ? selectedFile.name : "Choose Photo or Document"}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {selectedFile && (
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      Attached ({(selectedFile.size / 1024).toFixed(0)} KB)
                    </span>
                  )}
                </div>
              </div>

              {/* Transparent Priority Criteria Checkboxes */}
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-amber-600" />
                    <span>Transparent Priority Factors (Phase 13 Engine)</span>
                  </p>
                  <span className="text-[11px] font-bold text-amber-800">
                    Live Score: {livePriority.score}/100
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSafetyHazard}
                      onChange={(e) => setIsSafetyHazard(e.target.checked)}
                      className="w-4 h-4 text-bharat-blue rounded"
                    />
                    <span>Acute Life-Safety / Fire / Electrical Hazard (+30)</span>
                  </label>

                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publicInfraImpact}
                      onChange={(e) => setPublicInfraImpact(e.target.checked)}
                      className="w-4 h-4 text-bharat-blue rounded"
                    />
                    <span>Threat to Main Road / Transmission / Water Grid (+15)</span>
                  </label>

                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={vulnerabilityFlag}
                      onChange={(e) => setVulnerabilityFlag(e.target.checked)}
                      className="w-4 h-4 text-bharat-blue rounded"
                    />
                    <span>In Vicinity of School, PHC Clinic, or Senior Home (+15)</span>
                  </label>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs border-t border-amber-200/50">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-700">Affected Scale:</span>
                    <select
                      value={affectedScale}
                      onChange={(e) => setAffectedScale(e.target.value)}
                      className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="INDIVIDUAL">Individual Household (+0)</option>
                      <option value="LOCALITY">Locality / Street (+5)</option>
                      <option value="COMMUNITY">Neighborhood Colony (+10)</option>
                      <option value="LARGE_PUBLIC">Large Commuter Mass (+15)</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-700">Severity:</span>
                    <select
                      value={severityHint}
                      onChange={(e) => setSeverityHint(e.target.value)}
                      className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="LOW">Low (+4)</option>
                      <option value="MEDIUM">Medium (+8)</option>
                      <option value="HIGH">High (+15)</option>
                      <option value="CRITICAL">Critical (+25)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-bharat-saffron hover:bg-orange-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-orange-900/20 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>
                  {submitting ? "Analyzing & Lodging Grievance..." : "Submit Grievance with AI Routing"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right AI Live Prediction Card */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-blue-200/80 p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>AI Live Enrichment Engine</span>
              </div>

              {/* Real-time calculated priority banner */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 mb-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Canonical Priority Tier</span>
                  <span
                    className={`font-black px-2.5 py-0.5 rounded-full border ${getPriorityColor(
                      livePriority.priority
                    )}`}
                  >
                    {livePriority.priority}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Statutory SLA Window</span>
                  <span className="font-bold text-slate-900">{livePriority.slaHours} Hours</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      livePriority.score >= 80
                        ? "bg-rose-500"
                        : livePriority.score >= 60
                        ? "bg-amber-500"
                        : livePriority.score >= 35
                        ? "bg-blue-500"
                        : "bg-slate-400"
                    }`}
                    style={{ width: `${livePriority.score}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Rationale: {livePriority.reason}
                </p>
              </div>

              {analyzing ? (
                <div className="py-4 text-center text-xs text-slate-500 animate-pulse">
                  <span>Evaluating issue semantics and historical department SLAs...</span>
                </div>
              ) : aiAnalysis ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                    <p className="font-bold text-slate-700">Predicted Department Routing</p>
                    <p className="text-bharat-royal font-extrabold text-sm mt-0.5">
                      {aiAnalysis.category_name}
                    </p>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Code: {aiAnalysis.department_code || "NODAL-DEPT"}
                    </p>
                  </div>

                  {aiAnalysis.priority_factors && (
                    <div className="space-y-1.5 pt-1">
                      <p className="font-bold text-slate-600 text-[11px] uppercase tracking-wider">
                        Transparent Impact Factors
                      </p>
                      {aiAnalysis.priority_factors.map((f: any, idx: number) => (
                        <div key={idx} className="p-2 bg-slate-50 rounded-lg text-[11px] flex justify-between">
                          <span className="text-slate-700 font-semibold">{f.factor}:</span>
                          <span className="text-bharat-royal font-bold">{f.impact}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-slate-400">
                  <p>
                    Type your issue title and description to preview real-time AI categorization, sentiment, and transparent SLA prediction.
                  </p>
                </div>
              )}
            </div>

            {/* DPDP Compliance Card */}
            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
              <p className="font-bold text-slate-700 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Discrimination Guarantee</span>
              </p>
              <p>
                BharatSetu AI strictly enforces open, auditable priority rules. No demographic profiling or citizen background influences civic triage or SLA allocation.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function NewComplaintPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-65px)] bg-slate-50 items-center justify-center p-8">
          <div className="max-w-md w-full p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-10 h-10 border-4 border-bharat-saffron border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-800">Initializing Grievance Registration...</p>
            <p className="text-xs text-slate-400">Preparing citizen nodal routing and SLA channels</p>
          </div>
        </div>
      }
    >
      <NewComplaintForm />
    </React.Suspense>
  );
}
