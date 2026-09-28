import React from "react";
import { 
  LucideIcon, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  CheckCircle2, 
  Clock, 
  Award, 
  FolderSearch, 
  AlertCircle 
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon | string;
  color?: "blue" | "amber" | "emerald" | "purple" | "rose" | "navy" | "green" | "saffron" | string;
  trend?: string;
  change?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color = "blue",
  trend,
  change
}) => {
  const colorMap: Record<string, { bg: string; text: string; iconBg: string }> = {
    blue: { bg: "bg-blue-50", text: "text-bharat-royal", iconBg: "bg-blue-100/70" },
    navy: { bg: "bg-blue-50", text: "text-bharat-navy", iconBg: "bg-blue-100/70" },
    amber: { bg: "bg-amber-50", text: "text-amber-700", iconBg: "bg-amber-100/70" },
    saffron: { bg: "bg-amber-50", text: "text-bharat-saffron", iconBg: "bg-amber-100/70" },
    emerald: { bg: "bg-emerald-50", text: "text-emerald-700", iconBg: "bg-emerald-100/70" },
    green: { bg: "bg-emerald-50", text: "text-emerald-700", iconBg: "bg-emerald-100/70" },
    purple: { bg: "bg-purple-50", text: "text-purple-700", iconBg: "bg-purple-100/70" },
    rose: { bg: "bg-rose-50", text: "text-rose-700", iconBg: "bg-rose-100/70" }
  };

  const c = colorMap[color] || colorMap.blue;

  const renderIcon = () => {
    if (typeof icon === "function") {
      const IconComponent = icon as LucideIcon;
      return <IconComponent className="w-5 h-5" />;
    }
    if (icon === "users") return <Users className="w-5 h-5" />;
    if (icon === "check-circle") return <CheckCircle2 className="w-5 h-5" />;
    if (icon === "clock") return <Clock className="w-5 h-5" />;
    if (icon === "award") return <Award className="w-5 h-5" />;
    if (icon === "alert-circle") return <AlertCircle className="w-5 h-5" />;
    return <TrendingUp className="w-5 h-5" />;
  };

  const displayTrend = trend || change;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{value}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl ${c.iconBg} ${c.text} flex items-center justify-center shrink-0`}>
          {renderIcon()}
        </div>
      </div>
      {displayTrend && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center text-[11px] font-semibold text-emerald-600">
          <span>{displayTrend}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
