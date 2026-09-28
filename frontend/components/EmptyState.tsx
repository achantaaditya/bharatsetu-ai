import React from "react";
import Link from "next/link";
import { FolderSearch, Plus, Bell } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  actionHref,
  actionLabel,
  onAction,
  icon
}) => {
  const displayBtnText = actionText || actionLabel;

  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center flex flex-col items-center justify-center my-6">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
        {icon === "bell" ? <Bell className="w-6 h-6" /> : <FolderSearch className="w-6 h-6" />}
      </div>
      <h4 className="text-base font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-5">{description}</p>
      {displayBtnText && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-bharat-navy hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{displayBtnText}</span>
        </Link>
      )}
      {displayBtnText && onAction && !actionHref && (
        <button
          onClick={onAction}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-bharat-navy hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{displayBtnText}</span>
        </button>
      )}
    </div>
  );
};

export default EmptyState;
