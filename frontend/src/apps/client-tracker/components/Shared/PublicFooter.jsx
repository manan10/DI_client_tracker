import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../../shared/hooks/useAuth";

const DEFAULT_DISCLAIMER =
  "Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance is not an indicator of future returns. Dalal Investments (ARN-6217) is an AMFI-Registered Mutual Fund Distributor.";

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "Blogs", to: "/blogs" },
  { label: "Tools", to: "/investor-tools" },
  { label: "About & Services", to: "/about-us" },
  { label: "Book a Checkup", to: "/consult" }
];

const PublicFooter = ({
  disclaimer = DEFAULT_DISCLAIMER,
  maxWidthClass = "max-w-[1280px]"
}) => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();

  const visibleLinks = FOOTER_LINKS.filter((link) => {
    if (link.to === "/" && (pathname === "/" || pathname === "/home")) {
      return false;
    }
    return pathname !== link.to;
  });

  return (
    <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0C10] mt-auto">
      <div className={`${maxWidthClass} mx-auto px-4 sm:px-8 lg:px-12 py-7 sm:py-8`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-white/5">
          <div>
            <p className="font-serif text-base sm:text-lg text-slate-950 dark:text-white">
              Dalal Investments
            </p>
            <p className="font-sans text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Uday Ashokbhai Dalal • AMFI Registered Mutual Fund Distributor •{" "}
              <span className="font-semibold">ARN-6217</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400">
            {visibleLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to={isAuthenticated ? "/app-picker" : "/login"}
              className="text-slate-400 dark:text-zinc-500 hover:text-slate-950 dark:hover:text-white transition-colors"
            >
              {isAuthenticated ? "Team Portal" : "Staff Login"}
            </Link>
          </div>
        </div>

        <p className="mt-4 sm:mt-5 font-sans text-[11px] text-slate-500 dark:text-zinc-500 leading-relaxed">
          {disclaimer}
        </p>
      </div>
    </footer>
  );
};

export default PublicFooter;
