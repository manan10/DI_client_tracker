import React from 'react';
import { Info, Loader2, Save, Target } from 'lucide-react';
import { toast } from 'sonner';

import { useApi } from '../../../hooks/useApi';
import PageHeader from '../../../components/Auth/PageHeader';

const TierConfig = ({ thresholds, setThresholds, compliance = {} }) => {
  const { request, loading } = useApi();

  const handleGlobalSave = async () => {
    try {
      await request("/settings", "PUT", { business: { thresholds }, compliance });
      toast.success("Wealth tier limits updated successfully.");
    } catch { 
      toast.error("Failed to save changes. Please try again."); 
    }
  };

  return (
    <div className="w-full max-w-[100rem] mx-auto space-y-6 animate-in fade-in duration-300 min-w-0 pb-32">
      
      {/* Universal Page Header */}
      <PageHeader 
        title="Wealth"
        accent="Tiers"
        description="Set minimum portfolio size thresholds to automatically group client families into Diamond, Gold, Silver, and Bronze tiers."
      />

      {/* Main Tier Inputs Card */}
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg shadow-xs overflow-hidden">
        
        {/* Card Header Strip */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.025] flex items-center gap-3">
          <div className="p-2 rounded-md bg-sky-50 dark:bg-sky-400/[0.08] text-sky-600 dark:text-sky-400 border border-sky-200/60 dark:border-sky-400/35 shrink-0">
            <Target size={16} />
          </div>
          <div>
            <h3 className="text-xs font-bold sora-font text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
              Minimum Asset Requirements
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              Enter the cutoff values in Crores for each category.
            </p>
          </div>
        </div>

        {/* Configuration Grid */}
        <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {Object.entries(thresholds).map(([tier, value]) => (
            <div key={tier} className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-zinc-300 capitalize flex items-center justify-between">
                <span>{tier} Tier Minimum</span>
              </label>

              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400 dark:text-zinc-500 font-semibold text-sm pointer-events-none">
                  ₹
                </span>
                <input 
                  type="number"
                  value={value}
                  onChange={(e) => setThresholds({ ...thresholds, [tier]: e.target.value })}
                  onWheel={(e) => e.target.blur()}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" || e.key === "ArrowDown") e.preventDefault();
                  }}
                  placeholder="0.00"
                  className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] rounded-lg pl-8 pr-12 py-2.5 text-sm font-semibold font-mono text-slate-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors shadow-2xs dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
                />
                <span className="absolute right-3.5 text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider pointer-events-none">
                  Cr
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Helpful Warning Banner */}
      <div className="bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 rounded-lg p-4 sm:p-5 flex items-start gap-3.5">
        <div className="p-2 bg-amber-100 dark:bg-amber-500/20 rounded-md text-amber-700 dark:text-amber-400 shrink-0">
          <Info size={16} />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
            Automatic Client Regrouping
          </p>
          <p className="text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
            Saving new limits will instantly recalculate and update the tier badge for every family in your directory. Please double-check the amounts before saving.
          </p>
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={handleGlobalSave}
          disabled={loading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-6 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all shadow-sm cursor-pointer disabled:opacity-50 active:scale-[0.99]"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={14} />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save size={14} />
              <span>Save Tier Limits</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
};

export default TierConfig;