"use client";

import React, { useState } from "react";
import { MapPin, Shield, Layers, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { DistrictComplaintStat } from "@/types";

interface MapViewProps {
  districts: DistrictComplaintStat[];
  onSelectDistrict?: (district: string) => void;
}

export const MapView: React.FC<MapViewProps> = ({ districts, onSelectDistrict }) => {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictComplaintStat | null>(districts[0] || null);

  const handleSelect = (dist: DistrictComplaintStat) => {
    setSelectedDistrict(dist);
    onSelectDistrict?.(dist.district);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-slate-900">Geographical Civic Density & Heatmap</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Privacy Aggregated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            District-level clustering without exposing sensitive individual citizen addresses
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          <span className="flex items-center space-x-1 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>High Resolution</span>
          </span>
          <span className="flex items-center space-x-1 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Active Queue</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Map Representation */}
        <div className="lg:col-span-2 relative bg-gradient-to-br from-slate-900 to-bharat-navy rounded-2xl p-6 min-h-[380px] flex flex-col justify-between overflow-hidden shadow-inner">
          {/* Subtle Map Grid lines */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Interactive District Pins */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-3 my-auto">
            {districts.map((d) => {
              const isSelected = selectedDistrict?.district === d.district;
              const resolutionRate = Math.round((d.resolved_count / (d.count || 1)) * 100);

              return (
                <button
                  key={d.district}
                  onClick={() => handleSelect(d)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? "bg-white/20 border-sky-400 shadow-lg shadow-sky-500/20 scale-105"
                      : "bg-white/10 border-white/10 hover:bg-white/15"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-sky-300 truncate">{d.district}</span>
                    <span className={`w-2 h-2 rounded-full ${resolutionRate > 80 ? "bg-emerald-400" : "bg-amber-400"}`} />
                  </div>
                  <p className="text-lg font-black text-white">{d.count}</p>
                  <p className="text-[10px] text-slate-300 mt-0.5">{resolutionRate}% resolved</p>
                </button>
              );
            })}
          </div>

          {/* Bottom Map Controls */}
          <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-300 pt-4 border-t border-white/10">
            <span className="flex items-center space-x-1">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              <span>Compliant with Digital Personal Data Protection (DPDP) principles</span>
            </span>
            <span className="hidden sm:inline">Active Nodes: {districts.length} Major Municipalities</span>
          </div>
        </div>

        {/* Selected District Details Card */}
        {selectedDistrict && (
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 text-xs text-bharat-royal font-bold uppercase tracking-wider mb-1">
                <MapPin className="w-4 h-4 text-bharat-saffron" />
                <span>{selectedDistrict.district} Cluster</span>
              </div>
              <h4 className="text-xl font-extrabold text-slate-900 mt-1">
                {selectedDistrict.district}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Coordinates: {selectedDistrict.latitude.toFixed(2)}°N, {selectedDistrict.longitude.toFixed(2)}°E
              </p>

              <div className="mt-5 space-y-3">
                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-semibold text-slate-700">Total Grievances</span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">{selectedDistrict.count}</span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-slate-700">Resolved Cases</span>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">{selectedDistrict.resolved_count}</span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-semibold text-slate-700">Active Queue</span>
                  </div>
                  <span className="text-sm font-extrabold text-amber-700">{selectedDistrict.pending_count}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-5">
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-600">Resolution Rate</span>
                  <span className="font-bold text-emerald-700">
                    {Math.round((selectedDistrict.resolved_count / (selectedDistrict.count || 1)) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.round((selectedDistrict.resolved_count / (selectedDistrict.count || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 text-center mt-4">
              Data auto-refreshed from municipal district hubs
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
