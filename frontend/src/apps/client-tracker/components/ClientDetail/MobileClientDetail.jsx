import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  Mail,
  MessageSquarePlus,
  Activity,
  FolderTree,
  Files,
  ShieldCheck,
  ChevronRight,
  CreditCard,
  Briefcase,
  Calendar,
  Edit3,
  Trash2,
  X,
} from "lucide-react";
import {
  toTitleCase,
  formatAUM,
  TIER_STYLES,
  getChannelMeta,
} from "../Home/homeUtils";
import ClientDocumentManager from "./ClientDocumentManager";

const MobileClientDetail = ({
  client,
  familyMembers,
  familyHead,
  children,
  totalFamilyAum,
  clientShare,
  combinedInteractions,
  auditScope,
  setAuditScope,
  filterDate,
  setFilterDate,
  onOpenInteraction,
  onEditInteraction,
  onDeleteInteraction,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [mobileTab, setMobileTab] = useState("logs");
  const [channelFilter, setChannelFilter] = useState("All");

  const filteredLogs = React.useMemo(() => {
    let list = combinedInteractions || [];
    if (channelFilter !== "All") {
      list = list.filter((l) => l.type === channelFilter);
    }
    if (filterDate) {
      list = list.filter((log) => {
        const d = new Date(log.date || log.createdAt);
        return (
          d.getMonth() === filterDate.getMonth() &&
          d.getFullYear() === filterDate.getFullYear()
        );
      });
    }
    return list;
  }, [combinedInteractions, channelFilter, filterDate]);

  const tierStyle = TIER_STYLES[client.category] || TIER_STYLES.Silver;
  const displayName = toTitleCase(client.name) || "Client Portfolio";

  const rawPhone = client.contactDetails?.phoneNo;
  const cleanDigits =
    rawPhone && rawPhone !== "N/A" ? rawPhone.replace(/\D/g, "") : "";
  const hasValidPhone = cleanDigits.length >= 10;
  const whatsappNumber =
    cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  const rawEmail = client.contactDetails?.email;
  const hasValidEmail = Boolean(rawEmail && rawEmail !== "N/A");

  const tabs = [
    {
      id: "logs",
      label: "Logs",
      count: combinedInteractions.length,
      icon: Activity,
    },
    {
      id: "family",
      label: "Family",
      count: familyMembers.length || 1,
      icon: FolderTree,
    },
    {
      id: "docs",
      label: "Docs",
      count: null,
      icon: Files,
    },
    {
      id: "info",
      label: "Info",
      count: null,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="lg:hidden min-h-[calc(100dvh-4rem)] pb-[calc(7.5rem+env(safe-area-inset-bottom))] bg-white dark:bg-[#0D1017]">
      {/* Top Profile Bar */}
      <div className="px-4 pt-3.5 pb-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-9 h-9 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] flex items-center justify-center text-slate-700 dark:text-slate-200 active:scale-95 transition-transform touch-manipulation cursor-pointer shrink-0"
        >
          <ArrowLeft size={16} strokeWidth={2.2} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {displayName}
            </h1>
            <span
              className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${tierStyle.avatar}`}
            >
              {client.category || "Silver"}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
            {client.pan || "No PAN"} ·{" "}
            {client.riskTier || client.riskProfile || "Moderate"} Risk
          </p>
        </div>
      </div>

      <div className="px-4 pt-2 space-y-4">
        {/* Hero Portfolio Card */}
        <div className="bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] rounded-xl p-4 space-y-3.5 shadow-2xs select-none">
          <div className="grid grid-cols-2 gap-3 divide-x divide-slate-200/80 dark:divide-white/[0.08]">
            <div className="pr-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Account AUM
              </span>
              <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5 block">
                {formatAUM(client.aum)}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums block mt-0.5">
                ₹{(client.aum || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="pl-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 block">
                Family Total
              </span>
              <span className="text-xl font-bold tabular-nums text-sky-700 dark:text-sky-400 mt-0.5 block">
                {formatAUM(totalFamilyAum)}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums block mt-0.5">
                {clientShare}% share · {familyMembers.length || 1}{" "}
                {familyMembers.length === 1 ? "member" : "members"}
              </span>
            </div>
          </div>

          {/* Quick Contact Row */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.08]">
            <a
              href={hasValidPhone ? `tel:${cleanDigits}` : undefined}
              onClick={(e) => !hasValidPhone && e.preventDefault()}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform ${
                hasValidPhone
                  ? "bg-white dark:bg-[#1B2230] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100"
                  : "bg-slate-100/70 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 pointer-events-none"
              }`}
            >
              <Phone size={13} />
              <span>Call</span>
            </a>

            <a
              href={
                hasValidPhone ? `https://wa.me/${whatsappNumber}` : undefined
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => !hasValidPhone && e.preventDefault()}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform ${
                hasValidPhone
                  ? "bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-100/70 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 pointer-events-none"
              }`}
            >
              <MessageCircle size={13} />
              <span>WhatsApp</span>
            </a>

            <a
              href={hasValidEmail ? `mailto:${rawEmail}` : undefined}
              onClick={(e) => !hasValidEmail && e.preventDefault()}
              className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform ${
                hasValidEmail
                  ? "bg-white dark:bg-[#1B2230] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100"
                  : "bg-slate-100/70 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 pointer-events-none"
              }`}
            >
              <Mail size={13} />
              <span>Email</span>
            </a>
          </div>
        </div>

        {/* Sticky 4-Tab Switcher */}
        <div className="sticky top-16 sm:top-[68px] z-20 -mx-4 px-4 py-2 bg-white/95 dark:bg-[#0D1017]/95 backdrop-blur-md select-none">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08]">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = mobileTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobileTab(t.id)}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all touch-manipulation active:scale-95 cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-white/[0.1]"
                      : "text-slate-500 dark:text-slate-400 border border-transparent"
                  }`}
                >
                  <Icon
                    size={15}
                    strokeWidth={isActive ? 2.3 : 1.9}
                    className={
                      isActive
                        ? "text-sky-700 dark:text-sky-400"
                        : "text-slate-400"
                    }
                  />
                  <span className="text-[10px] font-semibold mt-1 leading-none">
                    {t.label}
                  </span>
                  {t.count !== null && (
                    <span
                      className={`text-[9px] tabular-nums mt-0.5 leading-none ${
                        isActive
                          ? "text-sky-700 dark:text-sky-400 font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div>
          {mobileTab === "logs" && (
            <div className="space-y-3">
              {/* Compact Scope + Channel Filter Row */}
              <div className="flex items-center justify-between gap-2">
                {familyMembers.length > 1 ? (
                  <div className="inline-flex p-0.5 bg-slate-100 dark:bg-[#121620] rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setAuditScope("family")}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all touch-manipulation cursor-pointer ${
                        auditScope === "family"
                          ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-400 shadow-2xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      All Family
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuditScope("client")}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all touch-manipulation cursor-pointer ${
                        auditScope === "client"
                          ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-400 shadow-2xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      This Client
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {filteredLogs.length}{" "}
                    {filteredLogs.length === 1 ? "Log" : "Logs"}
                  </span>
                )}

                {filterDate && (
                  <button
                    type="button"
                    onClick={() => setFilterDate(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-semibold touch-manipulation active:scale-95 cursor-pointer"
                  >
                    <Calendar size={12} />
                    <span>
                      {filterDate.toLocaleString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Channel Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {["All", "In-Person", "Call", "WhatsApp", "Email"].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannelFilter(ch)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                      channelFilter === ch
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950"
                        : "bg-[#F6F8FA] dark:bg-[#121620] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              {/* Native Inset Log Cards */}
              {filteredLogs.length === 0 ? (
                <div className="py-10 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    No interaction logs found
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Tap the + button below to record a call or meeting.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
                  {filteredLogs.map((log) => {
                    const channel = getChannelMeta(log.type);
                    const logDate = new Date(log.date || log.createdAt);
                    const dateStr = logDate.toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });
                    const timeStr = logDate.toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div key={log._id || log.id} className="py-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${channel.nodeCls}`}
                            >
                              {channel.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 dark:text-white">
                                <span>{log.type || "Interaction"}</span>
                                <span className="text-slate-300 dark:text-slate-600">
                                  ·
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 font-medium tabular-nums truncate">
                                  {dateStr}, {timeStr}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditInteraction(log)}
                              aria-label="Edit log"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-sky-600 active:bg-slate-100 dark:active:bg-white/[0.08] touch-manipulation cursor-pointer"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onDeleteInteraction(log._id || log.id)
                              }
                              aria-label="Delete log"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 active:bg-rose-50 dark:active:bg-rose-500/15 touch-manipulation cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {!log.isCurrentClient && log.memberName && (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/25 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                            {toTitleCase(log.memberName)}
                          </span>
                        )}

                        {log.summary && (
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            {log.summary}
                          </p>
                        )}

                        {(log.discussionPoints?.length > 0 ||
                          log.followUpDate) && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                            {log.discussionPoints?.map((pt) => (
                              <span
                                key={pt}
                                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-[10px] font-semibold text-slate-600 dark:text-slate-300"
                              >
                                {pt}
                              </span>
                            ))}
                            {log.followUpDate && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 text-[10px] font-semibold text-amber-800 dark:text-amber-300 tabular-nums">
                                <Calendar size={10} />
                                Follow-up:{" "}
                                {new Date(
                                  log.followUpDate
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                })}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {mobileTab === "family" && (
            <div className="space-y-3">
              <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
                {familyHead && (
                  <div
                    onClick={() =>
                      familyHead._id !== client._id &&
                      navigate(`/client/${familyHead._id}`)
                    }
                    className="flex items-center justify-between gap-3 py-3.5 touch-manipulation active:bg-slate-50 dark:active:bg-white/[0.04] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center text-xs font-bold shrink-0">
                        H
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                            {toTitleCase(familyHead.name)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                            Head
                          </span>
                          {familyHead._id === client._id && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-600 text-white">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums block mt-0.5">
                          {familyHead.pan || "No PAN"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <span className="text-[13px] font-bold tabular-nums text-sky-700 dark:text-sky-400 block">
                          {formatAUM(familyHead.aum)}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {(
                            ((familyHead.aum || 0) / (totalFamilyAum || 1)) *
                            100
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                      {familyHead._id !== client._id && (
                        <ChevronRight size={15} className="text-slate-400" />
                      )}
                    </div>
                  </div>
                )}

                {children.map((child) => (
                  <div
                    key={child._id}
                    onClick={() =>
                      child._id !== client._id &&
                      navigate(`/client/${child._id}`)
                    }
                    className="flex items-center justify-between gap-3 py-3.5 touch-manipulation active:bg-slate-50 dark:active:bg-white/[0.04] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                          {toTitleCase(child.name)}
                        </span>
                        {child._id === client._id && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-600 text-white">
                            Current
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums block mt-0.5">
                        {child.pan || "No PAN"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatAUM(child.aum)}
                      </span>
                      {child._id !== client._id && (
                        <ChevronRight size={15} className="text-slate-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mobileTab === "docs" && (
            <ClientDocumentManager client={client} onRefresh={onRefresh} />
          )}

          {mobileTab === "info" && (
            <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-4 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
              <div className="py-3.5 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <CreditCard size={14} className="text-sky-600 dark:text-sky-400" />
                  PAN Number
                </span>
                <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white uppercase">
                  {client.pan || "Not Available"}
                </span>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Briefcase size={14} className="text-sky-600 dark:text-sky-400" />
                  Risk Profile
                </span>
                <span
                  className={`text-xs font-bold ${
                    client.riskProfile === "Aggressive"
                      ? "text-rose-500"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  {client.riskTier || client.riskProfile || "Moderate"}
                </span>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                  <Phone size={14} className="text-sky-600 dark:text-sky-400" />
                  Phone
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white truncate">
                  {client.contactDetails?.phoneNo || "Not Available"}
                </span>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                  <Mail size={14} className="text-sky-600 dark:text-sky-400" />
                  Email
                </span>
                <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {client.contactDetails?.email || "Not Available"}
                </span>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-sky-600 dark:text-sky-400" />
                  Record ID
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  #{client._id?.slice(-6).toUpperCase() || "RECORD"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Right Log Interaction FAB */}
      <button
        type="button"
        onClick={onOpenInteraction}
        aria-label="Log interaction"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 rounded-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] flex items-center justify-center active:scale-90 transition-transform touch-manipulation cursor-pointer"
      >
        <MessageSquarePlus size={20} strokeWidth={2.3} />
      </button>
    </div>
  );
};

export default MobileClientDetail;
