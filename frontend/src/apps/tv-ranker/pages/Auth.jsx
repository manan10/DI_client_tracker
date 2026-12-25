import React from "react";
import { Clapperboard, Star, ListVideo, BarChart3, Film } from "lucide-react";
import StandaloneAppAuth from "../../../shared/components/Auth/StandaloneAppAuth";

const PlottwistAuth = () => {
  return (
    <StandaloneAppAuth
      authBasePath="/shows/auth"
      homePath="/tv-rater"
      brandTitle="plottwist"
      brandBadge="Screen Vault"
      tagline="Personal Cinema & Series Ledger"
      description="Rate every show, rank your favorites, and curate your watchlist."
      icon={Clapperboard}
      features={[
        {
          icon: Star,
          label: "Decile Ratings",
          sub: "Track 0–10 scores with full rating history.",
        },
        {
          icon: ListVideo,
          label: "Ranked Lists",
          sub: "Organize top binges and weekend watchlists.",
        },
        {
          icon: Film,
          label: "Show Catalog",
          sub: "Movies, series, anime, and documentaries.",
        },
        {
          icon: BarChart3,
          label: "Viewing Stats",
          sub: "Genre affinity, origins, and hall of fame.",
        },
      ]}
      theme={{
        pageBg: "bg-[#F8FAFC] text-slate-950",
        heroPanel: "bg-slate-950 text-white",
        iconTile: "bg-pink-600 text-white",
        heroTitle: "text-white",
        heroSub: "text-slate-400",
        heroHeading: "text-white",
        badge: "bg-pink-500/20 text-pink-300 border border-pink-400/30",
        featureCard: "bg-white/5 border-white/10",
        featureIcon: "text-pink-400",
        card: "bg-white border-slate-200",
        tabRail: "bg-slate-100",
        tabActive: "bg-white text-pink-600 shadow-2xs",
        tabInactive: "text-slate-600 hover:text-slate-900",
        input: "bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-500/15",
        primaryBtn: "bg-pink-600 hover:bg-pink-700 text-white shadow-xs",
        link: "text-pink-600",
      }}
    />
  );
};

export default PlottwistAuth;
