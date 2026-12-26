import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { useApi } from "../../../shared/hooks/useApi";

import AnalyticsHeader from "../components/Analytics/AnalyticsHeader";
import AnalyticsHero from "../components/Analytics/AnalyticsHero";
import CategoryDistribution from "../components/Analytics/CategoryDistribution";
import TimelineTrendChart from "../components/Analytics/TimelineTrendChart";

const formatINR = (num) => new Intl.NumberFormat("en-IN").format(num || 0);

const ExpenseAnalytics = () => {
  const { request } = useApi();
  const { refreshKey } = useOutletContext() || {};

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );

  // States for Categories & Historical Trends
  const [allCategories, setAllCategories] = useState([]);
  const [trendHistorical, setTrendHistorical] = useState([]);
  const [isTrendLoading, setIsTrendLoading] = useState(false);

  // Pagination for Category Breakdown
  const [categoryPage, setCategoryPage] = useState(1);

  // Active Category Filter for Trend Chart
  const [trendCategory, setTrendCategory] = useState("All Categories");

  // Load Warm Household Typography Suite (Lora + Nunito Sans + IBM Plex Mono)
  useEffect(() => {
    const linkId = "kharcha-paani-sage-fonts";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:wght@600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // 1. Fetch Global Categories for Tree Filter
  useEffect(() => {
    const fetchGlobalCategories = async () => {
      try {
        const res = await request("/categories/tree").catch(() =>
          request("/categories/tree"),
        );
        const treeData = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : [];

        if (treeData && treeData.length > 0) {
          let flatList = [];
          treeData.forEach((parent) => {
            flatList.push(parent.label);
            if (parent.subCategories && parent.subCategories.length > 0) {
              parent.subCategories.forEach((sub) => flatList.push(sub.label));
            }
          });
          setAllCategories([...new Set(flatList)]);
        }
      } catch (e) {
        console.error("Failed to fetch category tree", e);
      }
    };
    fetchGlobalCategories();
  }, [request]);

  // 2. Fetch Selected Month Analytics
  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const month = selectedDate.getMonth() + 1;
      const year = selectedDate.getFullYear();
      const res = await request(
        `/spending/analytics?month=${month}&year=${year}`,
      );
      if (res?.success) {
        setData(res);
        setCategoryPage(1);
      }
    } catch (e) {
      console.error("Sync Failed", e);
    } finally {
      setLoading(false);
    }
  }, [request, selectedDate]);

  // 3. Fetch Historical Data (Trailing 6 Months)
  const fetchHistory = useCallback(async () => {
    setIsTrendLoading(true);
    try {
      const promises = [];
      const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];

      for (let i = 5; i >= 0; i--) {
        let d = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth() - i,
          1,
        );
        let m = d.getMonth() + 1;
        let y = d.getFullYear();

        promises.push(
          request(`/spending/analytics?month=${m}&year=${y}`)
            .then((res) => ({
              label: `${months[d.getMonth()]} '${y.toString().substring(2)}`,
              data: res,
            }))
            .catch(() => ({
              label: `${months[d.getMonth()]} '${y.toString().substring(2)}`,
              data: null,
            })),
        );
      }

      const results = await Promise.all(promises);
      setTrendHistorical(results);
    } catch (e) {
      console.error("Failed to fetch history", e);
    } finally {
      setIsTrendLoading(false);
    }
  }, [selectedDate, request]);

  useEffect(() => {
    fetchAnalytics();
    fetchHistory();
  }, [fetchAnalytics, fetchHistory, refreshKey]);

  const handleForceRefresh = () => {
    fetchAnalytics();
    fetchHistory();
  };

  const changeMonth = (offset) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setSelectedDate(newDate);
  };

  const activeCategories = useMemo(
    () => (data?.categoryWise || []).slice().sort((a, b) => b.amount - a.amount),
    [data?.categoryWise],
  );

  const totalSpend = data?.aggregated?.monthNetSpend || 0;

  const dropdownOptions = useMemo(() => {
    const activeCategoryLabels = activeCategories.map((c) => c.category);
    return [...new Set([...allCategories, ...activeCategoryLabels])];
  }, [allCategories, activeCategories]);

  const trendData = useMemo(() => {
    return trendHistorical.map((hist) => {
      let amount = 0;
      if (hist.data && hist.data.success) {
        if (trendCategory === "All Categories") {
          amount = hist.data.aggregated?.monthNetSpend || 0;
        } else {
          const cat = hist.data.categoryWise?.find(
            (c) => c.category === trendCategory,
          );
          amount = cat ? cat.amount : 0;
        }
      }
      return { label: hist.label, amount };
    });
  }, [trendHistorical, trendCategory]);

  const maxTrendAmount = useMemo(
    () => Math.max(...trendData.map((d) => d.amount), 1),
    [trendData],
  );

  if (loading && !data) {
    return (
      <div
        style={{ fontFamily: "'Nunito Sans', sans-serif" }}
        className="fixed inset-0 bg-[var(--exp-bg)] z-50 flex flex-col items-center justify-center p-6"
      >
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--exp-border)] border-t-[var(--exp-accent)] mb-3" />
        <p className="text-xs font-semibold text-[var(--exp-ink-muted)] text-center">
          Loading analytics...
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        fontFamily: "'Nunito Sans', sans-serif",
        "--kp-font-title": "'Lora', serif",
        "--kp-font-body": "'Nunito Sans', sans-serif",
        "--kp-font-mono": "'IBM Plex Mono', monospace",
      }}
      className="min-h-screen bg-[var(--exp-bg)] text-[var(--exp-ink)] selection:bg-[var(--exp-accent-glow)] text-left transition-colors duration-200 pb-32 kp-page-enter"
    >
      {/* Section 1: Unified Header & Month Totals */}
      <AnalyticsHeader
        selectedDate={selectedDate}
        onChangeMonth={changeMonth}
        data={data}
        onRefresh={handleForceRefresh}
        isRefreshing={loading || isTrendLoading}
      />

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7 space-y-6 lg:space-y-7 min-w-0">
        {/* Section 2: Account Outflows */}
        <section className="w-full">
          <AnalyticsHero data={data} loading={loading} />
        </section>

        {/* Section 3: Category Breakdown & 6-Month Trend */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch min-w-0">
          <CategoryDistribution
            categories={activeCategories}
            totalSpend={totalSpend}
            categoryPage={categoryPage}
            onPageChange={setCategoryPage}
            onSelectCategory={setTrendCategory}
            formatINR={formatINR}
          />

          <TimelineTrendChart
            trendData={trendData}
            maxTrendAmount={maxTrendAmount}
            isTrendLoading={isTrendLoading}
            trendCategory={trendCategory}
            onSelectCategory={setTrendCategory}
            dropdownOptions={dropdownOptions}
            formatINR={formatINR}
          />
        </section>
      </main>
    </div>
  );
};

export default ExpenseAnalytics;