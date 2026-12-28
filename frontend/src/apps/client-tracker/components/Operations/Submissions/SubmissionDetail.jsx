// src/components/Operations/Submissions/SubmissionDetail.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  X, CheckCircle2, Plus, ShieldAlert, Clock, User, Trash2, 
  CreditCard, Lock, Unlock, Check, AlertTriangle, Landmark, 
  Fingerprint, Share2, MessageCircle, Activity, Send, Loader2, Paperclip,
  ChevronDown, Settings, FileText, Database, Calendar, Hash, ArrowRight
} from 'lucide-react';
import { useApi } from "../../../../../shared/hooks/useApi";
import { useVisualViewportModal } from "../../../../../shared/hooks/useVisualViewportModal";
import { toast } from 'sonner';

// Custom Dropdown Sub-Component
const CustomSelect = ({ label, value, options, onChange, placeholder = "Select..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      {label && (
        <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between bg-white dark:bg-[#09090B] border ${
          isOpen
            ? 'border-sky-500 ring-2 ring-sky-500/15'
            : 'border-slate-200 dark:border-white/[0.12] hover:border-slate-300 dark:hover:border-white/[0.22]'
        } dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all outline-none text-slate-900 dark:text-zinc-100 cursor-pointer`}
      >
        <span className={value ? 'text-slate-900 dark:text-zinc-100' : 'text-slate-400 dark:text-zinc-500'}>
          {options.find(o => o.value === value)?.label || placeholder}
        </span>
        <ChevronDown size={14} className={`transition-transform duration-200 text-slate-400 dark:text-zinc-500 ${isOpen ? 'rotate-180 text-sky-500 dark:text-sky-400' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1.5 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] rounded-lg shadow-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] z-3000 overflow-hidden py-1">
          <div className="max-h-56 overflow-y-auto no-scrollbar">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  value === opt.value
                    ? 'bg-sky-600 text-white'
                    : 'hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-zinc-200'
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <Check size={14} strokeWidth={2.5} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionDetail = ({ submissionId, isOpen, onClose, onUpdate, onDelete }) => {
  const { request, loading: apiLoading } = useApi();
  const { containerStyle, sheetStyle } = useVisualViewportModal(isOpen);
  const [submission, setSubmission] = useState(null);
  const [activeTab, setActiveTab] = useState('CHECKLIST'); 
  const [newStep, setNewStep] = useState("");
  const [activeInsertIdx, setActiveInsertIdx] = useState(null);
  const [comment, setComment] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // States for Dynamic Metadata
  const [newMetaKey, setNewMetaKey] = useState("");
  const [newMetaValue, setNewMetaValue] = useState("");

  const scrollRef = useRef(null);
  const submissionRef = useRef(null);
  const mutationSeqRef = useRef(0);

  const commitSubmission = (next) => {
    submissionRef.current = next;
    setSubmission(next);
  };

  useEffect(() => {
    if (scrollRef.current && activeTab === 'ACTIVITY') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [submission?.auditTrail, activeTab]);

  useEffect(() => {
    let isMounted = true;
    mutationSeqRef.current += 1;
    const loadData = async () => {
      if (!isOpen || !submissionId) return;
      try {
        const res = await request(`/submissions/${submissionId}`);
        if (res?.success && isMounted) commitSubmission(res.data);
      } catch (err) {
        if (isMounted) toast.error(err.message || "Failed to load submission");
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [isOpen, submissionId, request]);

  const isChecklistComplete = useMemo(() => submission?.checklist?.every(s => s.isCompleted) ?? false, [submission]);
  const canFulfill = isChecklistComplete && submission?.status === 'SETTLED';

  const runOptimisticMutation = async (buildNext, requestFn, errorMessage) => {
    const snapshot = submissionRef.current;
    if (!snapshot) return false;

    const seq = ++mutationSeqRef.current;
    const optimistic = buildNext(snapshot);
    commitSubmission(optimistic);
    onUpdate?.(optimistic);

    try {
      const res = await requestFn();
      if (res?.success && seq === mutationSeqRef.current) {
        commitSubmission(res.data);
        onUpdate?.(res.data);
      }
      return true;
    } catch (err) {
      if (seq === mutationSeqRef.current) {
        commitSubmission(snapshot);
        onUpdate?.(snapshot);
      }
      toast.error(err.message || errorMessage);
      return false;
    }
  };

  const handleUpdate = (payload) => {
    return runOptimisticMutation(
      (prev) => ({ ...prev, ...payload }),
      () => request(`/submissions/${submissionId}`, 'PATCH', payload),
      "Failed to update submission"
    );
  };

  const toggleChecklistStep = (stepId) => {
    const currentChecklist = submissionRef.current?.checklist || [];
    const nextChecklist = currentChecklist.map(s => s._id === stepId
      ? { ...s, isCompleted: !s.isCompleted, completedAt: !s.isCompleted ? new Date() : null }
      : s
    );
    return handleUpdate({ checklist: nextChecklist });
  };

  const handleDelete = async () => {
    setIsExecuting(true);
    const res = await request(`/submissions/${submissionId}`, 'DELETE');
    if (res?.success) {
      toast.success("Submission Record Deleted");
      if (onDelete) onDelete(submissionId);
      onClose();
    }
    setIsExecuting(false);
    setShowDeleteConfirm(false);
  };

  const executeFulfillment = async () => {
    setIsExecuting(true);
    const res = await request(`/submissions/${submissionId}`, 'PATCH', { 
      isFinalized: true 
    });
    if (res?.success) {
      toast.success("Submission Fulfilled & Finalized");
      onUpdate(res.data);
      onClose();
    }
    setIsExecuting(false);
  };

  const postComment = async (e) => {
    e.preventDefault();
    const noteText = comment.trim();
    if (!noteText) return;

    setComment("");
    const ok = await runOptimisticMutation(
      (prev) => ({
        ...prev,
        auditTrail: [
          ...(prev.auditTrail || []),
          { action: 'NOTE', note: noteText, timestamp: new Date().toISOString() }
        ]
      }),
      () => request(`/submissions/${submissionId}`, 'PATCH', {
        auditTrail: [{ action: 'NOTE', note: noteText }]
      }),
      "Failed to log note"
    );

    if (ok) {
      toast.success("Note logged");
    } else {
      setComment((prev) => prev || noteText);
    }
  };

  const injectStep = async (e) => {
    e.preventDefault();
    const stepText = newStep.trim().toUpperCase();
    if (!stepText) return;

    const insertIdx = activeInsertIdx;
    setNewStep("");
    setActiveInsertIdx(null);

    await runOptimisticMutation(
      (prev) => {
        const list = [...(prev.checklist || [])];
        const optimisticStep = { _id: `temp-${Date.now()}`, text: stepText, isCompleted: false };
        if (insertIdx !== null && insertIdx !== undefined) {
          list.splice(insertIdx, 0, optimisticStep);
        } else {
          list.push(optimisticStep);
        }
        return { ...prev, checklist: list };
      },
      () => request(`/submissions/${submissionId}/custom-step`, 'POST', {
        text: stepText,
        index: insertIdx
      }),
      "Failed to add checklist step"
    );
  };

  // --- Dynamic Metadata Handlers ---
  const addMetadata = async (e) => {
    e.preventDefault();
    if (!newMetaKey.trim() || !newMetaValue.trim()) return;
    
    const formattedKey = newMetaKey.trim().toUpperCase();
    const formattedValue = newMetaValue.trim();
    const currentMeta = submissionRef.current?.metadata || {};
    
    setNewMetaKey("");
    setNewMetaValue("");

    const ok = await handleUpdate({
      metadata: {
        ...currentMeta,
        [formattedKey]: formattedValue
      }
    });
    if (ok) toast.success("Field Added");
  };

  const removeMetadata = async (keyToRemove) => {
    const currentMeta = { ...(submissionRef.current?.metadata || {}) };
    delete currentMeta[keyToRemove];
    
    const ok = await handleUpdate({ metadata: currentMeta });
    if (ok) toast.success("Field Removed");
  };

  const formatMetaValue = (val) => {
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    }
    return val;
  };

  if (!isOpen || !submission) return null;

  const isNFT = submission.type === 'NON_FINANCIAL';
  
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toISOString().split('T')[0];
  };

  const isDateKey = newMetaKey.toLowerCase().includes('date');

  return (
    <div className="submission-detail-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .submission-detail-root,
        .submission-detail-root *,
        .sora-font {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .submission-detail-root .font-mono,
        .submission-detail-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      <div
        style={containerStyle}
        className="fixed inset-0 z-2000 flex items-end sm:items-stretch justify-end"
      >
        <div
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />

        <div
          style={sheetStyle}
          className="relative z-10 w-full sm:max-w-xl md:max-w-3xl h-[92dvh] sm:h-full bg-slate-50 dark:bg-[#09090B] shadow-2xl flex flex-col border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-white/[0.11] rounded-t-2xl sm:rounded-none animate-in slide-in-from-bottom sm:slide-in-from-right duration-300 overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0"
        >
        {/* HEADER */}
        <div className="bg-white dark:bg-[#111114] px-4 sm:px-6 pt-2.5 sm:pt-4 pb-3.5 sm:pb-4 border-b border-slate-200 dark:border-white/[0.08] shrink-0">
          <div className="sm:hidden w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-3" />
          <div className="flex justify-between items-center">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border bg-sky-50 dark:bg-sky-400/[0.08] border-sky-200/80 dark:border-sky-400/35 text-sky-600 dark:text-sky-400">
              {isNFT ? <Settings size={19} strokeWidth={2} /> : <Landmark size={19} strokeWidth={2} />}
            </div>

            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-md border bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 border-sky-200/70 dark:border-sky-400/35">
                  {isNFT ? submission.subType?.replace(/_/g, ' ') : submission.type?.replace(/_/g, ' ')}
                </span>
                <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-zinc-500">
                  #{submission._id.slice(-6).toUpperCase()}
                </span>
              </div>
              <h2 className="sora-font text-base font-bold text-slate-900 dark:text-zinc-100 truncate leading-snug">
                {submission.schemeName || submission.subType?.replace(/_/g, ' ')}
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
                {submission.client?.name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close submission details"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] active:scale-95 transition-all touch-manipulation cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
          </div>
        </div>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="grid grid-cols-3 sm:flex px-2 sm:px-6 bg-white dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.08] sm:gap-2 shrink-0">
          {[
            { id: 'CHECKLIST', label: 'Checklist & Status', shortLabel: 'Checklist', icon: CheckCircle2 },
            { id: 'LOGISTICS', label: isNFT ? 'Details & Information' : 'Logistics & Payment', shortLabel: isNFT ? 'Details' : 'Logistics', icon: isNFT ? FileText : CreditCard },
            { id: 'ACTIVITY', label: 'Activity Feed', shortLabel: 'Activity', icon: MessageCircle }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 py-3 px-2 sm:px-3 text-xs font-semibold border-b-2 transition-colors shrink-0 touch-manipulation cursor-pointer ${
                activeTab === tab.id
                  ? 'border-sky-600 text-sky-600 dark:text-sky-300 dark:border-sky-400'
                  : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              <tab.icon size={14} className="shrink-0" />
              <span className="sm:hidden truncate">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB WORKSPACE CONTENT */}
        <div className="flex-1 overflow-hidden flex flex-col">

          {/* TAB 1: CHECKLIST & STATUS */}
          {activeTab === 'CHECKLIST' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar text-left">

              {/* Financial Inflow Card */}
              {!isNFT ? (
                <div className="p-4 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Transaction Amount
                    </span>
                    <p className={`sora-font text-xl md:text-2xl font-bold tabular-nums tracking-tight mt-0.5 ${
                      submission.type === 'REDEMPTION' || submission.type === 'SWP'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-sky-600 dark:text-sky-300'
                    }`}>
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(submission.amount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block mb-1">
                      Payment Status
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                      submission.paymentStatus === 'PAID' || submission.paymentStatus === 'VERIFIED'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25'
                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25'
                    }`}>
                      {submission.paymentStatus}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-sky-50/70 dark:bg-sky-400/[0.08] border border-sky-200/80 dark:border-sky-400/35 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider block">
                      Service Request Item
                    </span>
                    <p className="sora-font text-base md:text-lg font-bold text-slate-900 dark:text-zinc-100 mt-0.5">
                      {submission.subType?.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <FileText className="text-sky-500 dark:text-sky-400 opacity-40" size={26} />
                </div>
              )}

              {/* Status Switcher Grid */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
                  Status Stage
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'PENDING', label: 'Pending', active: 'bg-amber-500 text-white border-amber-500' },
                    { id: 'SUBMITTED', label: 'Submitted', active: 'bg-sky-600 text-white border-sky-600' },
                    { id: 'REJECTED', label: 'Rejected', active: 'bg-rose-600 text-white border-rose-600' },
                    { id: 'SETTLED', label: 'Settled', active: 'bg-emerald-600 text-white border-emerald-600' }
                  ].map(s => (
                    <button
                      key={s.id}
                      onClick={() => handleUpdate({ status: s.id })}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        submission.status === s.id
                          ? s.active
                          : 'bg-white dark:bg-[#16161A] border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-slate-300 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rejection Diagnostics (Conditional) */}
              {submission.status === 'REJECTED' && (
                <div className="p-4 bg-rose-50/60 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 rounded-lg space-y-3">
                  <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold uppercase text-[11px] tracking-wider">
                    <ShieldAlert size={15} strokeWidth={2.2} /> Rejection Details
                  </div>
                  <CustomSelect
                    label="Reason Category"
                    value={submission.rejectionReason}
                    options={[
                      { value: 'KYC_INCOMPLETE', label: 'KYC Incomplete' },
                      { value: 'SIGNATURE_MISMATCH', label: 'Signature Mismatch' },
                      { value: 'BANK_REJECTED', label: 'Bank Rejected' },
                      { value: 'INFO_MISMATCH', label: 'Info Mismatch' },
                      { value: 'OTHER', label: 'Other Reason' }
                    ]}
                    onChange={(val) => handleUpdate({ rejectionReason: val })}
                    placeholder="Choose reason..."
                  />
                  <textarea
                    placeholder="Log technical discrepancy details..."
                    className="w-full h-20 bg-white dark:bg-[#09090B] border border-rose-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg p-3 text-xs outline-none focus:border-rose-500 transition-colors resize-none text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                    defaultValue={submission.rejectionNotes}
                    onBlur={(e) => handleUpdate({ rejectionNotes: e.target.value })}
                  />
                </div>
              )}

              {/* Interactive Checklist Protocol */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                    Process Checklist ({submission.checklist?.filter(c => c.isCompleted).length || 0} / {submission.checklist?.length || 0})
                  </span>
                  <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-zinc-500">
                    {isChecklistComplete ? 'All Completed' : 'In Progress'}
                  </span>
                </div>

                <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] divide-y divide-slate-100 dark:divide-white/[0.06] overflow-hidden">
                  {submission.checklist?.map((step, idx) => (
                    <div key={step._id} className="relative group">
                      <div
                        onClick={() => toggleChecklistStep(step._id)}
                        className={`flex items-center gap-3.5 px-4 py-3 transition-colors cursor-pointer ${
                          step.isCompleted ? 'bg-sky-50/40 dark:bg-sky-400/[0.06]' : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                          step.isCompleted
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'border-slate-300 dark:border-white/[0.16] bg-white dark:bg-[#09090B]'
                        }`}>
                          {step.isCompleted ? <Check size={12} strokeWidth={3} /> : <span className="text-[10px] font-mono font-semibold text-slate-400 dark:text-zinc-500">{idx + 1}</span>}
                        </div>
                        <span className={`flex-1 text-xs font-medium ${
                          step.isCompleted ? 'text-slate-400 dark:text-zinc-500 line-through' : 'text-slate-800 dark:text-zinc-200'
                        }`}>
                          {step.text}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setActiveInsertIdx(idx + 1); }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 dark:text-zinc-500 hover:text-sky-600 dark:hover:text-sky-300 transition-all rounded-md cursor-pointer"
                          title="Insert step below"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {activeInsertIdx === idx + 1 && (
                        <form onSubmit={injectStep} className="p-2.5 bg-sky-50/70 dark:bg-[#111114] border-y border-sky-200/80 dark:border-white/[0.08] flex gap-2">
                          <input
                            autoFocus
                            className="flex-1 bg-white dark:bg-[#09090B] border border-sky-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-md px-3 py-1.5 text-xs outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100"
                            placeholder="Type step name..."
                            value={newStep}
                            onChange={(e) => setNewStep(e.target.value)}
                            onBlur={() => !newStep && setActiveInsertIdx(null)}
                          />
                          <button type="submit" className="px-3.5 bg-sky-600 text-white rounded-md text-xs font-semibold hover:bg-sky-500 cursor-pointer">
                            Add
                          </button>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: LOGISTICS & FIELDS */}
          {activeTab === 'LOGISTICS' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar text-left">

              {/* Primary Key Logistics */}
              <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-4 rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] space-y-4">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">
                  Core Registry Identifiers
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <Calendar size={11} /> Creation Date
                    </label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2 text-xs font-mono font-medium outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100"
                      defaultValue={formatDateForInput(submission.creationDate)}
                      onBlur={(e) => handleUpdate({ creationDate: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <Hash size={11} /> {isNFT ? 'RTA Request Number' : 'RTA Confirmation ID'}
                    </label>
                    <input
                      className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2 text-xs font-mono font-medium uppercase outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100"
                      placeholder="RTA Ref..."
                      defaultValue={submission.rtaReference}
                      onBlur={(e) => handleUpdate({ rtaReference: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <Database size={11} /> Folio Account Number
                    </label>
                    <input
                      className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2 text-xs font-mono font-semibold uppercase outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100"
                      defaultValue={submission.folioNumber}
                      onBlur={(e) => handleUpdate({ folioNumber: e.target.value })}
                    />
                  </div>

                  {!isNFT && (
                    <div className="space-y-1.5">
                      <CustomSelect
                        label="Settlement Status"
                        value={submission.paymentStatus}
                        options={[
                          { value: 'WAITING', label: 'Waiting' },
                          { value: 'PAID', label: 'Paid' },
                          { value: 'VERIFIED', label: 'Verified' },
                          { value: 'NOT_APPLICABLE', label: 'Not Applicable' }
                        ]}
                        onChange={(val) => handleUpdate({ paymentStatus: val })}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic Metadata Section */}
              <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] overflow-hidden">
                <div className="px-4 py-3 bg-slate-50/90 dark:bg-white/[0.025] border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database size={14} className="text-sky-500 dark:text-sky-400" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                      Additional Metadata Attributes
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                    {Object.keys(submission.metadata || {}).length} fields
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {submission.metadata && Object.keys(submission.metadata).length > 0 ? (
                    Object.entries(submission.metadata).map(([key, val]) => (
                      <div key={key} className="flex items-center justify-between px-4 py-2.5 group hover:bg-slate-50/80 dark:hover:bg-white/[0.04] transition-colors">
                        <div className="flex items-center gap-2 min-w-0 pr-2">
                          <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500 uppercase tracking-wider shrink-0 w-28 truncate">
                            {key}:
                          </span>
                          <span className="font-mono text-xs font-medium text-slate-900 dark:text-zinc-100 truncate">
                            {formatMetaValue(val)}
                          </span>
                        </div>
                        <button
                          onClick={() => removeMetadata(key)}
                          className="p-1 text-slate-400 dark:text-zinc-500 hover:text-rose-500 rounded-md transition-colors cursor-pointer"
                          title="Delete field"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <p className="text-xs text-slate-400 dark:text-zinc-500">
                        No custom attributes logged
                      </p>
                    </div>
                  )}
                </div>

                {/* Add Meta Sub-Form */}
                <form onSubmit={addMetadata} className="p-3 bg-slate-50/80 dark:bg-[#111114] border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row gap-2">
                  <input
                    className="flex-1 bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3 py-2 text-xs outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    placeholder="Field name (e.g. Dispatched Date)"
                    value={newMetaKey}
                    onChange={(e) => setNewMetaKey(e.target.value)}
                  />
                  <input
                    type={isDateKey ? 'date' : 'text'}
                    className={`flex-1 bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3 py-2 text-xs outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${isDateKey ? 'font-mono' : ''}`}
                    placeholder={isDateKey ? '' : 'Field value'}
                    value={newMetaValue}
                    onChange={(e) => setNewMetaValue(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!newMetaKey || !newMetaValue}
                    className="px-4 py-2 bg-sky-600 disabled:opacity-40 text-white rounded-lg text-xs font-semibold hover:bg-sky-500 transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Add Field
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* TAB 3: ACTIVITY FEED */}
          {activeTab === 'ACTIVITY' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50 dark:bg-[#09090B]">
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                {submission.auditTrail?.map((log, i) => (
                  <div key={i} className={`flex flex-col ${log.action === 'NOTE' ? 'items-end' : 'items-center'}`}>
                    {log.action !== 'NOTE' ? (
                      <div className="w-full flex items-center gap-3 py-1.5">
                        <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                        <div className="flex items-center gap-1.5 bg-white dark:bg-[#111114] px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                          <Activity size={11} className="text-sky-500 dark:text-sky-400" />
                          <span>{log.action?.replace(/_/g, ' ')}</span>
                          {log.note && <span className="font-normal text-slate-400 dark:text-zinc-500">— {log.note}</span>}
                        </div>
                        <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                      </div>
                    ) : (
                      <div className="max-w-[85%] space-y-1">
                        <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-3.5 rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] border-l-4 border-l-sky-500">
                          <p className="text-xs text-slate-800 dark:text-zinc-200 leading-relaxed">
                            "{log.note}"
                          </p>
                        </div>
                        <div className="flex justify-end gap-2 px-1 text-[10px] font-medium text-slate-400 dark:text-zinc-500">
                          <span>{log.performedBy?.name || 'Authorized User'}</span>
                          <span>•</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Feed Input Bar */}
              <div className="p-4 bg-white dark:bg-[#111114] border-t border-slate-200 dark:border-white/[0.08]">
                <form onSubmit={postComment} className="relative flex items-center">
                  <input
                    className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg pl-3.5 pr-20 py-2.5 text-xs outline-none focus:border-sky-500 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                    placeholder="Log an internal note..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!comment.trim()}
                    className="absolute right-1.5 px-3 py-1.5 bg-sky-600 disabled:opacity-40 text-white rounded-md text-xs font-semibold hover:bg-sky-500 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Post
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>

        {/* WORKSPACE FOOTER */}
        <div className="p-4 px-6 border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111114] shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const msg = `*Update for ${submission.client?.name}*\n${submission.schemeName || submission.subType} is currently ${submission.status}.`;
                  navigator.clipboard.writeText(msg);
                  toast.success("Summary Copied to Clipboard");
                }}
                className="p-2.5 bg-slate-50 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-lg text-slate-500 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-sky-300 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] transition-colors cursor-pointer"
                title="Copy client summary"
              >
                <Share2 size={16} />
              </button>

              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-2.5 bg-slate-50 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-lg text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] transition-colors cursor-pointer"
                title="Delete submission"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <button
              disabled={!canFulfill || apiLoading || isExecuting}
              onClick={executeFulfillment}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-xs tracking-wide transition-all ${
                canFulfill
                  ? 'bg-sky-600 hover:bg-sky-500 text-white active:scale-[0.99] cursor-pointer'
                  : 'bg-slate-100 dark:bg-[#16161A] text-slate-400 dark:text-zinc-500 border border-slate-200/70 dark:border-white/[0.08] cursor-not-allowed'
              }`}
            >
              {isExecuting || apiLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : canFulfill ? (
                <Unlock size={14} strokeWidth={2.2} />
              ) : (
                <Lock size={14} />
              )}
              <span>{canFulfill ? "Fulfill & Finalize" : "Checklist Incomplete"}</span>
            </button>
          </div>
        </div>

      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-5000 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] rounded-lg p-6 border border-slate-200 dark:border-white/[0.11] shadow-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] text-center space-y-4">
            <div className="w-11 h-11 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 rounded-lg flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="sora-font text-base font-bold text-slate-900 dark:text-zinc-100">
                Delete Submission?
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                This record will be permanently purged from the registry.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-[#16161A] border border-transparent dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-slate-700 dark:text-zinc-300 rounded-xl sm:rounded-lg text-xs font-semibold hover:bg-slate-200 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] active:scale-95 transition-all touch-manipulation cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl sm:rounded-lg text-xs font-semibold active:scale-95 transition-all touch-manipulation cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default SubmissionDetail;