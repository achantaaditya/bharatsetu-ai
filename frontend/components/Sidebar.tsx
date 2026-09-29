"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  FileQuestion,
  FilePlus,
  Compass,
  GraduationCap,
  Sprout,
  HeartPulse,
  Landmark,
  Leaf,
  Bell,
  User as UserIcon,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Users,
  Building2,
  BarChart3,
  FileText
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";

interface NavItem {
  label: string;
  href: string;
  icon: any;
  highlight?: boolean;
}

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();

  const role = user?.role || "CITIZEN";

  const citizenNav: NavItem[] = [
    { label: t("nav_dashboard"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("nav_assistant"), href: "/assistant", icon: Sparkles, highlight: true },
    { label: t("nav_complaints"), href: "/complaints", icon: FileQuestion },
    { label: t("btn_report_issue"), href: "/complaints/new", icon: FilePlus },
    { label: t("nav_services"), href: "/services", icon: Compass },
    { label: t("nav_education"), href: "/education", icon: GraduationCap },
    { label: t("nav_agriculture"), href: "/agriculture", icon: Sprout },
    { label: t("nav_healthcare"), href: "/healthcare", icon: HeartPulse },
    { label: t("nav_finance"), href: "/financial-inclusion", icon: Landmark },
    { label: t("nav_sustainability"), href: "/sustainability", icon: Leaf },
    { label: t("nav_notifications"), href: "/notifications", icon: Bell },
    { label: t("nav_profile"), href: "/profile", icon: UserIcon }
  ];

  const officerNav: NavItem[] = [
    { label: "Officer Console", href: "/officer/dashboard", icon: LayoutDashboard },
    { label: "Assigned Grievances", href: "/officer/complaints", icon: Clock },
    { label: "Public Grievances", href: "/complaints", icon: FileQuestion },
    { label: "Service Directory", href: "/services", icon: Compass },
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "My Profile", href: "/profile", icon: UserIcon }
  ];

  const adminNav: NavItem[] = [
    { label: "Analytics Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { label: "Citizen Management", href: "/admin/users", icon: Users },
    { label: "Grievances Overview", href: "/admin/complaints", icon: FileQuestion },
    { label: "Services & Schemes", href: "/admin/services", icon: Compass },
    { label: "Departments", href: "/admin/departments", icon: Building2 },
    { label: "Geographic Trends", href: "/admin/analytics", icon: Landmark },
    { label: "System Audit Logs", href: "/admin/dashboard#audit", icon: ShieldCheck }
  ];

  const navItems = role === "OFFICER" ? officerNav : role === "ADMIN" || role === "SUPER_ADMIN" ? adminNav : citizenNav;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0 min-h-[calc(100vh-65px)]">
      {/* Role Indicator Banner */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center space-x-2">
          <div className={`w-2.5 h-2.5 rounded-full ${
            role === "OFFICER" ? "bg-amber-500" : role.includes("ADMIN") ? "bg-purple-600" : "bg-emerald-500"
          }`} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {role.replace("_", " ")} WORKSPACE
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1 truncate">
          {user?.full_name || "Authenticated Citizen"} {user?.profile?.district ? `• ${user.profile.district}` : ""}
        </p>
      </div>

      {/* Nav List */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? "bg-bharat-blue text-white shadow-xs"
                  : item.highlight
                  ? "text-bharat-royal bg-blue-50/80 hover:bg-blue-100/70"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : item.highlight ? "text-bharat-saffron" : "text-slate-500"}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info Box */}
      <div className="p-3 m-3 bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100/60 rounded-xl text-center">
        <p className="text-[11px] font-bold text-bharat-blue">Viksit Bharat 2047</p>
        <p className="text-[10px] text-slate-500 mt-0.5">Empowering Citizen-Centric Digital Public Infrastructure</p>
      </div>
    </aside>
  );
};
