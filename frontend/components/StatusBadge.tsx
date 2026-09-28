import React from "react";
import { getStatusColor } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "" }) => {
  const { t } = useLanguage();
  const color = getStatusColor(status);
  const statusKey = `status_${status.toLowerCase()}`;
  const label = t(statusKey) || status.replace("_", " ");

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${color.bg} ${color.text} ${color.border} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-75" />
      {label}
    </span>
  );
};
