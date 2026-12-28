import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Activity,
  Files,
  ChevronRight,
  Phone,
  Mail,
  CreditCard,
  Briefcase,
  ArrowUpRight,
  ShieldAlert,
  FolderTree,
  IndianRupee,
  Sparkles,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { useApi } from "../../../shared/hooks/useApi";
import WorkspaceShell from "../../../shared/components/WorkspaceShell";
import InteractionModal from "../components/Shared/InteractionModal";
import ConfirmationModal from "../components/ClientDetail/ConfirmationModal";
import ClientDocumentManager from "../components/ClientDetail/ClientDocumentManager";
import ClientProfileHeader from "../components/ClientDetail/ClientProfileHeader";
import AuditTrail from "../components/ClientDetail/AuditTrail";
import MobileClientDetail from "../components/ClientDetail/MobileClientDetail";

// Enterprise Tier Badging with clean, vivid styling
const TierBadge = ({ category }) => {
  const styles = {
    Diamond:
      "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30 ring-1 ring-cyan-500/20",
    Gold: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30 ring-1 ring-amber-500/20",
    Silver:
      "bg-slate-200/80 text-slate-800 dark:bg-white/[0.06] dark:text-zinc-200 border-slate-300 dark:border-white/[0.12] ring-1 ring-slate-400/20",
    Bronze:
      "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30 ring-1 ring-orange-500/20",
  };
  const activeStyle = styles[category] || styles.Silver;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border shadow-xs transition-transform duration-200 hover:scale-105 ${activeStyle}`}
    >
      <Sparkles className="size-3.5 shrink-0" />
      {category || "Silver"}
    </span>
  );
};

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { request } = useApi();

  // Core States
  const [client, setClient] = useState(null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("interactions");
  const [auditScope, setAuditScope] = useState("family");

  // Interaction/Modal States
  const [isInteractionModalOpen, setIsInteractionModalOpen] = useState(false);
  const [editingInteraction, setEditingInteraction] = useState(null);
  const [filterDate, setFilterDate] = useState(null);

  // Custom Deletion States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [interactionToDelete, setInteractionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /**
   * Ensure family interactions are fetched cleanly
   */
  const loadFamilyData = useCallback(
    async (clientData, isMounted = { current: true }) => {
      const validFamId = clientData?.familyId?.trim();

      if (
        validFamId &&
        validFamId !== "" &&
        validFamId !== "undefined" &&
        validFamId !== "null"
      ) {
        try {
          const familyRes = await request(
            `/clients?familyId=${encodeURIComponent(validFamId)}`
          );
          if (!isMounted.current) return;

          let membersList =
            familyRes?.data ||
            familyRes?.clients ||
            (Array.isArray(familyRes) ? familyRes : []);
          membersList = membersList.filter(
            (m) => m?.familyId?.trim() === validFamId
          );

          // Explicitly fetch full profiles for members if interaction logs are not populated
          const needsFullFetch = membersList.some(
            (m) => !m.interactions || !Array.isArray(m.interactions)
          );

          if (needsFullFetch) {
            const fullMembersData = await Promise.all(
              membersList.map((m) => request(`/clients/${m._id || m.id}`))
            );
            membersList = fullMembersData
              .map((res) => res?.data || res)
              .filter(Boolean);
          }

          if (!membersList.some((m) => m._id === clientData._id)) {
            membersList.push(clientData);
          } else {
            membersList = membersList.map((m) =>
              m._id === clientData._id ? clientData : m
            );
          }

          setFamilyMembers(membersList);
        } catch (err) {
          console.error("Family fetch failed, defaulting to solo", err);
          if (isMounted.current) setFamilyMembers([clientData]);
        }
      } else {
        if (isMounted.current) setFamilyMembers([clientData]);
      }
    },
    [request]
  );

  const refreshClientData = useCallback(async () => {
    try {
      const res = await request(`/clients/${id}`);
      const clientData = res?.data || res || null;
      setClient(clientData);

      if (clientData) {
        await loadFamilyData(clientData);
      }
    } catch (err) {
      console.error("Failed to refresh client profile", err);
    }
  }, [id, request, loadFamilyData]);

  useEffect(() => {
    const isMounted = { current: true };

    setClient(null);
    setFamilyMembers([]);

    const initLoad = async () => {
      try {
        const res = await request(`/clients/${id}`);
        const clientData = res?.data || res || null;
        if (!isMounted.current) return;
        setClient(clientData);
        if (clientData) await loadFamilyData(clientData, isMounted);
      } catch (err) {
        if (isMounted.current)
          console.error("Initial profile load failed", err);
      }
    };

    initLoad();
    return () => {
      isMounted.current = false;
    };
  }, [id, request, loadFamilyData]);

  /**
   * Calculated Family Aggregates & Tree Structure
   */
  const totalFamilyAum = useMemo(() => {
    if (!familyMembers.length) return client?.aum || 0;
    return familyMembers.reduce((sum, member) => sum + (member.aum || 0), 0);
  }, [familyMembers, client]);

  const { familyHead, children } = useMemo(() => {
    if (!familyMembers.length) return { familyHead: client, children: [] };

    let head = familyMembers.find((m) => m.isFamilyHead);
    if (!head) {
      const sorted = [...familyMembers].sort(
        (a, b) => (b.aum || 0) - (a.aum || 0)
      );
      head = sorted[0];
    }

    const kids = familyMembers.filter((m) => m._id !== head?._id);
    return { familyHead: head, children: kids };
  }, [familyMembers, client]);

  /**
   * Cross-Family Interaction Merger
   */
  const combinedInteractions = useMemo(() => {
    if (auditScope === "client" || familyMembers.length <= 1) {
      return (client?.interactions || [])
        .map((i) => ({
          ...i,
          memberName: client?.name,
          isCurrentClient: true,
        }))
        .sort(
          (a, b) =>
            new Date(b.date || b.createdAt || 0) -
            new Date(a.date || a.createdAt || 0)
        );
    }

    const allLogs = [];
    const processedIds = new Set();

    familyMembers.forEach((member) => {
      if (member.interactions && Array.isArray(member.interactions)) {
        member.interactions.forEach((log) => {
          const logId = log._id || log.id || Math.random();
          if (!processedIds.has(logId)) {
            processedIds.add(logId);
            allLogs.push({
              ...log,
              memberName: member.name,
              memberId: member._id,
              isCurrentClient: member._id === client?._id,
            });
          }
        });
      }
    });

    return allLogs.sort(
      (a, b) =>
        new Date(b.date || b.createdAt || 0) -
        new Date(a.date || a.createdAt || 0)
    );
  }, [auditScope, familyMembers, client]);

  const initiateDelete = (interactionId) => {
    setInteractionToDelete(interactionId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!interactionToDelete) return;
    setIsDeleting(true);
    try {
      const res = await request(
        `/interactions/${interactionToDelete}`,
        "DELETE"
      );
      if (res?.success || res?.status === 200) {
        await refreshClientData();
        setIsDeleteModalOpen(false);
        setInteractionToDelete(null);
      }
    } catch (err) {
      console.error("Deletion failed", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const clientShare =
    totalFamilyAum > 0
      ? (((client?.aum || 0) / totalFamilyAum) * 100).toFixed(1)
      : "100.0";

  if (!client) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 transition-colors duration-300">
        <div className="h-[calc(100vh-80px)] flex flex-col items-center justify-center gap-4">
          <div className="relative flex items-center justify-center">
            <div className="size-16 rounded-full border-4 border-sky-500/20 border-t-sky-500 animate-spin" />
            <ShieldAlert className="size-6 text-sky-500 absolute animate-pulse" />
          </div>
          <div className="animate-pulse text-xs font-semibold uppercase tracking-[0.25em] text-slate-400 dark:text-zinc-500">
            Loading Client Portfolio...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="client-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .client-detail-root,
        .client-detail-root *,
        .sora-font {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .client-detail-root .font-mono,
        .client-detail-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      {/* MOBILE-FIRST STANDALONE CLIENT DETAIL (< lg) */}
      <MobileClientDetail
        client={client}
        familyMembers={familyMembers}
        familyHead={familyHead}
        children={children}
        totalFamilyAum={totalFamilyAum}
        clientShare={clientShare}
        combinedInteractions={combinedInteractions}
        auditScope={auditScope}
        setAuditScope={setAuditScope}
        filterDate={filterDate}
        setFilterDate={setFilterDate}
        onOpenInteraction={() => setIsInteractionModalOpen(true)}
        onEditInteraction={(log) => {
          setEditingInteraction(log);
          setIsInteractionModalOpen(true);
        }}
        onDeleteInteraction={initiateDelete}
        onRefresh={refreshClientData}
      />

      {/* DESKTOP WORKSPACE (>= lg) */}
      <div className="hidden lg:block">
        <WorkspaceShell
          navbar={null}
          customHeader={<ClientProfileHeader client={client} />}
          mainClassName="w-full max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 -mt-4 relative z-20 pb-28"
        >
        {/* UNIFIED PAGE SURFACE CONTAINER */}
        <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] rounded-lg shadow-lg shadow-slate-900/5 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] overflow-hidden">
          {/* ======================================================== */}
          {/* SECTION 1: TOP HERO OVERVIEW BAR WITH AMBIENT GRADIENTS   */}
          {/* ======================================================== */}
          <div className="relative p-6 sm:p-8 lg:p-10 border-b border-slate-200 dark:border-white/[0.08] overflow-hidden bg-gradient-to-r from-sky-500/[0.05] via-sky-500/[0.02] to-transparent dark:from-white/[0.025] dark:via-transparent dark:to-transparent">
            {/* Subtle Ambient Glows */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-500/10 dark:bg-sky-500/10 blur-[90px] pointer-events-none rounded-full" />
            <div className="absolute -bottom-20 right-0 w-80 h-80 bg-sky-500/10 dark:bg-sky-500/10 blur-[80px] pointer-events-none rounded-full" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Financial Key Figures */}
              <div className="flex flex-wrap items-center gap-6 sm:gap-12">
                {/* Account AUM */}
                <div className="flex flex-col group">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="size-6 rounded-md bg-sky-500/10 dark:bg-white/[0.04] text-sky-600 dark:text-zinc-300 flex items-center justify-center shrink-0 border border-sky-500/20 dark:border-white/[0.08]">
                      <IndianRupee className="size-3.5" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                      Account Investment
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-zinc-100 font-mono tracking-tight group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      ₹{client.aum?.toLocaleString("en-IN") || 0}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-400 mt-1">
                    Direct Account Balance
                  </span>
                </div>

                <div className="hidden sm:block h-14 w-px bg-slate-200 dark:bg-white/[0.08]" />

                {/* Total Family Wealth */}
                <div className="flex flex-col group">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="size-6 rounded-md bg-sky-500/15 dark:bg-white/[0.04] text-sky-600 dark:text-zinc-300 flex items-center justify-center shrink-0 border border-sky-500/30 dark:border-white/[0.08]">
                      <TrendingUp className="size-3.5" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                      Family Portfolio
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold text-sky-600 dark:text-sky-400 font-mono tracking-tight">
                      ₹{totalFamilyAum.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] font-mono font-semibold text-sky-600 dark:text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded-md border border-sky-500/20">
                      {clientShare}% Share
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-400">
                      across {familyMembers.length || 1}{" "}
                      {familyMembers.length === 1 ? "member" : "members"}
                    </span>
                  </div>
                </div>

                <div className="hidden sm:block h-14 w-px bg-slate-200 dark:bg-white/[0.08]" />

                {/* Client Category */}
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 mb-2">
                    Tier Classification
                  </span>
                  <div>
                    <TierBadge category={client.category} />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-400 mt-1.5">
                    Risk:{" "}
                    <span
                      className={
                        client.riskProfile === "Aggressive"
                          ? "text-rose-500 font-bold"
                          : "text-slate-700 dark:text-zinc-300 font-bold"
                      }
                    >
                      {client.riskTier || client.riskProfile || "Moderate"}
                    </span>
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsInteractionModalOpen(true)}
                  className="px-5 py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg shadow-sky-600/20 hover:shadow-sky-600/35 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5 cursor-pointer select-none"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  <span>Log Interaction</span>
                </button>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION 2: CLIENT DETAILS & FAMILY TREE STRIP            */}
          {/* ======================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200 dark:border-white/[0.08]">
            {/* Left Column: Key Parameters */}
            <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.025]">
              <div className="flex items-center justify-between mb-5">
                <h3 className="sora-font text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <ShieldCheck
                    className="size-4 text-sky-500 dark:text-zinc-300"
                    strokeWidth={2.5}
                  />
                  Client Details
                </h3>
                <span className="text-[10px] font-mono font-semibold text-slate-400 dark:text-zinc-400 bg-white dark:bg-[#16161A] px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08]">
                  ID #{client._id?.slice(-6).toUpperCase() || "RECORD"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3 bg-white dark:bg-[#16161A] rounded-lg border border-slate-200 dark:border-white/[0.08] hover:border-sky-500/40 dark:hover:border-white/[0.18] transition-colors shadow-2xs">
                  <div className="flex items-center gap-2 mb-1 text-slate-400 dark:text-zinc-400">
                    <CreditCard className="size-3.5 text-sky-500 dark:text-zinc-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      PAN Number
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-slate-900 dark:text-zinc-100 tracking-wider uppercase">
                    {client.pan || "Not Available"}
                  </span>
                </div>

                <div className="p-3 bg-white dark:bg-[#16161A] rounded-lg border border-slate-200 dark:border-white/[0.08] hover:border-sky-500/40 dark:hover:border-white/[0.18] transition-colors shadow-2xs">
                  <div className="flex items-center gap-2 mb-1 text-slate-400 dark:text-zinc-400">
                    <Briefcase className="size-3.5 text-sky-500 dark:text-zinc-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Risk Level
                    </span>
                  </div>
                  <span
                    className={`font-bold text-xs uppercase ${
                      client.riskProfile === "Aggressive"
                        ? "text-rose-500"
                        : "text-slate-900 dark:text-zinc-100"
                    }`}
                  >
                    {client.riskTier || client.riskProfile || "Moderate"}
                  </span>
                </div>

                <div className="p-3 bg-white dark:bg-[#16161A] rounded-lg border border-slate-200 dark:border-white/[0.08] hover:border-sky-500/40 dark:hover:border-white/[0.18] transition-colors shadow-2xs sm:col-span-2">
                  <div className="flex items-center gap-2 mb-1 text-slate-400 dark:text-zinc-400">
                    <Mail className="size-3.5 text-sky-500 dark:text-zinc-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Email Address
                    </span>
                  </div>
                  <span
                    className="font-medium text-xs text-slate-900 dark:text-zinc-100 truncate block"
                    title={client.contactDetails?.email}
                  >
                    {client.contactDetails?.email || "Not Available"}
                  </span>
                </div>

                <div className="p-3 bg-white dark:bg-[#16161A] rounded-lg border border-slate-200 dark:border-white/[0.08] hover:border-sky-500/40 dark:hover:border-white/[0.18] transition-colors shadow-2xs sm:col-span-2">
                  <div className="flex items-center gap-2 mb-1 text-slate-400 dark:text-zinc-400">
                    <Phone className="size-3.5 text-sky-500 dark:text-zinc-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Phone Contact
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-xs text-slate-900 dark:text-zinc-100">
                    {client.contactDetails?.phoneNo || "Not Available"}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Family Tree */}
            <div className="lg:col-span-7 p-6 sm:p-8 bg-white dark:bg-transparent">
              <div className="flex items-center justify-between mb-5">
                <h3 className="sora-font text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <FolderTree
                    className="size-4 text-sky-500 dark:text-zinc-300"
                    strokeWidth={2.5}
                  />
                  Family Members
                </h3>
                <span className="text-[10px] font-mono font-semibold text-sky-700 dark:text-sky-300 bg-sky-500/10 px-2.5 py-0.5 rounded-md border border-sky-500/20">
                  {familyMembers.length || 1}{" "}
                  {familyMembers.length === 1 ? "Member" : "Members"} Total
                </span>
              </div>

              <div className="space-y-3">
                {/* Family Head */}
                {familyHead && (
                  <div
                    onClick={() =>
                      familyHead._id !== client._id &&
                      navigate(`/client/${familyHead._id}`)
                    }
                    className={`p-3.5 rounded-lg border transition-all duration-200 flex items-center justify-between gap-4 ${
                      familyHead._id === client._id
                        ? "bg-sky-500/10 border-sky-500/40 shadow-xs ring-1 ring-sky-500/30"
                        : "bg-slate-50/70 dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] hover:border-sky-500/50 hover:bg-white dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] cursor-pointer shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-md bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center shrink-0 font-bold text-xs shadow-xs">
                        H
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            {familyHead.name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                            Head
                          </span>
                          {familyHead._id === client._id && (
                            <span className="px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase bg-sky-600 text-white shadow-2xs">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-400 uppercase mt-0.5">
                          {familyHead.pan || "NO PAN"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
                          ₹{(familyHead.aum || 0).toLocaleString("en-IN")}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 dark:text-zinc-400">
                          {(
                            ((familyHead.aum || 0) / (totalFamilyAum || 1)) *
                            100
                          ).toFixed(1)}
                          %
                        </div>
                      </div>
                      {familyHead._id !== client._id && (
                        <ArrowUpRight className="size-4 text-slate-400 dark:text-zinc-400 hover:text-sky-500 transition-colors" />
                      )}
                    </div>
                  </div>
                )}

                {/* Family Children */}
                {children.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-3 border-l-2 border-slate-200 dark:border-white/[0.08]">
                    {children.map((child) => (
                      <div
                        key={child._id}
                        onClick={() =>
                          child._id !== client._id &&
                          navigate(`/client/${child._id}`)
                        }
                        className={`p-3 rounded-lg border transition-all duration-200 flex items-center justify-between gap-2.5 ${
                          child._id === client._id
                            ? "bg-sky-500/10 border-sky-500/40 shadow-xs ring-1 ring-sky-500/30"
                            : "bg-slate-50/70 dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] hover:border-sky-500/50 hover:bg-white dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] cursor-pointer shadow-2xs"
                        }`}
                      >
                        <div className="flex flex-col min-w-0 pr-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">
                              {child.name}
                            </span>
                            {child._id === client._id && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase bg-sky-600 text-white shadow-2xs">
                                Current
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 dark:text-zinc-400 uppercase mt-0.5 truncate">
                            {child.pan || "NO PAN"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <div className="text-xs font-mono font-bold text-slate-900 dark:text-zinc-100">
                              ₹{(child.aum || 0).toLocaleString("en-IN")}
                            </div>
                          </div>
                          {child._id !== client._id && (
                            <ChevronRight className="size-3.5 text-slate-400 dark:text-zinc-400" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {children.length === 0 && (
                  <div className="pt-2 text-center">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-400 bg-slate-100/70 dark:bg-white/[0.025] px-3 py-1.5 rounded-md border border-slate-200 dark:border-white/[0.08] inline-block">
                      Independent / Solo Portfolio
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION 3: TABS & MAIN CONTENT WORKBENCH                 */}
          {/* ======================================================== */}
          <div className="p-6 sm:p-8 lg:p-10">
            {/* TAB CONTROLS & FILTER ROW */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/[0.08] mb-6">
              {/* Primary Navigation Tabs */}
              <div className="flex items-center gap-2">
                {[
                  {
                    id: "interactions",
                    label: "Meeting & Call Logs",
                    icon: Activity,
                  },
                  { id: "documents", label: "Client Documents", icon: Files },
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer border ${
                        isActive
                          ? "bg-white border-sky-300 text-slate-900 shadow-xs dark:bg-[#16161A] dark:border-white/[0.14] dark:text-zinc-100 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                          : "border-transparent text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      <TabIcon
                        className={`size-3.5 ${
                          isActive
                            ? "text-sky-600 dark:text-sky-400"
                            : "text-slate-400 dark:text-zinc-400"
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* View Scope Toggle */}
              {activeTab === "interactions" && familyMembers.length > 1 && (
                <div className="inline-flex p-1 bg-slate-100 dark:bg-[#09090B] rounded-lg border border-slate-200 dark:border-white/[0.08] self-start sm:self-auto shadow-inner">
                  <button
                    type="button"
                    onClick={() => setAuditScope("family")}
                    className={`px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-all duration-200 cursor-pointer ${
                      auditScope === "family"
                        ? "bg-white dark:bg-[#16161A] text-sky-600 dark:text-sky-400 shadow-xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] border border-slate-200/80 dark:border-white/[0.11]"
                        : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    All Family Logs
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuditScope("client")}
                    className={`px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-all duration-200 cursor-pointer ${
                      auditScope === "client"
                        ? "bg-white dark:bg-[#16161A] text-sky-600 dark:text-sky-400 shadow-xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] border border-slate-200/80 dark:border-white/[0.11]"
                        : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    This Client Only
                  </button>
                </div>
              )}
            </div>

            {/* TAB CONTENTS */}
            <div className="transition-all">
              {activeTab === "interactions" && (
                <AuditTrail
                  interactions={combinedInteractions}
                  filterDate={filterDate}
                  setFilterDate={setFilterDate}
                  onAddClick={() => setIsInteractionModalOpen(true)}
                  onEditClick={(log) => {
                    setEditingInteraction(log);
                    setIsInteractionModalOpen(true);
                  }}
                  onDeleteClick={initiateDelete}
                />
              )}

              {activeTab === "documents" && (
                <div className="p-2">
                  <ClientDocumentManager
                    client={client}
                    onRefresh={refreshClientData}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </WorkspaceShell>
      </div>

      {/* GLOBAL MODALS */}
      <InteractionModal
        isOpen={isInteractionModalOpen}
        onClose={() => {
          setIsInteractionModalOpen(false);
          setEditingInteraction(null);
        }}
        onRefresh={refreshClientData}
        initialClient={client}
        editingData={editingInteraction}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setInteractionToDelete(null);
        }}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Delete Interaction Entry"
        message="Are you sure you want to permanently remove this interaction log? This will also update the client's last met record."
      />
    </div>
  );
};

export default ClientDetail;