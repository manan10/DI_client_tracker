import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

import ShowNavbar from '../components/ShowNavbar';
import HomeHeroBanner from '../components/Home/HomeHeroBanner';
import HomeShowCatalog from '../components/Home/HomeShowCatalog';

const BulkImportModal = lazy(() => import('../components/BulkImportModal'));
const ScoreHistoryModal = lazy(() => import('../components/ScoreHistoryModal'));
const AddRatingModal = lazy(() => import('../components/AddRatingModal'));

const categorizeShow = (item) => {
  const genres = (item.show?.genres || []).map((g) => g.toLowerCase());
  const type = String(item.show?.type || '').toUpperCase();
  const title = String(item.show?.title || '').toLowerCase();

  if (
    type === 'ANIME' ||
    genres.includes('anime') ||
    genres.includes('animation') ||
    title.includes('one piece') ||
    title.includes('attack on titan')
  ) {
    return 'ANIME';
  }

  if (
    genres.includes('indian') ||
    genres.includes('hindi') ||
    genres.includes('regional') ||
    item.region === 'INDIAN'
  ) {
    return 'INDIAN';
  }

  return 'HOLLYWOOD';
};

const ShowRaterHome = () => {
  const { request } = useApi();

  // Primary Data
  const [ratings, setRatings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Category Filter: 'ALL' | 'INDIAN' | 'HOLLYWOOD' | 'ANIME'
  const [activeCategory, setActiveCategory] = useState('ALL');

  // Tier Filter: 'ALL' | 'GOD_TIER' | 'ACCLAIMED' | 'BANGER' | 'CASUAL' | 'FAVORITES' | 'WATCHLIST'
  const [tierFilter, setTierFilter] = useState('ALL');

  // Status Filter: 'ALL' | 'COMPLETED' | 'WATCHING' | 'PLAN_TO_WATCH' | 'DROPPED'
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Strictly first 3 layouts: 'CARDS' | 'COMPACT_TILES' | 'LIST'
  const [layoutView, setLayoutView] = useState('CARDS');

  // Sorting: 'RATING_DESC' | 'RATING_ASC' | 'TITLE' | 'RECENT' | 'YEAR_DESC'
  const [sortBy, setSortBy] = useState('RATING_DESC');

  // Modals
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeItemForEdit, setActiveItemForEdit] = useState(null);

  const fetchRatings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await request('/shows/ratings/my?sort=-rating');
      if (res?.success) {
        setRatings(res.data || []);
      } else {
        setRatings([]);
      }
    } catch (err) {
      console.error('Failed to load shows:', err);
      toast.error('Failed to load ratings vault');
    } finally {
      setIsLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const handleToggleFavorite = async (e, ratingId) => {
    e.stopPropagation();
    try {
      const res = await request(`/shows/ratings/${ratingId}/favorite`, 'PATCH');
      if (res?.success) {
        setRatings((prev) =>
          prev.map((item) =>
            item._id === ratingId ? { ...item, isFavorite: res.isFavorite } : item
          )
        );
      }
    } catch {
      toast.error('Could not toggle favorite');
    }
  };

  const filteredShows = useMemo(() => {
    return ratings
      .filter((item) => {
        const title = item.show?.title?.toLowerCase() || '';
        const genres = item.show?.genres?.map((g) => g.toLowerCase()) || [];
        const query = searchQuery.toLowerCase().trim();

        const matchesSearch = title.includes(query) || genres.some((g) => g.includes(query));
        if (!matchesSearch) return false;

        const showCategory = categorizeShow(item);
        if (activeCategory !== 'ALL' && showCategory !== activeCategory) {
          return false;
        }

        if (statusFilter !== 'ALL' && item.status !== statusFilter) {
          return false;
        }

        if (tierFilter === 'FAVORITES') return item.isFavorite;
        if (tierFilter === 'WATCHLIST') return item.status === 'PLAN_TO_WATCH';
        if (tierFilter === 'GOD_TIER') return item.rating >= 9.0;
        if (tierFilter === 'ACCLAIMED') return item.rating >= 8.5 && item.rating < 9.0;
        if (tierFilter === 'BANGER') return item.rating >= 8.0 && item.rating < 8.5;
        if (tierFilter === 'CASUAL') return item.rating > 0 && item.rating < 8.0;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'RATING_DESC') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'RATING_ASC') return (a.rating || 0) - (b.rating || 0);
        if (sortBy === 'TITLE') return (a.show?.title || '').localeCompare(b.show?.title || '');
        if (sortBy === 'RECENT') return new Date(b.updatedAt) - new Date(a.updatedAt);
        if (sortBy === 'YEAR_DESC') {
          return (b.show?.releaseYear ?? b.show?.year ?? 0) - (a.show?.releaseYear ?? a.show?.year ?? 0);
        }
        return 0;
      });
  }, [ratings, searchQuery, activeCategory, tierFilter, statusFilter, sortBy]);

  // Single-pass O(n) stats computation
  const stats = useMemo(() => {
    let completed = 0;
    let godTierCount = 0;
    let ratedSum = 0;
    let ratedCount = 0;
    let indianCount = 0;
    let hollywoodCount = 0;
    let animeCount = 0;

    for (const r of ratings) {
      if (r.status === 'COMPLETED') completed += 1;
      if (r.rating >= 9.0) godTierCount += 1;
      if (r.rating > 0) {
        ratedSum += r.rating;
        ratedCount += 1;
      }
      const cat = categorizeShow(r);
      if (cat === 'INDIAN') indianCount += 1;
      else if (cat === 'ANIME') animeCount += 1;
      else hollywoodCount += 1;
    }

    return {
      total: ratings.length,
      completed,
      godTierCount,
      avgScore: ratedCount > 0 ? (ratedSum / ratedCount).toFixed(1) : '0.0',
      indianCount,
      hollywoodCount,
      animeCount,
    };
  }, [ratings]);

  return (
    <div
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif",
      }}
      className="min-h-screen bg-[#F8FAFC] dark:bg-[#1B2230] text-slate-950 dark:text-stone-100 font-sans selection:bg-pink-500/20 selection:text-slate-950 dark:selection:bg-pink-500/30 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-16 relative overflow-x-hidden"
    >      
      {/* Background Atmosphere */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-pink-500/10 dark:from-pink-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Top Navbar */}
      <ShowNavbar
        onOpenImport={() => setIsImportOpen(true)}
        onOpenAddShow={() => setIsCreateOpen(true)}
      />

      <main className="relative z-10 w-full max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-12 pt-3 sm:pt-6 flex flex-col gap-4 sm:gap-6">
        
        {/* Unified Command Slate: Combined Banner + Integrated Control Bar */}
        <HomeHeroBanner
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          layoutView={layoutView}
          onLayoutChange={setLayoutView}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          tierFilter={tierFilter}
          onTierChange={setTierFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          stats={stats}
          totalVisible={filteredShows.length}
        />

        {/* Catalog Content Deck */}
        <HomeShowCatalog
          filteredShows={filteredShows}
          layoutView={layoutView}
          isLoading={isLoading}
          categorizeShow={categorizeShow}
          onSelectItem={setActiveItemForEdit}
          onToggleFavorite={handleToggleFavorite}
        />

      </main>

      {/* Modals */}
      <Suspense fallback={null}>
        {isImportOpen && (
          <BulkImportModal
            isOpen={isImportOpen}
            onClose={() => setIsImportOpen(false)}
            onImportComplete={fetchRatings}
          />
        )}

        {isCreateOpen && (
          <AddRatingModal
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            onCreated={fetchRatings}
          />
        )}

        {activeItemForEdit && (
          <ScoreHistoryModal
            item={activeItemForEdit}
            isOpen={Boolean(activeItemForEdit)}
            onClose={() => setActiveItemForEdit(null)}
            onUpdated={fetchRatings}
          />
        )}
      </Suspense>
    </div>
  );
};

export default ShowRaterHome;