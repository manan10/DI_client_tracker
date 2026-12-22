import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  ArrowLeft, Plus, Search, X, Loader2, Sparkles, 
  Trash2, RefreshCw, Layers, Lock, Globe,
  ArrowUpDown, Edit3, AlertTriangle, Tv, ChevronUp, ChevronDown,
  MessageSquare, Film, Heart, Bookmark, PlayCircle, CheckCircle2,
  PauseCircle, XCircle
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import AddRatingModal from '../components/AddRatingModal';
import BulkImportModal from '../components/BulkImportModal';
import ListFormDrawer from '../components/Lists/ListFormDrawer';
import AddShowsDrawer from '../components/Lists/AddShowsDrawer';

const ListDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { request, loading: apiLoading } = useApi();

  // Primary State
  const [list, setList] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Drawers & Modals
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [isAddShowsOpen, setIsAddShowsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  // In-line note editing state
  const [editingNoteShowId, setEditingNoteShowId] = useState(null);
  const [noteInputText, setNoteInputText] = useState('');

  const fetchListDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await request(`/lists/${id}`, 'GET');
      if (res?.success && res.data) {
        setList(res.data);
      } else if (res?._id) {
        setList(res);
      } else {
        toast.error(res?.message || 'Failed to load list details');
      }
    } catch (err) {
      console.error('Fetch list error:', err);
      toast.error('Failed to load list details');
    } finally {
      setIsLoading(false);
    }
  }, [id, request]);

  useEffect(() => {
    fetchListDetails();
  }, [fetchListDetails]);

  const isSystem = Boolean(list?.isSystem);

  // Extract show IDs currently in list for the AddShowsDrawer
  const existingShowIds = useMemo(() => {
    if (!list?.items) return [];
    return list.items.map((item) => item.show?._id || item.show);
  }, [list]);

  // In-page search filter
  const filteredListItems = useMemo(() => {
    if (!list?.items) return [];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return list.items;

    return list.items.filter((item) => {
      const title = (item.show?.title || '').toLowerCase();
      const note = (item.note || '').toLowerCase();
      const genreMatch = Array.isArray(item.show?.genres) && item.show.genres.some((g) => g.toLowerCase().includes(q));
      return title.includes(q) || note.includes(q) || genreMatch;
    });
  }, [list, searchQuery]);

  const handleRemoveShow = async (showId, showTitle) => {
    if (isSystem) return;
    try {
      const res = await request(`/lists/${id}/items/${showId}`, 'DELETE');
      if (res?.success && res.data) {
        setList(res.data);
        toast.success(`Removed "${showTitle || 'Show'}" from list`);
      } else {
        toast.error(res?.message || 'Failed to remove show');
      }
    } catch (err) {
      console.error('Remove show error:', err);
      toast.error(err.message || 'Error removing show');
    }
  };

  const handleMoveOrder = async (index, direction) => {
    if (isSystem || !list?.items) return;
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.items.length) return;

    const reordered = [...list.items];
    const [movedItem] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, movedItem);

    setList((prev) => ({
      ...prev,
      items: reordered.map((item, idx) => ({ ...item, order: idx + 1 }))
    }));

    try {
      const orderedShowIds = reordered.map((item) => item.show?._id || item.show);
      const res = await request(`/lists/${id}/reorder`, 'PUT', { orderedShowIds });
      if (res?.success && res.data) {
        setList(res.data);
      }
    } catch (err) {
      console.error('Reorder error:', err);
      toast.error('Failed to sync reordered positions');
      fetchListDetails();
    }
  };

  const handleSaveShowNote = async (showId) => {
    if (isSystem || !list?.items) return;
    try {
      const updatedItems = list.items.map((item) => {
        if (String(item.show?._id || item.show) === String(showId)) {
          return { ...item, note: noteInputText.trim() };
        }
        return item;
      });

      const res = await request(`/lists/${id}`, 'PUT', { items: updatedItems });
      if (res?.success && res.data) {
        setList(res.data);
        toast.success('Note updated');
        setEditingNoteShowId(null);
        setNoteInputText('');
      } else {
        toast.error(res?.message || 'Failed to save note');
      }
    } catch (err) {
      console.error('Note update error:', err);
      toast.error(err.message || 'Error saving note');
    }
  };

  const handleDeleteList = async () => {
    if (isSystem) return;
    try {
      const res = await request(`/lists/${id}`, 'DELETE');
      if (res?.success || res?._id) {
        toast.success(`List "${list.title}" deleted`);
        navigate('/tv-rater/lists');
      } else {
        toast.error(res?.message || 'Failed to delete list');
      }
    } catch (err) {
      console.error('Delete list error:', err);
      toast.error(err.message || 'Error deleting list');
    }
  };

  const totalItemsCount = list?.items?.length || 0;

  useNavbarActions({
    onPrimary: () => setIsRatingModalOpen(true),
    primaryLabel: 'Add Rating',
  });

  return (
    <div
      className="min-h-screen bg-[var(--tv-bg)] text-[var(--tv-ink)] font-sans selection:bg-[var(--tv-accent-glow)] selection:text-[var(--tv-ink)] transition-colors duration-300 pb-20 relative overflow-x-hidden"
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      
      {/* Precision Ambient Background */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-[var(--tv-accent-glow)] via-transparent to-transparent pointer-events-none" />

      <main className="relative z-10 w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 flex flex-col gap-5">

        {/* ========================================================================= */}
        {/* 1. TACTILE BACK BUTTON & EDITORIAL HEADER                                 */}
        {/* ========================================================================= */}
        <section className="relative w-full pt-1 font-sans select-none">
          
          <div className="mb-3">
            <button
              type="button"
              onClick={() => navigate('/tv-rater/lists')}
              className="group inline-flex items-center gap-2.5 px-3.5 py-2 bg-[var(--tv-surface)] hover:bg-[var(--tv-surface-alt)] text-[var(--tv-ink)] border border-[var(--tv-border)] border-b-[3px] active:border-b active:translate-y-[2px] transition-all cursor-pointer rounded-xs shadow-xs select-none"
              title="Back to Show Lists"
            >
              <div className="w-5 h-5 flex items-center justify-center bg-[var(--tv-surface-alt)] text-[var(--tv-ink-muted)] group-hover:text-[var(--tv-accent)] transition-colors pointer-events-none rounded-2xs">
                <ArrowLeft size={13} strokeWidth={2.5} className="group-hover:-translate-x-0.5 transition-transform" />
              </div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                Back to Lists
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 sm:pb-5">
            
            <div className="space-y-2 max-w-3xl min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-2xs bg-[var(--tv-surface-alt)] border border-[var(--tv-border)] shadow-2xs">
                <Sparkles size={10} className="text-[var(--tv-accent)] animate-pulse" />
                <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-[var(--tv-ink)]">
                  {isSystem ? 'System Default Vault' : 'Curated Custom Dossier'}
                </span>
              </div>

              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-normal uppercase tracking-[0.02em] text-[var(--tv-ink)] leading-[1.04]"
                style={{ fontFamily: "'Bungee', sans-serif" }}
              >
                {list?.title ? (
                  <>
                    {list.title.split(' ').slice(0, -1).join(' ')}{' '}
                    <span className="text-[var(--tv-accent-text)]">
                      {list.title.split(' ').slice(-1)}
                    </span>
                  </>
                ) : (
                  'List Details'
                )}
              </h1>

              <p className="text-xs sm:text-sm text-[var(--tv-ink-muted)] font-medium leading-relaxed max-w-2xl">
                {list?.description || 'Curated series collection.'}
              </p>
            </div>

            {/* Right: Actions Cluster (Disabled on System Lists) */}
            {!isSystem ? (
              <div className="self-start sm:self-end shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddShowsOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--tv-accent)] hover:bg-[var(--tv-accent-hover)] text-[var(--tv-ink-inverse)] text-xs font-mono font-bold uppercase tracking-wider border border-[var(--tv-accent)] border-b-[3px] border-b-[var(--tv-accent-hover)] active:border-b active:translate-y-[2px] transition-all cursor-pointer shadow-[0_4px_12px_var(--tv-accent-glow)] rounded-xs"
                >
                  <Plus size={15} strokeWidth={3} />
                  <span>Add Shows</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--tv-surface)] hover:bg-[var(--tv-surface-alt)] text-[var(--tv-ink)] text-xs font-mono font-bold uppercase tracking-wider border border-[var(--tv-border)] border-b-[3px] active:border-b active:translate-y-[2px] transition-all cursor-pointer rounded-xs shadow-xs"
                  title="Edit List Metadata"
                >
                  <Edit3 size={13} strokeWidth={2.5} className="text-[var(--tv-accent)]" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-600 dark:bg-rose-500/10 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-200 dark:border-rose-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer rounded-xs"
                  title="Delete List"
                >
                  <Trash2 size={13} strokeWidth={2.5} />
                  <span>Delete</span>
                </button>
              </div>
            ) : (
              <div className="self-start sm:self-end shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 bg-purple-500/10 border border-purple-500/30 rounded-xs">
                  <Lock size={12} />
                  Auto-Synchronized System List
                </span>
              </div>
            )}

          </div>

          {/* Status strip */}
          <div className="w-full border-b border-[var(--tv-border-subtle)] pt-1 pb-3 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[var(--tv-accent-glow)] text-[var(--tv-accent-text)] border border-[var(--tv-accent)]/30 rounded-2xs shrink-0">
                {totalItemsCount} {totalItemsCount === 1 ? 'SHOW' : 'SHOWS'}
              </span>

              {list?.isRanked && (
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[var(--tv-accent)] text-[var(--tv-ink-inverse)] border border-[var(--tv-accent)] rounded-2xs shrink-0 flex items-center gap-1">
                  <ArrowUpDown size={10} strokeWidth={3} />
                  RANKED
                </span>
              )}

              {isSystem ? (
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 rounded-2xs shrink-0">
                  SYSTEM DEFAULT
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[var(--tv-ink-muted)] border border-[var(--tv-border)] bg-transparent rounded-2xs shrink-0 flex items-center gap-1">
                  {list?.isPublic ? <Globe size={10} /> : <Lock size={10} />}
                  {list?.isPublic ? 'PUBLIC' : 'PRIVATE'}
                </span>
              )}

              {Array.isArray(list?.tags) && list.tags.filter(t => t !== 'system').map((t) => (
                <span key={t} className="text-[var(--tv-ink-muted)] font-bold ml-1">
                  #{t}
                </span>
              ))}
            </div>

            {list?.updatedAt && (
              <span className="text-[10px] text-[var(--tv-ink-muted)]">
                Updated {new Date(list.updatedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. SUB-BAR: Search + Telemetry                                            */}
        {/* ========================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs select-none">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--tv-accent)]" />
            <span className="font-mono text-xs text-[var(--tv-ink-muted)]">
              Showing <span className="font-bold text-[var(--tv-accent-text)] underline">{filteredListItems.length}</span> of {totalItemsCount} titles
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <Search size={13} className="absolute left-2.5 text-[var(--tv-ink-muted)] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search in this list..."
                className="w-56 sm:w-64 h-8 pl-8 pr-7 bg-[var(--tv-surface)] border border-[var(--tv-border)] text-xs font-mono font-medium text-[var(--tv-ink)] placeholder:text-[var(--tv-ink-muted)] outline-none focus:border-[var(--tv-accent)] rounded-xs transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-[var(--tv-ink-muted)] hover:text-[var(--tv-ink)]"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={fetchListDetails}
              disabled={isLoading}
              title="Refresh List"
              className="h-8 px-2.5 bg-[var(--tv-surface)] border border-[var(--tv-border)] text-[var(--tv-ink-muted)] hover:text-[var(--tv-ink)] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center rounded-xs font-mono"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin text-[var(--tv-accent)]' : ''} />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. SHOWS INTERACTIVE LEDGER TABLE                                         */}
        {/* ========================================================================= */}
        <div className="w-full border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-sm rounded-xs overflow-hidden">
          
          {isLoading ? (
            <div className="h-80 flex flex-col items-center justify-center gap-2">
              <Loader2 size={28} className="animate-spin text-[var(--tv-accent)]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--tv-ink-muted)]">
                Loading List Entries...
              </span>
            </div>
          ) : filteredListItems.length === 0 ? (
            <div className="py-20 px-4 text-center space-y-2">
              <Film size={34} className="mx-auto text-[var(--tv-ink-muted)] stroke-1" />
              <h3
                className="text-sm font-normal uppercase tracking-[0.02em] text-[var(--tv-ink)]"
                style={{ fontFamily: "'Bungee', sans-serif" }}
              >
                {searchQuery ? `No shows match "${searchQuery}" in this list` : 'No titles currently in this collection'}
              </h3>
              <p className="text-[11px] font-mono text-[var(--tv-ink-muted)] max-w-xs mx-auto mb-2">
                {isSystem 
                  ? 'Add or update shows from the Home dashboard to populate this system list automatically.'
                  : 'Use the Add Shows button above to append titles from the catalog.'}
              </p>
              {!isSystem && (
                <button
                  type="button"
                  onClick={() => setIsAddShowsOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--tv-accent)] hover:bg-[var(--tv-accent-hover)] text-[var(--tv-ink-inverse)] text-xs font-mono font-bold uppercase tracking-wider rounded-xs cursor-pointer"
                >
                  <Plus size={13} strokeWidth={3} />
                  <span>Add Shows</span>
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--tv-border-subtle)]">
              {filteredListItems.map((item, index) => {
                const show = item.show || {};
                const showId = show._id;
                const displayRank = item.order || index + 1;
                const isEditingNote = editingNoteShowId === showId;

                return (
                  <div
                    key={showId || index}
                    className="flex flex-col sm:flex-row sm:items-center justify-between px-3 sm:px-4 py-2 hover:bg-[var(--tv-surface-alt)] transition-colors gap-3 group"
                  >
                    
                    {/* Left: Reorder Steppers + #Rank + Poster + Title + Tags + Note */}
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      
                      {/* Reorder Steppers (Only visible on custom lists) */}
                      {!isSystem ? (
                        <div className="flex flex-col items-center justify-center shrink-0 -my-1">
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(index, 'UP')}
                            disabled={index === 0}
                            className="p-0.5 text-[var(--tv-ink-muted)] hover:text-[var(--tv-accent)] disabled:opacity-20 disabled:hover:text-[var(--tv-ink-muted)] transition-colors cursor-pointer"
                            title="Move up"
                          >
                            <ChevronUp size={14} strokeWidth={3} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(index, 'DOWN')}
                            disabled={index === filteredListItems.length - 1}
                            className="p-0.5 text-[var(--tv-ink-muted)] hover:text-[var(--tv-accent)] disabled:opacity-20 disabled:hover:text-[var(--tv-ink-muted)] transition-colors cursor-pointer"
                            title="Move down"
                          >
                            <ChevronDown size={14} strokeWidth={3} />
                          </button>
                        </div>
                      ) : null}

                      {/* Rank # */}
                      <span className="w-6 text-center font-mono text-xs font-bold text-[var(--tv-ink)] shrink-0">
                        #{displayRank}
                      </span>

                      {/* Thumbnail Poster */}
                      <div className="w-8 h-11 sm:w-9 sm:h-12 bg-black shrink-0 overflow-hidden border border-[var(--tv-border)] rounded-2xs relative">
                        {show.posterUrl ? (
                          <img 
                            src={show.posterUrl} 
                            alt={show.title} 
                            className="w-full h-full object-cover" 
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[var(--tv-ink-muted)]">
                            <Tv size={14} />
                          </div>
                        )}
                      </div>

                      {/* Show Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                          <span className="font-bold text-xs sm:text-sm uppercase tracking-tight text-[var(--tv-ink)] truncate">
                            {show.title || 'Untitled Show'}
                          </span>

                          {show.type && (
                            <span className="px-1.5 py-0.2 text-[9px] font-mono font-medium uppercase tracking-wider text-[var(--tv-ink-muted)] border border-[var(--tv-border)] bg-transparent rounded-2xs shrink-0">
                              {show.type.replace('_', ' ')}
                            </span>
                          )}

                          {show.releaseYear && (
                            <span className="text-[10px] font-mono text-[var(--tv-ink-muted)] font-bold">
                              {show.releaseYear}
                            </span>
                          )}
                        </div>

                        {/* Annotation Note View / Edit */}
                        {isEditingNote && !isSystem ? (
                          <div className="flex items-center gap-2 pt-1 max-w-lg">
                            <input
                              type="text"
                              value={noteInputText}
                              onChange={(e) => setNoteInputText(e.target.value)}
                              placeholder="Add an annotation for this pick..."
                              className="w-full h-7 px-2 bg-[var(--tv-surface)] border border-[var(--tv-border)] text-xs font-mono text-[var(--tv-ink)] outline-none focus:border-[var(--tv-accent)] rounded-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveShowNote(showId)}
                              className="px-2 py-1 bg-[var(--tv-accent)] hover:bg-[var(--tv-accent-hover)] text-[var(--tv-ink-inverse)] text-[10px] font-mono font-bold uppercase rounded-2xs cursor-pointer shrink-0"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteShowId(null)}
                              className="px-2 py-1 bg-[var(--tv-surface-alt)] text-[var(--tv-ink-muted)] text-[10px] font-mono font-bold uppercase rounded-2xs cursor-pointer shrink-0"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          item.note ? (
                            <p className="text-[11px] text-[var(--tv-ink-muted)] font-mono italic flex items-center gap-1.5 line-clamp-1">
                              <MessageSquare size={10} className="text-[var(--tv-accent)] shrink-0" />
                              "{item.note}"
                            </p>
                          ) : null
                        )}
                      </div>

                    </div>

                    {/* Right: Actions Cluster (Custom lists only) */}
                    {!isSystem && (
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center pl-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteShowId(showId);
                            setNoteInputText(item.note || '');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--tv-surface-alt)] hover:bg-[var(--tv-accent)] text-[var(--tv-ink)] hover:text-[var(--tv-ink-inverse)] border border-[var(--tv-border)] hover:border-[var(--tv-accent)] text-[10px] font-mono font-bold uppercase transition-colors cursor-pointer rounded-2xs"
                          title={item.note ? 'Edit Note' : 'Add Note'}
                        >
                          <MessageSquare size={11} strokeWidth={2.5} />
                          <span className="hidden sm:inline">{item.note ? 'Edit Note' : '+ Note'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveShow(showId, show.title)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-600 dark:bg-rose-500/10 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-200 dark:border-rose-500/30 text-[10px] font-mono font-bold uppercase transition-colors cursor-pointer rounded-2xs"
                          title="Remove from list"
                        >
                          <Trash2 size={11} strokeWidth={2.5} />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </main>

      {/* Extracted Component: Add Shows Drawer (Custom lists only) */}
      {!isSystem && (
        <AddShowsDrawer
          isOpen={isAddShowsOpen}
          onClose={() => setIsAddShowsOpen(false)}
          listId={id}
          existingShowIds={existingShowIds}
          onShowAdded={(updatedList) => setList(updatedList)}
        />
      )}

      {/* Edit List Metadata Drawer (Custom lists only) */}
      {!isSystem && (
        <ListFormDrawer
          isOpen={isEditDrawerOpen}
          onClose={() => setIsEditDrawerOpen(false)}
          list={list}
          onSuccess={(updated) => setList(updated)}
        />
      )}

      {/* Delete List Confirmation Modal (Custom lists only) */}
      {isDeleteModalOpen && !isSystem && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-[var(--tv-surface)] border border-[var(--tv-border)] rounded-xs p-5 space-y-3.5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-2xs bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle size={17} />
              </div>
              <div>
                <h3 className="text-sm font-extrabold uppercase text-[var(--tv-ink)] leading-tight">
                  Delete Custom List
                </h3>
                <p className="text-[10px] text-[var(--tv-ink-muted)] font-mono">
                  Permanent removal
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--tv-ink-muted)] leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-[var(--tv-ink)]">"{list?.title}"</span>? The shows will remain in the master catalog, but this grouping will be removed.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--tv-border-subtle)]">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-mono font-bold text-[var(--tv-ink-muted)] hover:text-[var(--tv-ink)] cursor-pointer rounded-xs"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteList}
                disabled={apiLoading}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer rounded-xs disabled:opacity-50"
              >
                {apiLoading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Modals */}
      <BulkImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={fetchListDetails}
      />

      <AddRatingModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        onCreated={fetchListDetails}
      />

    </div>
  );
};

export default ListDetail;