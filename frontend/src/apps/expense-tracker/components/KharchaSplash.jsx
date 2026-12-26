import React, { useEffect, useState } from "react";
import "../styles/theme.css";

const KharchaSplash = () => {
  const [phase, setPhase] = useState("visible"); // "visible" | "fading" | "done"

  useEffect(() => {
    const fadeTimer = setTimeout(() => setPhase("fading"), 950);
    const doneTimer = setTimeout(() => setPhase("done"), 1300);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-label="Loading Kharcha Paani"
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className={`fixed inset-0 z-[110] bg-[#F5F4F0] text-[#1C1917] flex flex-col items-center justify-between px-6 py-12 select-none transition-opacity duration-350 ease-out ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div />

      {/* Center Brand Emblem */}
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-400">
        <div className="w-20 h-20 rounded-3xl bg-[#FAF9F6] border border-[#E2E0D8] shadow-[0_12px_32px_rgba(28,25,23,0.08)] flex items-center justify-center p-2 mb-5">
          <img
            src="/kharcha-icon-192.png"
            alt="Kharcha Paani"
            className="w-full h-full rounded-2xl object-cover"
          />
        </div>

        <h1 className="text-2xl font-black tracking-tight text-[#1C1917] leading-none">
          Kharcha Paani
        </h1>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2D5A43] mt-2">
          Expense Tracker
        </p>
      </div>

      {/* Bottom Progress Indicator */}
      <div className="w-full max-w-[180px] flex flex-col items-center gap-2.5">
        <div className="w-full h-1 rounded-full bg-[#E2E0D8] overflow-hidden">
          <div className="h-full bg-[#2D5A43] rounded-full kp-progress-bar" />
        </div>
        <p className="text-[11px] font-medium text-[#57534E]">
          Fetching your data...
        </p>
      </div>
    </div>
  );
};

export default KharchaSplash;
