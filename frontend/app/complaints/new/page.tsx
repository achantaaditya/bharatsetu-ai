"use client";

import React, { useState, useEffect } from "react";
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
  ExternalLink
} from "lucide-react";
import { api } from "@/lib/api";
import { ComplaintCategory } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/lib/auth-context";

function NewComplaintForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [categories, setCategories] = useState<ComplaintCategory[]>([]);
  const [title, setTitle] = useState(searchParams?.get("title") || "");
  const [description, setDescription] = useState(searchParams?.get("desc") || "");
  const [categoryId, setCategoryId] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [state, setState] = useState(user?.profile?.state || "Telangana");
  const [district, setDistrict] = useState(user?.profile?.district || "Hyderabad");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [language, setLanguage] = useState(user?.profile?.preferred_language || "en");

  // Priority factors
  const [severityHint, setSeverityHint] = useState("MEDIUM");
  const [affectedScale, setAffectedScale] = useState("LOCALITY");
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

  useEffect(() => {
    api.complaints.getCategories().then((cats) => {
      setCategories(cats || []);
      if (cats && cats.length > 0) {
        setCategoryId(cats[0].id);
      }
    }).catch(() => {});
  }, []);

  // Trigger live AI analysis debounce when title/desc changes
  useEffect(() => {
    if (title.length > 8 && description.length > 15) {
      const timer = setTimeout(async () => {
        setAnalyzing(true);
        try {
          const [analysis, dup] = await Promise.all([
            api.ai.analyzeComplaint({ title, description }),
            api.ai.detectDuplicate({ title, description, category_id: categoryId, district })
          ]);
          setAiAnalysis(analysis);
          setDuplicateWarning(dup.is_possible_duplicate ? dup : null);
        } catch {
          // ignore background analysis errors
        } finally {
          setAnalyzing(false);
        }
      }, 700);

      return () => clearTimeout(timer);
    }
  }, [title, description, categoryId, district]);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
        },
        () => {
          // Fallback to sample coordinates for Hyderabad
          setLatitude(17.3850);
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
      const complaint = await api.complaints.create({
        title,
        description,
        category_id: categoryId,
        subcategory: subcategory || undefined,
        state,
        district,
        location_address: address,
        latitude,
        longitude,
        preferred_language: language,
        severity_hint: severityHint,
        affected_people_hint: affectedScale,
        public_infrastructure_impact: publicInfraImpact,
        vulnerability_flag: vulnerabilityFlag
      });

      // Upload file if selected
      if (selectedFile && complaint.id) {
        try {
          await api.complaints.uploadAttachment(complaint.id, selectedFile);
        } catch (uploadErr) {
          console.warn("Attachment upload warning:", uploadErr);
        }
      }

      router.push(`/complaints/${complaint.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to submit grievance. Please review your entries.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <FilePlus className="w-4 h-4 text-bharat-saffron" />
            <span>Smart Grievance Registration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Lodge a Civic Problem or Grievance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Empowered by AI routing, transparent SLA allocation, and automatic duplicate detection.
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
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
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
                  placeholder="e.g. Deep potholes causing road accidents near bus station"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-bharat-blue"
                />
              </div>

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
                    <option key={c.id} value={c.id}>{c.name} (SLA: {c.default_sla_hours}h)</option>
                  ))}
                </select>
              </div>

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
                <span className="text-[10px] text-slate-400">Minimum 15 characters. Supports voice transcription.</span>
              </div>

              {/* Location Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Street Address / Landmark</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Near Community Hall, Pillar No. 128"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* GPS Coordinates button */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-bharat-royal" />
                  <span className="text-slate-700">
                    GPS Coordinates: {latitude && longitude ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : "Not detected"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-800 font-bold text-[11px]"
                >
                  Pin Current Location
                </button>
              </div>

              {/* Photo Upload */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Photo / Proof Attachment</label>
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-slate-500" />
                    <span>{selectedFile ? selectedFile.name : "Choose File"}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {selectedFile && (
                    <span className="text-[11px] text-emerald-600 font-semibold">Attached</span>
                  )}
                </div>
              </div>

              {/* Priority Engine Checkbox Factors */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 pt-3">
                <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Transparent Priority Criteria
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publicInfraImpact}
                      onChange={(e) => setPublicInfraImpact(e.target.checked)}
                      className="w-4 h-4 text-bharat-blue rounded"
                    />
                    <span>Impacts Shared Public Infrastructure</span>
                  </label>

                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vulnerabilityFlag}
                      onChange={(e) => setVulnerabilityFlag(e.target.checked)}
                      className="w-4 h-4 text-bharat-blue rounded"
                    />
                    <span>Near School / Hospital / High-Risk Area</span>
                  </label>
                </div>

                <div className="pt-2 flex items-center space-x-3 text-xs">
                  <span className="font-semibold text-slate-600">Affected Scale:</span>
                  <select
                    value={affectedScale}
                    onChange={(e) => setAffectedScale(e.target.value)}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="INDIVIDUAL">Individual Household</option>
                    <option value="LOCALITY">Locality / Street</option>
                    <option value="COMMUNITY">Neighborhood Community</option>
                    <option value="LARGE_PUBLIC">Large Public Mass</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-bharat-saffron hover:bg-orange-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-orange-900/20 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>{submitting ? "Analyzing & Lodging Grievance..." : "Submit Grievance with AI Routing"}</span>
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

              {analyzing ? (
                <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
                  <span>Evaluating text severity and historical SLAs...</span>
                </div>
              ) : aiAnalysis ? (
                <div className="space-y-4 text-xs">
                  <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                    <p className="font-bold text-slate-700">Predicted Department Routing</p>
                    <p className="text-bharat-royal font-extrabold text-sm mt-0.5">{aiAnalysis.category_name}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5">Code: {aiAnalysis.department_code}</p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-700">Recommended SLA</p>
                      <p className="text-slate-500 text-[11px]">Maximum resolution turnaround</p>
                    </div>
                    <span className="text-base font-black text-slate-900">{aiAnalysis.sla_hours} Hours</span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-slate-700">Predicted Priority</p>
                      <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        {aiAnalysis.priority}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed mt-1">
                      {aiAnalysis.priority_explanation}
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
                <div className="py-8 text-center text-xs text-slate-400">
                  <p>Type an issue title and description to preview real-time AI categorization, sentiment, and transparent SLA prediction.</p>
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
                BharatSetu AI uses transparent, verifiable civic rules for priority calculation. No demographic profiling is used in service dispatch.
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
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center text-slate-500 font-semibold">Loading grievance portal...</div>}>
      <NewComplaintForm />
    </React.Suspense>
  );
}
