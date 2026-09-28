import React from "react";
import { getPriorityColor } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

interface PriorityBadgeProps {
  priority: string;
  className?: string;
  showExplanation?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className = "" }) => {
  const { t } = useLanguage();
  const color = getPriorityColor(priority);
  const prioKey = `priority_${priority.toLowerCase()}`;
  const label = t(prioKey) || priority;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${color.bg} ${color.text} ${color.border} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${color.dot} animate-pulse`} />
      {label} Priority
    </span>
  );
};
