"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartPulse,
  AlertTriangle,
  Upload,
  CheckCircle2,
  Phone,
  ShieldAlert,
  ChevronRight,
  ArrowRight,
  Hospital,
  MapPin,
  Clock,
  Send,
  X
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Sidebar } from "@/components/Sidebar";

const HEALTH_GRIEVANCE_CATEGORIES = [
  "Doctor or Medical Staff Unavailable",
  "Essential Medicine / Consumables Stockout",
  "Facility Hygiene & Sanitation Hazard",
  "Ambulance / Emergency Service Delay",
  "Medical Equipment / Diagnostic Lab Non-Functional",
  "Excessive Waiting Time / Refusal of Admission",
  "Other Healthcare Issue"
];

const EMERGENCY_SYMPTOMS = [
  "chest pain", "heart attack", "difficulty breathing", "cannot breathe", "shortness of breath",
  "unconscious", "fainted", "severe bleeding", "profuse bleeding", "stroke", "paralysis",
  "head injury", "convulsion", "seizure", "choking", "poisoning"
];

export default function HealthcareGrievancePage() {
  const router = useRouter();
  const { user } = useAuth();

  // Form State
  const [facilityName, setFacilityName] = useState("");
  const [category, setCategory] = useState(HEALTH_GRIEVANCE_CATEGORIES[0]);
  const [severity, setSeverity] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("HIGH");
  const [description, setDescription] = useState("");
  const [state, setState] = useState(user?.profile?.state || "Telangana");
  const [district, setDistrict] = useState(user?.profile?.district || "Hyderabad");
  const [locationAddress, setLocationAddress] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Status & Submission
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);

  // Active Emergency Detection
  const hasEmergencyKeywords = EMERGENCY_SYMPTOMS.some((sym) =>
    description.toLowerCase().includes(sym)
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit.");
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityName.trim() || !description.trim()) {
      setError("Please provide the facility name and a detailed description of the grievance.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.health.createGrievance({
        facility_name: facilityName.trim(),
        category,
        severity,
        description: description.trim(),
        location_address: locationAddress.trim() || `${facilityName}, ${district}, ${state}`,
        photo_url: photoUrl || undefined
      });

      if (res.success && res.grievance) {
        setSuccessData(res.grievance);
      } else {
        setError((res as any).error || res.message || "Grievance registration failed. Please try again.");
      }
    } catch (err: any) {
      console.error("Grievance submission error:", err);
      setError(err?.message || "An unexpected error occurred while filing your grievance.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-4xl">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-4">
          <Link href="/healthcare" className="hover:text-bharat-navy transition-colors">
            Healthcare Hub
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-800">Healthcare Grievance Redressal</span>
        </div>

        {/* Emergency Alert Banner */}
        <div className="mb-6 p-4 bg-rose-50 border border-rose-300 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-rose-950">
                Is this an ongoing medical emergency?
              </p>
              <p className="text-[11px] text-rose-800">
                Do not wait for grievance processing. Immediately call 108 Emergency Ambulance or proceed to the nearest hospital casualty.
              </p>
            </div>
          </div>
          <a
            href="tel:108"
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center space-x-1"
          >
            <span>Dial 108 Now</span>
          </a>
        </div>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4 text-bharat-navy" />
            <span>High-Priority Healthcare Redressal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Report a Government Health Facility Grievance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Complaints are routed directly to District Medical & Health Officers (DMHO) and State Health Directorates with strict 12 to 48-hour resolution SLAs.
          </p>
        </div>

        {/* Success View */}
        {successData ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Healthcare Grievance Registered
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Your report has been assigned high priority in the national grievance system.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Ticket Number:</span>
                <span className="font-mono font-bold text-bharat-navy">{successData.ticket_number}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Facility:</span>
                <span className="font-semibold text-slate-900">{successData.facility_name}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-slate-900">{successData.category}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="text-slate-500">Assigned Priority:</span>
                <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  {successData.priority} (Score: {successData.priority_score}/100)
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Mandatory Resolution SLA:</span>
                <span className="font-bold text-slate-900 flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-bharat-saffron" />
                  <span>{successData.sla_hours} Hours</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/complaints"
                className="w-full sm:w-auto px-5 py-2.5 bg-bharat-navy hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all shadow-xs text-center"
              >
                Track in My Grievances
              </Link>
              <button
                onClick={() => {
                  setSuccessData(null);
                  setDescription("");
                  setFacilityName("");
                  setPhotoUrl(null);
                  setFileName(null);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all text-center"
              >
                Submit Another Report
              </button>
            </div>
          </div>
        ) : (
          /* Grievance Submission Form */
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-6">
            {/* Live Emergency Alert Warning if user types severe symptoms */}
            {hasEmergencyKeywords && (
              <div className="p-4 bg-rose-100 border-2 border-rose-500 rounded-2xl flex items-start space-x-3 text-rose-900 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider">
                    CRITICAL WARNING: Life-Threatening Medical Condition Detected
                  </p>
                  <p className="text-xs leading-relaxed">
                    You have typed symptoms that may require urgent medical intervention.
                    Grievance forms are <strong>not</strong> continuously monitored for acute trauma.
                    Please immediately call <strong>108 (Ambulance)</strong> or visit the casualty ward.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Facility Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Health Facility Name & Location <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <Hospital className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={facilityName}
                      onChange={(e) => setFacilityName(e.target.value)}
                      placeholder="e.g. Osmania General Hospital, Niloufer Hospital"
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Grievance Category <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                  >
                    {HEALTH_GRIEVANCE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* State & District */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                  />
                </div>
              </div>

              {/* Severity Level */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Severity Assessment
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSeverity(lvl)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        severity === lvl
                          ? lvl === "CRITICAL"
                            ? "bg-rose-600 border-rose-600 text-white shadow-xs"
                            : lvl === "HIGH"
                            ? "bg-amber-600 border-amber-600 text-white shadow-xs"
                            : "bg-bharat-navy border-bharat-navy text-white shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {lvl === "CRITICAL"
                        ? "CRITICAL (12h)"
                        : lvl === "HIGH"
                        ? "HIGH (24h)"
                        : lvl === "MEDIUM"
                        ? "MEDIUM (48h)"
                        : "LOW (72h)"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Description of the Issue <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what happened: e.g. doctor absent during designated duty hours, stockout of insulin/antibiotics, non-functional CT scanner, refusal to treat Ayushman card holder..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-bharat-royal/20"
                />
              </div>

              {/* Photo / Document Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Supporting Photo / Prescription / Notice (Optional)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50/50 transition-colors">
                  {photoUrl ? (
                    <div className="flex items-center justify-between p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                      <span className="truncate">{fileName || "Attached file"}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl(null);
                          setFileName(null);
                        }}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block space-y-1">
                      <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">Click to upload photo or document</p>
                      <p className="text-[10px] text-slate-400">PNG, JPG, or PDF up to 5MB</p>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-bharat-navy hover:bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-xs flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <span>Registering High-Priority Grievance...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Grievance to Health Authorities</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
