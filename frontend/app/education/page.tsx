"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { GraduationCap, Search, ExternalLink, Bookmark, Sparkles, BookOpen, Award, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { Service } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { ServiceCard } from "@/components/ServiceCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function EducationModulePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.services
      .list({ category: "education" })
      .then((data) => setServices(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = services.filter((s) =>
    search ? s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-xs font-bold text-bharat-royal uppercase tracking-wider mb-1">
            <GraduationCap className="w-4 h-4 text-bharat-saffron" />
            <span>National Education & Skilling</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Education Opportunities & Welfare Programs
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Empowering India&apos;s youth with pre/post-matric scholarships, free SWAYAM digital certifications, and PMKVY skill vouchers.
          </p>
        </div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900 to-bharat-blue text-white shadow-xs">
            <Award className="w-8 h-8 text-amber-400 mb-2" />
            <h4 className="font-extrabold text-base">National Scholarships</h4>
            <p className="text-xs text-slate-300 mt-1">
              Merit-cum-means tuition assistance, Central Sector Schemes, and Overseas fellowships.
            </p>
            <a
              href="https://scholarships.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center space-x-1 text-xs font-bold text-amber-300 underline"
            >
              <span>National Scholarship Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-bharat-navy text-white shadow-xs">
            <BookOpen className="w-8 h-8 text-sky-400 mb-2" />
            <h4 className="font-extrabold text-base">SWAYAM Free MOOCs</h4>
            <p className="text-xs text-slate-300 mt-1">
              Over 2,000+ interactive courses taught by professors from IITs, IIMs, and UGC.
            </p>
            <a
              href="https://swayam.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center space-x-1 text-xs font-bold text-sky-300 underline"
            >
              <span>Explore SWAYAM Courses</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-700 to-orange-900 text-white shadow-xs">
            <Sparkles className="w-8 h-8 text-amber-300 mb-2" />
            <h4 className="font-extrabold text-base">Skill India PMKVY</h4>
            <p className="text-xs text-slate-300 mt-1">
              Vocational certifications, apprentice job fairs, and NSQF recognized credentials.
            </p>
            <a
              href="https://pmkvyofficial.org"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center space-x-1 text-xs font-bold text-amber-200 underline"
            >
              <span>Skill India Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-xs flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search educational schemes, scholarships, digital curriculum..."
            className="flex-1 bg-transparent text-xs sm:text-sm focus:outline-none"
          />
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
