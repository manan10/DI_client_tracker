import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, CheckCircle2, ShieldCheck, TrendingUp } from "lucide-react";
import Logo from "../../../assets/logo_nobrand.png";

// Plays once per page load (resets on browser refresh, skipped on in-app tab navigation)
let hasPlayedIntroThisLoad = false;

const HeroIntro = ({ brandTitle = "Dalal Investments" }) => {
  const [visible, setVisible] = useState(() => !hasPlayedIntroThisLoad);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [target, setTarget] = useState({ x: 140, y: 36 });
  const exitStartedRef = useRef(false);
  const doneTimerRef = useRef(null);

  const triggerExit = () => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;

    // Measure the Navbar Dalal Investments logo center in viewport coordinates
    const navLogo = document.getElementById("navbar-brand-logo");
    if (navLogo) {
      const rect = navLogo.getBoundingClientRect();
      if (rect.width > 0) {
        setTarget({
          x: Math.round(rect.left + rect.width / 2),
          y: Math.round(rect.top + rect.height / 2)
        });
      }
    }

    // Trigger on next frame so target coordinates are committed before the transition starts
    requestAnimationFrame(() => {
      setExiting(true);
    });

    doneTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 860);
  };

  useEffect(() => {
    if (!visible) return;
    hasPlayedIntroThisLoad = true;

    const raf = requestAnimationFrame(() => setMounted(true));

    const handleWheel = () => triggerExit();
    const handleTouchMove = () => triggerExit();
    const handleKeyDown = (e) => {
      if (["Enter", " ", "ArrowDown", "Escape"].includes(e.key)) {
        triggerExit();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    const fallbackTimer = setTimeout(() => {
      triggerExit();
    }, 6000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fallbackTimer);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  const handlePointerMove = (e) => {
    if (exiting) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 14;
    const ny = (e.clientY / window.innerHeight - 0.5) * 8;
    setParallax({ x: nx, y: ny });
  };

  return (
    <div
      role="presentation"
      onPointerMove={handlePointerMove}
      onClick={triggerExit}
      style={{
        clipPath: exiting
          ? `circle(22px at ${target.x}px ${target.y}px)`
          : `circle(160vmax at ${target.x}px ${target.y}px)`,
        opacity: exiting ? 0 : 1,
        transition:
          "clip-path 820ms cubic-bezier(0.32, 0.72, 0, 1), opacity 240ms ease-out 580ms",
        willChange: "clip-path, opacity"
      }}
      className={`fixed inset-0 z-50 overflow-hidden select-none font-sans bg-[#FAF9F6] dark:bg-[#0B0C10] ${
        exiting ? "pointer-events-none" : "cursor-pointer"
      }`}
    >
      {/* Main Hero Sheet: smoothly glides inward toward the Navbar logo as the iris closes */}
      <div
        style={{
          transformOrigin: `${target.x}px ${target.y}px`,
          transform: exiting ? "scale(0.24)" : "scale(1)",
          transition: "transform 820ms cubic-bezier(0.32, 0.72, 0, 1)",
          willChange: "transform"
        }}
        className="relative w-full h-full bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex flex-col justify-between overflow-hidden"
      >

        {/* Fintech Radial Dot Grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-65"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 35%, #000 30%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 35%, #000 30%, transparent 100%)"
          }}
        />

        {/* Soft Fintech Top Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[65vh] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 15%, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.05) 45%, transparent 75%)"
          }}
        />

        {/* Top Minimal Status Strip */}
        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-6 sm:px-10 pt-5 flex items-center justify-between">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Surat, Gujarat
          </span>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200/90 shadow-2xs font-mono text-[10.5px] font-semibold uppercase tracking-widest text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>AMFI ARN-6217</span>
          </div>
        </div>

        {/* Central Fintech Hero Stage */}
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 pt-2 flex flex-col items-center text-center">
          <div className="mb-5 p-4 rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_45px_rgba(15,23,42,0.08)] animate-[hero-up_600ms_cubic-bezier(0.22,1,0.36,1)_both]">
            <img
              src={Logo}
              alt={brandTitle}
              className="h-24 w-24 sm:h-28 sm:w-28 object-contain"
            />
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-semibold tracking-[-0.035em] leading-[1.03] animate-[hero-up_700ms_cubic-bezier(0.22,1,0.36,1)_100ms_both]">
            <span className="block text-slate-400 font-medium text-2xl sm:text-4xl lg:text-[2.6rem] tracking-[-0.025em] mb-1">
              Welcome to
            </span>
            <span className="block text-slate-950 font-bold">
              {brandTitle}
            </span>
          </h1>

          <p className="mt-4 text-xs sm:text-base text-slate-500 max-w-xl leading-relaxed font-normal animate-[hero-up_700ms_cubic-bezier(0.22,1,0.36,1)_200ms_both]">
            Mutual fund distribution, goal-based SIPs, and retirement cashflows—led by{" "}
            <span className="font-semibold text-slate-800">Uday Ashokbhai Dalal</span>.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 animate-[hero-up_700ms_cubic-bezier(0.22,1,0.36,1)_300ms_both]">
            <button
              type="button"
              onClick={triggerExit}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-sm active:scale-[0.97] transition-all cursor-pointer"
            >
              <span>Continue to Home</span>
              <ArrowRight size={14} />
            </button>

            <span className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs">
              <span>Scroll to Enter</span>
              <ArrowDown size={13} className="text-emerald-600 animate-bounce" />
            </span>
          </div>
        </div>

        {/* Bottom: 3 Sleek Fintech UI Cards */}
        <div
          className="relative z-10 w-full max-w-[1140px] mx-auto px-4 sm:px-8 pt-5 -mb-3 sm:-mb-5 transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x * 0.6}px, ${parallax.y * 0.5}px, 0)`
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-end">
            {/* Left Fintech Card */}
            <div
              className={`hidden sm:block rounded-t-2xl bg-white border border-slate-200/90 p-5 shadow-[0_20px_50px_rgba(15,23,42,0.07)] origin-bottom-right transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mounted
                  ? "opacity-100 translate-y-2 -rotate-3"
                  : "opacity-0 translate-y-16 rotate-0"
              }`}
              style={{ transitionDelay: "220ms" }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span>Goal-Based SIP</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px]">
                  +10% Step-Up*
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-950 tracking-tight">
                ₹10,000<span className="text-xs font-normal text-slate-400">/mo</span>
              </p>
              <svg viewBox="0 0 220 52" className="w-full h-11 mt-2" aria-hidden="true">
                <defs>
                  <linearGradient id="finLeftGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(16,185,129,0.22)" />
                    <stop offset="100%" stopColor="rgba(16,185,129,0)" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,48 C45,44 80,36 125,24 C165,14 195,8 220,4 L220,52 L0,52 Z"
                  fill="url(#finLeftGrad)"
                />
                <path
                  d="M0,48 C45,44 80,36 125,24 C165,14 195,8 220,4"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Center Dark Fintech Card */}
            <div
              className={`rounded-t-2xl bg-[#0F172A] text-white border border-slate-800 p-6 shadow-[0_28px_70px_rgba(15,23,42,0.26)] transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
              }`}
              style={{ transitionDelay: "140ms" }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  <TrendingUp size={13} />
                  <span>Direct-Folio Ownership</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 font-mono text-[10px] font-semibold text-slate-200">
                  Since 1999
                </span>
              </div>

              <p className="mt-2.5 text-2xl sm:text-3xl font-bold text-white tracking-tight">
                25+ Years of Trust
              </p>

              <div className="mt-4 h-14 flex items-end gap-2">
                {[24, 38, 52, 68, 84, 100].map((h, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-md transition-all duration-700 ease-out ${
                      i >= 4
                        ? "bg-gradient-to-t from-emerald-500 to-teal-300"
                        : "bg-white/15"
                    }`}
                    style={{
                      height: mounted ? `${h}%` : "8%",
                      transitionDelay: `${360 + i * 70}ms`
                    }}
                  />
                ))}
              </div>

              <p className="mt-3 text-[10.5px] text-slate-400">
                100% held directly in your own mutual fund folios.
              </p>
            </div>

            {/* Right Fintech Card */}
            <div
              className={`hidden sm:block rounded-t-2xl bg-white border border-slate-200/90 p-5 shadow-[0_20px_50px_rgba(15,23,42,0.07)] origin-bottom-left transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mounted
                  ? "opacity-100 translate-y-2 rotate-3"
                  : "opacity-0 translate-y-16 rotate-0"
              }`}
              style={{ transitionDelay: "280ms" }}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span>Dedicated Servicing</span>
                <ShieldCheck size={14} className="text-emerald-600" />
              </div>
              <p className="mt-2 text-xl font-bold text-slate-950 tracking-tight">
                Families &amp; NRIs
              </p>
              <div className="mt-3 space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span>Retirement &amp; SWP</span>
                  <CheckCircle2 size={13} className="text-emerald-600 animate-checkmark-draw" />
                </div>
                <div className="flex items-center justify-between py-1">
                  <span>NRE / NRO &amp; HUF</span>
                  <CheckCircle2 size={13} className="text-emerald-600 animate-checkmark-draw" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes hero-up {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default HeroIntro;
