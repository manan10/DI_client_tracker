import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Phone, Clock, ArrowRight } from 'lucide-react';
import { useApi } from '../../../../shared/hooks/useApi';

const DormancyWidget = ({ onClientClick }) => {
  const [dormant, setDormant] = useState([]);
  const { request, loading } = useApi();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDormant = async () => {
      const res = await request("/clients/dormant");
      if (Array.isArray(res)) {
        setDormant(res);
      } else {
        setDormant([]);
      }
    };
    fetchDormant();
  }, [request]);

  if (!loading && dormant.length === 0) return null;

  return (
    <div className="w-full bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] rounded-lg shadow-xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
      
      {/* WIDGET HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-rose-200/70 dark:border-rose-500/15 bg-rose-50/50 dark:bg-rose-500/[0.06]">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-rose-500 dark:text-rose-400" strokeWidth={2.5} />
          <h3 className="sora-font text-[11px] font-bold uppercase tracking-widest text-rose-800 dark:text-rose-300">
            Retention Risk
          </h3>
        </div>
        <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-rose-500/15 text-rose-600 dark:text-rose-300 rounded-md border border-rose-500/20">
          {dormant.length} AT RISK
        </span>
      </div>

      {/* LIST CONTENT */}
      <div className="flex flex-col divide-y divide-slate-200/70 dark:divide-white/[0.05]">
        {loading ? (
          <div className="py-10 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">
            Scanning Vault...
          </div>
        ) : (
          dormant.map((client) => (
            <div 
              key={client._id} 
              onClick={() => onClientClick ? onClientClick(client) : navigate(`/client/${client._id}`)}
              className="group flex items-center justify-between px-4 py-3 hover:bg-rose-50/50 dark:hover:bg-rose-500/[0.05] transition-colors cursor-pointer min-w-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                
                {/* Avatar Initial */}
                <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07] flex items-center justify-center text-xs font-bold text-slate-500 dark:text-zinc-300 group-hover:bg-rose-500 group-hover:text-white group-hover:border-rose-500 transition-colors shrink-0">
                  {client.name?.charAt(0) || '?'}
                </div>

                <div className="flex flex-col min-w-0">
                  <h4 className="text-[13px] font-semibold text-slate-900 dark:text-zinc-100 truncate group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                    {client.name}
                  </h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock size={10} className="text-slate-400 dark:text-zinc-500" strokeWidth={2.5} />
                    <span className="text-[10px] font-mono font-medium text-slate-500 dark:text-zinc-400 truncate">
                      Last Touch: {client.lastMet ? new Date(client.lastMet).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Never'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Direct Call Action */}
              {(client.phone || client.contactDetails?.phoneNo) && (
                <a 
                  href={`tel:${client.phone || client.contactDetails?.phoneNo}`}
                  onClick={(e) => e.stopPropagation()} 
                  className="w-8 h-8 flex items-center justify-center shrink-0 rounded-md bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07] text-slate-400 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all outline-none"
                  title="Call Client"
                >
                  <Phone size={14} strokeWidth={2.25} />
                </a>
              )}
            </div>
          ))
        )}
      </div>

      {/* FOOTER ACTION */}
      <button
        type="button"
        onClick={() => navigate('/directory')}
        className="group flex items-center justify-center gap-2 py-2.5 bg-slate-50/70 dark:bg-white/[0.025] border-t border-slate-200/70 dark:border-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors w-full cursor-pointer"
      >
        <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 group-hover:text-rose-600 dark:group-hover:text-rose-300 uppercase tracking-widest transition-colors mt-px">
          View All in Directory
        </span>
        <ArrowRight size={14} strokeWidth={2.25} className="text-slate-400 dark:text-zinc-500 group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-transform group-hover:translate-x-1" />
      </button>
      
    </div>
  );
};

export default DormancyWidget;