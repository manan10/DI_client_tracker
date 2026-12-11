import React from "react";
import {
  ArrowUpRight,
  Clock,
  User,
  Phone,
  MessageSquare,
  Mail,
} from "lucide-react";

export const toTitleCase = (str) =>
  str
    ? str
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "";

export const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export const formatAUM = (value) => {
  if (!value || value <= 0) return "₹0";
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};

export const TIER_STYLES = {
  Diamond: {
    hex: "#0284c7",
    bar: "bg-sky-600 dark:bg-sky-400",
    avatar:
      "border-sky-200/90 bg-sky-50/70 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
  },
  Gold: {
    hex: "#d97706",
    bar: "bg-amber-500",
    avatar:
      "border-amber-200/90 bg-amber-50/70 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  },
  Silver: {
    hex: "#64748b",
    bar: "bg-slate-400",
    avatar:
      "border-slate-200 bg-slate-100/80 text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-200",
  },
  Bronze: {
    hex: "#ea580c",
    bar: "bg-orange-500",
    avatar:
      "border-orange-200/90 bg-orange-50/70 text-orange-900 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-200",
  },
};

export const getSubmissionStatusMeta = (status) => {
  const normalized = (status || "ACTIVE").toUpperCase();
  if (normalized === "SETTLED" || normalized === "COMPLETED") {
    return {
      label: normalized,
      dot: "bg-emerald-500",
      badge:
        "border-emerald-200/90 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    };
  }
  if (normalized === "DRAFT" || normalized === "PENDING") {
    return {
      label: normalized,
      dot: "bg-amber-500",
      badge:
        "border-amber-200/90 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300",
    };
  }
  return {
    label: normalized,
    dot: "bg-sky-500",
    badge:
      "border-sky-200/80 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300",
  };
};

export const getChannelMeta = (type) => {
  switch (type) {
    case "In-Person":
      return {
        icon: <User size={11} strokeWidth={2.1} />,
        nodeCls:
          "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
      };
    case "Call":
      return {
        icon: <Phone size={11} strokeWidth={2.1} />,
        nodeCls:
          "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
      };
    case "WhatsApp":
      return {
        icon: <MessageSquare size={11} strokeWidth={2.1} />,
        nodeCls:
          "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
      };
    case "Email":
      return {
        icon: <Mail size={11} strokeWidth={2.1} />,
        nodeCls:
          "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
      };
    default:
      return {
        icon: <Clock size={11} strokeWidth={2.1} />,
        nodeCls:
          "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
      };
  }
};

export const getFollowUpDateMeta = (dateStr) => {
  if (!dateStr) return { label: "Scheduled", tone: "neutral" };
  const target = new Date(dateStr);
  const now = new Date();
  const targetDay = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (targetDay < today) {
    return {
      label: `Overdue · ${target.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      })}`,
      tone: "overdue",
    };
  }
  if (targetDay.getTime() === today.getTime()) {
    return { label: "Due Today", tone: "today" };
  }
  return {
    label: target.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    }),
    tone: "upcoming",
  };
};

export const getTaskStatusMeta = (status) => {
  switch (status) {
    case "IN_PROGRESS":
      return {
        label: "In Progress",
        dot: "bg-sky-500",
        pill: "border-sky-200/80 bg-sky-50/70 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300",
      };
    case "PENDING_CLIENT":
      return {
        label: "Pending Client",
        dot: "bg-amber-500",
        pill: "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
      };
    default:
      return {
        label: "Backlog",
        dot: "bg-slate-400",
        pill: "border-slate-200 bg-slate-100/70 text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-300",
      };
  }
};

export const SectionHeader = ({ title, meta, actionLabel, onAction }) => (
  <div className="flex items-baseline justify-between gap-3 pb-2.5 border-b border-slate-200/90 dark:border-white/[0.08]">
    <div className="flex items-baseline gap-2.5 min-w-0">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.11em] text-slate-900 dark:text-white truncate">
        {title}
      </h2>
      {meta && (
        <span className="font-mono text-[11px] text-slate-400 shrink-0">
          {meta}
        </span>
      )}
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:underline shrink-0 cursor-pointer"
      >
        <span>{actionLabel}</span>
        <ArrowUpRight size={12} />
      </button>
    )}
  </div>
);