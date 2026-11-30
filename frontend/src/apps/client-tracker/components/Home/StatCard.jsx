import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon, onClick }) => {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative overflow-hidden flex flex-col p-4 sm:p-5 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg transition-all duration-200 group text-left w-full min-w-0 ${
        onClick
          ? 'hover:border-sky-500/50 dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] dark:hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
          : 'cursor-default'
      }`}
    >
      {/* HEADER: Icon & Optional Arrow */}
      <div className="relative flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center justify-center w-9 h-9 rounded-md bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:bg-white/[0.04] dark:border-white/[0.08] dark:text-zinc-300 group-hover:scale-105 transition-transform duration-200">
          {React.cloneElement(icon, { size: 18, strokeWidth: 2.25 })}
        </div>
        {onClick && (
          <ArrowUpRight
            size={15}
            className="text-slate-300 dark:text-zinc-600 group-hover:text-sky-500 dark:group-hover:text-zinc-200 transition-colors"
          />
        )}
      </div>

      {/* DATA: Value & Label */}
      <div className="relative flex flex-col min-w-0 mt-auto">
        <h3 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 mb-1 truncate">
          {title}
        </h3>
        <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight truncate group-hover:text-sky-600 dark:group-hover:text-white transition-colors">
          {value}
        </p>
        {subtitle && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500 mt-1 truncate">
            {subtitle}
          </span>
        )}
      </div>
    </Tag>
  );
};

export default StatCard;