import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import HomeHeader from "../components/Home/HomeHeader";
import MarketWatchStrip from "../components/Home/MarketWatchStrip";
import OperationsWorkspace from "../components/Home/OperationsWorkspace";
import BookOverviewRail from "../components/Home/BookOverviewRail";
import MobileWorkspace from "../components/Home/MobileWorkspace";
import InteractionModal from "../components/Shared/InteractionModal";
import NewSubmission from "../components/Operations/Submissions/NewSubmission";
import NewTicketPanel from "../components/Operations/TaskBoard/NewTicketPanel";

import { useApi } from "../../../shared/hooks/useApi";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useTasks } from "../hooks/useTasks";
import { tallyTemplates } from "../utils/tallyTemplates";
import { toTitleCase, TIER_STYLES } from "../components/Home/homeUtils";

import {
  BookOpen,
  Landmark,
  BadgePercent,
  DatabaseZap,
  Settings,
  Globe,
} from "lucide-react";

const DEFAULT_WATCHLIST = [
  "^BSESN",
  "^NSEI",
  "^NSEBANK",
  "^CNXIT",
  "^INDIAVIX",
  "INR=X",
  "GC=F",
];

const Home = () => {
  const { request } = useApi();
  const { user } = useAuth();
  const { tasks, fetchTasks } = useTasks();
  const navigate = useNavigate();

  // Modal & Refresh States
  const [selectedClient, setSelectedClient] = useState(null);
  const [isInteractionOpen, setIsInteractionOpen] = useState(false);
  const [isSubmissionOpen, setIsSubmissionOpen] = useState(false);
  const [isTaskOpen, setIsTaskOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Live Data States
  const [stats, setStats] = useState({
    totalClients: 0,
    totalFamilies: 0,
    totalAUM: 0,
    totalInteractions: 0,
  });
  const [clientsList, setClientsList] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [isTallyOnline, setIsTallyOnline] = useState(false);

  // Market Watchlist States
  const [watchlistSymbols, setWatchlistSymbols] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("market-watchlist-v1"));
      return Array.isArray(saved) && saved.length > 0
        ? saved
        : DEFAULT_WATCHLIST;
    } catch {
      return DEFAULT_WATCHLIST;
    }
  });
  const [marketIndices, setMarketIndices] = useState([]);
  const [marketUpdatedAt, setMarketUpdatedAt] = useState(null);
  const [isMarketRefreshing, setIsMarketRefreshing] = useState(false);

  const fetchMarketIndices = useCallback(
    async (force = false, symbolsOverride = null) => {
      const activeSymbols = symbolsOverride || watchlistSymbols;
      if (!activeSymbols.length) {
        setMarketIndices([]);
        return;
      }
      setIsMarketRefreshing(true);
      try {
        const params = new URLSearchParams();
        params.set("symbols", activeSymbols.join(","));
        if (force) params.set("force", "true");

        const res = await request(`/market/indices?${params.toString()}`);
        if (res?.success && Array.isArray(res.data)) {
          setMarketIndices(res.data);
          setMarketUpdatedAt(res.updatedAt || Date.now());
        }
      } catch {
        if (force) toast.error("Failed to refresh market indices");
      } finally {
        setIsMarketRefreshing(false);
      }
    },
    [request, watchlistSymbols]
  );

  const updateWatchlist = (nextSymbols) => {
    const unique = [...new Set(nextSymbols)].slice(0, 15);
    if (unique.length === 0) {
      toast.error("Keep at least one index in your watchlist");
      return;
    }
    setWatchlistSymbols(unique);
    try {
      localStorage.setItem("market-watchlist-v1", JSON.stringify(unique));
    } catch {
      // ignore storage errors
    }
    fetchMarketIndices(false, unique);
  };

  const handleResetWatchlist = () => {
    updateWatchlist(DEFAULT_WATCHLIST);
    toast.success("Watchlist reset to defaults");
  };

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setRefreshKey((k) => k + 1);
  };

  const loadWorkspace = useCallback(async () => {
    try {
      const [statsRes, clientsRes, submissionsRes, followUpsRes, recentRes] =
        await Promise.all([
          request("/stats/dashboard").catch(() => null),
          request("/clients/").catch(() => null),
          request("/submissions").catch(() => null),
          request("/interactions/pending").catch(() => []),
          request("/interactions/recent").catch(() => []),
        ]);

      if (statsRes) {
        setStats({
          totalClients: statsRes.totalClients || 0,
          totalFamilies: statsRes.totalFamilies || 0,
          totalAUM: statsRes.totalAUM || 0,
          totalInteractions: statsRes.totalInteractions || 0,
        });
      }

      if (clientsRes?.success && Array.isArray(clientsRes.data)) {
        setClientsList(clientsRes.data);
      } else if (Array.isArray(clientsRes)) {
        setClientsList(clientsRes);
      }

      if (submissionsRes?.success && Array.isArray(submissionsRes.data)) {
        setSubmissions(submissionsRes.data);
      } else if (Array.isArray(submissionsRes)) {
        setSubmissions(submissionsRes);
      }

      setFollowUps(Array.isArray(followUpsRes) ? followUpsRes : []);
      setInteractions(Array.isArray(recentRes) ? recentRes : []);

      request("/tally/proxy", "POST", { xml: tallyTemplates.getCompanies() })
        .then((res) => {
          if (res) {
            const matches = [...res.matchAll(/<NAME[^>]*>(.*?)<\/NAME>/g)].map(
              (m) => m[1]
            );
            setIsTallyOnline(
              [...new Set(matches)].filter((n) => !n.includes("migrated-to"))
                .length > 0
            );
          } else {
            setIsTallyOnline(false);
          }
        })
        .catch(() => setIsTallyOnline(false));

      fetchMarketIndices(false);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [request, fetchMarketIndices]);

  useEffect(() => {
    loadWorkspace();
    fetchTasks();
  }, [loadWorkspace, fetchTasks, refreshKey]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetchMarketIndices(false);
    }, 60000);
    return () => clearInterval(timer);
  }, [fetchMarketIndices]);

  // Light desktop shortcut: press 'n' (outside inputs) to log a new interaction
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (isInteractionOpen || isSubmissionOpen || isTaskOpen) return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setSelectedClient(null);
        setIsInteractionOpen(true);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isInteractionOpen, isSubmissionOpen, isTaskOpen]);

  const handleCompleteFollowUp = async (e, id) => {
    if (e) e.stopPropagation();
    try {
      await request(`/interactions/${id}/status`, "PATCH", {
        status: "Completed",
      });
      setFollowUps((prev) => prev.filter((item) => item._id !== id));
      toast.success("Follow-up completed");
    } catch {
      toast.error("Failed to update follow-up status");
    }
  };

  const handleQuickLogForClient = (e, client) => {
    if (e) e.stopPropagation();
    setSelectedClient(client);
    setIsInteractionOpen(true);
  };

  const openNewInteraction = () => {
    setSelectedClient(null);
    setIsInteractionOpen(true);
  };

  const firstName = useMemo(() => {
    if (!user?.name) return null;
    return toTitleCase(user.name.trim().split(/\s+/)[0]);
  }, [user]);

  const wealthInsights = useMemo(() => {
    const avgFamilyAUM =
      stats.totalFamilies > 0 ? stats.totalAUM / stats.totalFamilies : 0;

    const topClients = [...clientsList]
      .filter((c) => (c.aum || 0) > 0)
      .sort((a, b) => (b.aum || 0) - (a.aum || 0))
      .slice(0, 6);

    const maxClientAUM = topClients[0]?.aum || 1;

    const tiers = { Diamond: 0, Gold: 0, Silver: 0, Bronze: 0 };
    const tierAUM = { Diamond: 0, Gold: 0, Silver: 0, Bronze: 0 };
    clientsList.forEach((c) => {
      if (tiers[c.category] !== undefined) {
        tiers[c.category] += 1;
        tierAUM[c.category] += Number(c.aum) || 0;
      }
    });
    const totalTiered = Object.values(tiers).reduce((sum, n) => sum + n, 0);

    const tierChartData = ["Diamond", "Gold", "Silver", "Bronze"].map(
      (tier) => ({
        tier,
        clients: tiers[tier],
        aumCr: Number((tierAUM[tier] / 10000000).toFixed(2)),
        rawAum: tierAUM[tier],
        color: TIER_STYLES[tier].hex,
      })
    );

    return {
      avgFamilyAUM,
      topClients,
      maxClientAUM,
      tiers,
      tierAUM,
      totalTiered,
      tierChartData,
    };
  }, [clientsList, stats]);

  const submissionStats = useMemo(() => {
    const totalAmount = submissions.reduce(
      (sum, s) => sum + (Number(s.amount) || 0),
      0
    );
    return {
      count: submissions.length,
      totalAmount,
      recent: submissions.slice(0, 6),
    };
  }, [submissions]);

  const activeTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== "COMPLETED")
        .sort((a, b) => {
          const order = { IN_PROGRESS: 1, PENDING_CLIENT: 2, BACKLOG: 3 };
          return (order[a.status] || 4) - (order[b.status] || 4);
        }),
    [tasks]
  );

  const inProgressCount = useMemo(
    () => activeTasks.filter((t) => t.status === "IN_PROGRESS").length,
    [activeTasks]
  );

  const overdueCount = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return followUps.filter((item) => {
      if (!item.followUpDate) return false;
      const d = new Date(item.followUpDate);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate()) < today;
    }).length;
  }, [followUps]);

  const topQuickLinks = useMemo(
    () => [
      {
        label: "Client Directory",
        shortLabel: "Directory",
        icon: BookOpen,
        onClick: () => navigate("/directory"),
      },
      {
        label: "Bank Accounts",
        shortLabel: "Banks",
        icon: Landmark,
        onClick: () =>
          navigate("/accounts", { state: { activeTab: "balances" } }),
      },
      {
        label: "Commissions",
        shortLabel: "Commissions",
        icon: BadgePercent,
        onClick: () =>
          navigate("/accounts", { state: { activeTab: "commissions" } }),
      },
      {
        label: "Tally Sync",
        shortLabel: "Tally Sync",
        icon: DatabaseZap,
        onClick: () => navigate("/accounts", { state: { activeTab: "audit" } }),
      },
      {
        label: "Public Website",
        shortLabel: "Website",
        icon: Globe,
        external: true,
        onClick: () => window.open("/home", "_blank", "noopener,noreferrer"),
      },
      {
        label: "Settings",
        shortLabel: "Settings",
        icon: Settings,
        onClick: () => navigate("/settings"),
      },
    ],
    [navigate]
  );

  return (
    <div className="home-split min-h-screen flex flex-col bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .home-split,
        .home-split * {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .home-split .font-mono,
        .home-split .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
        @keyframes ticker-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .ticker-track {
          display: flex;
          width: max-content;
          animation: ticker-marquee 70s linear infinite;
        }
        .ticker-wrap:hover .ticker-track {
          animation-play-state: paused;
        }
      `}</style>


      {/* MOBILE-FIRST STANDALONE WORKSPACE (< lg) */}
      <MobileWorkspace
        firstName={firstName}
        isTallyOnline={isTallyOnline}
        marketIndices={marketIndices}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={triggerRefresh}
        stats={stats}
        wealthInsights={wealthInsights}
        submissionStats={submissionStats}
        interactions={interactions}
        followUps={followUps}
        overdueCount={overdueCount}
        activeTasks={activeTasks}
        quickLinks={topQuickLinks}
        onOpenInteraction={openNewInteraction}
        onOpenSubmission={() => setIsSubmissionOpen(true)}
        onOpenTask={() => setIsTaskOpen(true)}
        onCompleteFollowUp={handleCompleteFollowUp}
        onQuickLogForClient={handleQuickLogForClient}
      />

      {/* DESKTOP WORKSPACE (>= lg) */}
      <div className="hidden lg:flex flex-col flex-1">
        <HomeHeader
          firstName={firstName}
          isTallyOnline={isTallyOnline}
          isRefreshing={isRefreshing}
          onRefresh={triggerRefresh}
          onOpenInteraction={openNewInteraction}
          onOpenSubmission={() => setIsSubmissionOpen(true)}
          onOpenTask={() => setIsTaskOpen(true)}
          quickLinks={topQuickLinks}
        />

        <MarketWatchStrip
          marketIndices={marketIndices}
          marketUpdatedAt={marketUpdatedAt}
          isMarketRefreshing={isMarketRefreshing}
          watchlistSymbols={watchlistSymbols}
          onRefetch={() => fetchMarketIndices(true)}
          onUpdateWatchlist={updateWatchlist}
          onResetWatchlist={handleResetWatchlist}
        />

        <div className="flex flex-1 w-full max-w-[1460px] mx-auto">
          <OperationsWorkspace
            isLoading={isLoading}
            stats={stats}
            submissionStats={submissionStats}
            interactions={interactions}
            followUps={followUps}
            overdueCount={overdueCount}
            activeTasks={activeTasks}
            inProgressCount={inProgressCount}
            onOpenInteraction={openNewInteraction}
            onOpenSubmission={() => setIsSubmissionOpen(true)}
            onCompleteFollowUp={handleCompleteFollowUp}
          />

          <BookOverviewRail
            isLoading={isLoading}
            stats={stats}
            wealthInsights={wealthInsights}
            onQuickLogForClient={handleQuickLogForClient}
          />
        </div>
      </div>

      {/* GLOBAL MODALS */}
      <InteractionModal
        key={selectedClient?._id || "new-interaction"}
        isOpen={isInteractionOpen}
        onClose={() => setIsInteractionOpen(false)}
        onRefresh={triggerRefresh}
        initialClient={selectedClient}
      />

      <NewSubmission
        isOpen={isSubmissionOpen}
        onClose={() => setIsSubmissionOpen(false)}
        onCreated={triggerRefresh}
      />

      <NewTicketPanel
        isOpen={isTaskOpen}
        onClose={() => setIsTaskOpen(false)}
        onCreated={triggerRefresh}
      />
    </div>
  );
};

export default Home;