import React, { useState } from "react";
import {
  Sparkles,
  MessageSquareQuote,
  BookOpen,
  Globe
} from "lucide-react";
import TabHeader from "../../../../shared/components/TabHeader";
import CreativeStudio from "./marketinghub/CreativeStudio";
import BlogManager from "./marketinghub/BlogManager";
import ObjectionPlaybook from "./marketinghub/ObjectionPlaybook";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिंदी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુ" }
];

const MarketingHub = () => {
  const [activeView, setActiveView] = useState("studio");
  const [lang, setLang] = useState("en");

  return (
    <div className="mkt-sora-root w-full space-y-3.5 sm:space-y-5">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .mkt-sora-root,
        .mkt-sora-root * {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .mkt-sora-root .font-mono,
        .mkt-sora-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      <div className="hidden lg:block">
        <TabHeader
          kicker="Brand & Content Engine"
          title="Marketing"
          accent="Studio"
          description="Generate branded visual posters & multilingual WhatsApp insights from industry topics or your own supplied data."
        />
      </div>

      {/* Unified Sub-Navigation Tabs + Language Switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-white/[0.08]">
        <nav
          className="flex items-center gap-4 sm:gap-6 min-w-0"
          aria-label="Marketing Hub views"
        >
          {[
            {
              id: "studio",
              label: "Creative Studio",
              short: "Studio",
              icon: Sparkles
            },
            {
              id: "blogs",
              label: "Blog Manager",
              short: "Blogs",
              icon: BookOpen
            },
            {
              id: "playbook",
              label: "Objection Playbook",
              short: "Playbook",
              icon: MessageSquareQuote
            }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`relative inline-flex items-center gap-1.5 py-2.5 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-px touch-manipulation ${
                  isActive
                    ? "border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300"
                    : "border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-400"
                  }`}
                />
                <span className="sm:hidden">{tab.short}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Secondary Language Switcher */}
        <div className="inline-flex items-center rounded-xl sm:rounded-md border border-slate-200 dark:border-white/[0.09] bg-slate-50/80 dark:bg-[#16161A] p-0.5 mb-1.5 shrink-0">
          <Globe className="hidden md:block w-3 h-3 text-slate-400 ml-1.5 mr-1" />
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`px-2 sm:px-2.5 py-1 rounded-lg sm:rounded text-[11px] font-semibold transition-colors touch-manipulation cursor-pointer ${
                lang === item.code
                  ? "bg-sky-600 dark:bg-sky-500 text-white shadow-2xs"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
              }`}
            >
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeView === "studio" && <CreativeStudio lang={lang} />}
      {activeView === "blogs" && <BlogManager lang={lang} />}
      {activeView === "playbook" && <ObjectionPlaybook lang={lang} />}
    </div>
  );
};

export default MarketingHub;