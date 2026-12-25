import React from "react";
import { UtensilsCrossed, Flame, Scale, Sparkles, BookOpen } from "lucide-react";
import StandaloneAppAuth from "../../../shared/components/Auth/StandaloneAppAuth";

const SousChefAuth = () => {
  return (
    <StandaloneAppAuth
      authBasePath="/recipes/auth"
      homePath="/sous-chef/recipes"
      brandTitle="SOUS CHEF"
      brandBadge="शाही रसोई"
      tagline="Culinary & Recipe Vault • Est. 2026"
      description="Curate family recipes, scale portions, and cook hands-free."
      icon={UtensilsCrossed}
      features={[
        {
          icon: BookOpen,
          label: "Recipe Ledger",
          sub: "Broadsheet, bistro, and banquet views.",
        },
        {
          icon: Scale,
          label: "Portion Scaler",
          sub: "Adjust servings and ingredients on the fly.",
        },
        {
          icon: Sparkles,
          label: "Smart Pantry",
          sub: "Match recipes to ingredients on hand.",
        },
        {
          icon: Flame,
          label: "Cook Mode",
          sub: "Step-by-step timers and mise en place.",
        },
      ]}
      theme={{
        pageBg: "bg-[#FAF9F6] text-[#1C1917]",
        heroPanel: "bg-[#1C1917] text-[#FAF9F6]",
        iconTile: "bg-amber-500 text-[#1C1917]",
        heroTitle: "text-[#FAF9F6]",
        heroSub: "text-stone-400",
        heroHeading: "text-[#FAF9F6]",
        badge: "bg-amber-500/15 text-amber-300 border border-amber-400/30",
        featureCard: "bg-white/5 border-white/10",
        featureIcon: "text-amber-400",
        card: "bg-white border-stone-200",
        tabRail: "bg-stone-100",
        tabActive: "bg-white text-[#1C1917] shadow-2xs",
        tabInactive: "text-stone-600 hover:text-stone-900",
        input: "bg-stone-50 border-stone-200 text-stone-900 focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-600/15",
        primaryBtn: "bg-[#1C1917] hover:bg-stone-800 text-amber-300 shadow-xs",
        link: "text-amber-700",
      }}
    />
  );
};

export default SousChefAuth;
