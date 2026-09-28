import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string): string {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return dateString;
  }
}

export function getStatusColor(status?: string): { bg: string; text: string; border: string } {
  switch (status?.toUpperCase()) {
    case "SUBMITTED":
      return { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" };
    case "ACKNOWLEDGED":
      return { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" };
    case "ASSIGNED":
      return { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" };
    case "IN_PROGRESS":
      return { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" };
    case "WAITING_FOR_INFORMATION":
      return { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" };
    case "RESOLVED":
      return { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" };
    case "CLOSED":
      return { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-300" };
    case "REOPENED":
      return { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" };
    default:
      return { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200" };
  }
}

export function getPriorityColor(priority?: string): { bg: string; text: string; border: string; dot: string } {
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-600" };
    case "HIGH":
      return { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-600" };
    case "MEDIUM":
      return { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" };
    case "LOW":
      return { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" };
    default:
      return { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", dot: "bg-gray-400" };
  }
}
