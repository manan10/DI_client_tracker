import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Logo from "../../../assets/logo_nobrand.png";

const PUBLIC_ROUTE_LABELS = [
  { match: (p) => p === "/" || p === "/home", label: "Home" },
  { match: (p) => p.startsWith("/services"), label: "Services" },
  { match: (p) => p.startsWith("/investor-tools"), label: "Investor Tools" },
  { match: (p) => p.startsWith("/blogs"), label: "Insights" },
  { match: (p) => p.startsWith("/about-us"), label: "About Us" },
  { match: (p) => p.startsWith("/contact"), label: "Consultation" },
  { match: (p) => p.startsWith("/privacy-policy"), label: "Privacy Policy" },
  { match: (p) => p.startsWith("/assess"), label: "Risk Profile" }
];

const getPublicRouteLabel = (pathname) => {
  const found = PUBLIC_ROUTE_LABELS.find((r) => r.match(pathname));
  return found ? found.label : null;
};

const PublicRouteTransition = () => {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const timersRef = useRef([]);

  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState("idle"); // "enter" | "hold" | "exit"
  const [routeLabel, setRouteLabel] = useState("Dalal Investments");

  useEffect(() => {
    const prevPath = prevPathRef.current;
    if (prevPath === pathname) return;
    prevPathRef.current = pathname;

    const nextLabel = getPublicRouteLabel(pathname);
    const prevLabel = getPublicRouteLabel(prevPath);

    // Only play the Brand Crest Veil when navigating between public-site pages
    if (!nextLabel || !prevLabel) return;

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    setRouteLabel(nextLabel);
    setVisible(true);
    setPhase("enter");

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase("hold");
      });
    });

    const exitTimer = setTimeout(() => {
      setPhase("exit");
    }, 280);

    const doneTimer = setTimeout(() => {
      setVisible(false);
      setPhase("idle");
    }, 600);

    timersRef.current.push(exitTimer, doneTimer);

    return () => {
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  if (!visible) return null;

  const isEntering = phase === "enter";
  const isExiting = phase === "exit";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[48] pointer-events-none flex items-center justify-center bg-[#FAF9F6]/95 dark:bg-[#0B0C10]/95 backdrop-blur-md"
      style={{
        opacity: isEntering ? 0 : isExiting ? 0 : 1,
        transition: isExiting
          ? "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)"
          : "opacity 130ms ease-out",
        willChange: "opacity"
      }}
    >
      <div
        className="flex flex-col items-center text-center"
        style={{
          transform: isEntering
            ? "scale(0.96)"
            : isExiting
            ? "scale(1.02)"
            : "scale(1)",
          transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <img
          src={Logo}
          alt=""
          className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
        />

        <span className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-slate-400 dark:text-slate-500">
          {routeLabel}
        </span>

        {/* Simple Monochrome Loading Bar */}
        <div className="mt-3 w-28 h-[2px] rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-slate-900 dark:bg-slate-100"
            style={{
              transform: isEntering ? "translateX(-100%)" : "translateX(0%)",
              transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default PublicRouteTransition;
