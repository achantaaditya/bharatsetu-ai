import React from "react";

interface LoadingSkeletonProps {
  rows?: number;
  count?: number;
  variant?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ rows = 4, count }) => {
  const displayCount = count !== undefined ? count : rows;
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-slate-200 rounded-xl w-1/3 mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="h-24 bg-slate-200 rounded-2xl" />
        <div className="h-24 bg-slate-200 rounded-2xl" />
        <div className="h-24 bg-slate-200 rounded-2xl" />
      </div>
      {Array.from({ length: displayCount }).map((_, i) => (
        <div key={i} className="h-28 bg-slate-200 rounded-2xl" />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
