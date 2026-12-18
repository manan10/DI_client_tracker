import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";

const DEFAULT_DISCLAIMER =
  "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All figures, return rates, examples, and projections shown on this website are purely hypothetical and arithmetic illustrations for investor education and planning purposes only—they do not represent actual scheme performance or assured outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns.";

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Blogs", to: "/blogs" },
  { label: "Tools", to: "/investor-tools" },
  { label: "About Us", to: "/about-us" },
  { label: "Contact Us", to: "/contact" }
];

const COMPLIANCE_LINKS = [
  {
    label: "SID / SAI / KIM",
    href: "https://www.amfiindia.com/research-information/other-data/scheme-information-document"
  },
  {
    label: "AMFI Code of Conduct",
    href: "https://www.amfiindia.com/distributor-corner/code-of-conduct"
  },
  {
    label: "SEBI SCORES",
    href: "https://scores.sebi.gov.in/"
  },
  {
    label: "SMART ODR",
    href: "https://smartodr.in/"
  }
];

const Footer = ({
  disclaimer = DEFAULT_DISCLAIMER,
  maxWidthClass = "w-full",
  arnInitialRegistration = "12-02-2003",
  arnValidUntil = "01-01-2028"
}) => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const [disclosureExpanded, setDisclosureExpanded] = useState(false);

  const visibleLinks = FOOTER_LINKS.filter((link) => {
    if (link.to === "/" && (pathname === "/" || pathname === "/home")) {
      return false;
    }
    return pathname !== link.to;
  });

  return (
    <footer className="w-full border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0C10] mt-auto">
      <div
        className={`${maxWidthClass} mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 py-5 sm:py-9`}
      >
        {/* Top Row: Firm Identity & Primary Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-100 dark:border-white/5">
          <div>
            <p className="font-serif text-base sm:text-lg text-slate-950 dark:text-white">
              Dalal Investments
            </p>
            <p className="font-sans text-[11.5px] sm:text-[13px] text-slate-600 dark:text-zinc-300 mt-0.5 leading-snug">
              Uday Ashokbhai Dalal • AMFI-Registered Mutual Fund Distributor •{" "}
              <span className="font-semibold text-slate-800 dark:text-zinc-100">
                ARN-6217
              </span>
            </p>
            <p className="font-sans text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 mt-0.5 sm:mt-1">
              {arnInitialRegistration && (
                <>
                  Date of Initial Registration:{" "}
                  <span className="font-medium text-slate-700 dark:text-zinc-300">
                    {arnInitialRegistration}
                  </span>{" "}
                  •{" "}
                </>
              )}
              Current Validity:{" "}
              <span className="font-medium text-slate-700 dark:text-zinc-300">
                {arnValidUntil}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-x-6 sm:gap-y-2 font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400">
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

        {/* Middle Row: Privacy, Regulatory & Investor Grievance Links */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:gap-x-5 sm:gap-y-2 py-2.5 sm:py-3.5 border-b border-slate-100 dark:border-white/5 font-sans text-[11px] sm:text-xs font-medium text-slate-500 dark:text-zinc-400">
          <span className="uppercase tracking-wider text-[10px] sm:text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
            Disclosures &amp; Redressal:
          </span>
          <Link
            to="/privacy-policy"
            className="hover:text-slate-950 dark:hover:text-white underline decoration-slate-300 dark:decoration-white/20 underline-offset-2 transition-colors"
          >
            Privacy Policy
          </Link>
          {COMPLIANCE_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-950 dark:hover:text-white underline decoration-slate-300 dark:decoration-white/20 underline-offset-2 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Bottom Row: Statutory Disclaimer & Copyright */}
        <div className="mt-3 sm:mt-5">
          <p
            className={`font-sans text-[11.5px] sm:text-[13px] text-slate-600 dark:text-zinc-400 leading-relaxed ${
              disclosureExpanded ? "" : "line-clamp-2 sm:line-clamp-none"
            }`}
          >
            {disclaimer}
          </p>
          <button
            type="button"
            onClick={() => setDisclosureExpanded((prev) => !prev)}
            className="sm:hidden mt-1.5 inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-emerald-800 dark:text-emerald-400 cursor-pointer"
          >
            <span>
              {disclosureExpanded
                ? "Hide full disclosure"
                : "Read full statutory disclosure"}
            </span>
            <ChevronDown
              size={13}
              className={`transition-transform duration-200 ${
                disclosureExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <p className="mt-2.5 sm:mt-3 font-sans text-[11px] sm:text-xs text-slate-400 dark:text-zinc-500">
          © {new Date().getFullYear()} Dalal Investments. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;