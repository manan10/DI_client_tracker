import React from 'react';
import { ArrowLeft, Phone, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ClientProfileHeader = ({ client }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-slate-900 dark:bg-gradient-to-b dark:from-[#121216] dark:to-[#0C0C0E] dark:border-b dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_12px_32px_-12px_rgba(0,0,0,0.85)] pt-8 pb-16 relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-360 mx-auto px-6 lg:px-12 relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-400 hover:text-white dark:hover:text-zinc-100 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Directory
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[9px] font-bold uppercase tracking-widest">
                {client.category || 'General'}
              </span>
              <span className="text-slate-400 dark:text-zinc-400 text-xs font-mono tracking-wider">{client.pan}</span>
            </div>
            <h1 className="sora-font text-3xl sm:text-4xl font-bold text-white dark:text-zinc-100 uppercase tracking-tight">
              {client.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {client.contactDetails?.phoneNo && (
              <a href={`tel:${client.contactDetails.phoneNo}`} className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-300 hover:text-white dark:bg-[#16161A] dark:border-white/[0.09] dark:text-zinc-300 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] dark:hover:text-zinc-100 rounded-lg transition-all shadow-sm">
                <Phone size={18} />
              </a>
            )}
            {client.contactDetails?.email && (
              <a href={`mailto:${client.contactDetails.email}`} className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-300 hover:text-white dark:bg-[#16161A] dark:border-white/[0.09] dark:text-zinc-300 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] dark:hover:text-zinc-100 rounded-lg transition-all shadow-sm">
                <Mail size={18} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientProfileHeader;