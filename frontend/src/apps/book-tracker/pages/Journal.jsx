import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Feather,
  Search,
  X,
  Plus,
  Quote,
  BookOpen,
  Calendar as CalendarIcon,
  Trash2,
  Loader2,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import AddBookModal from '../components/AddBookModal';
import QuickLogModal from '../components/QuickLogModal';
import { getLocalTodayKey } from '../utils/dateUtils';

const formatDisplayDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const Journal = () => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  const [entries, setEntries] = useState([]);
  const [sessionNotes, setSessionNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline Quote Composer
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [quoteEntryId, setQuoteEntryId] = useState('');
  const [quoteText, setQuoteText] = useState('');
  const [quotePage, setQuotePage] = useState('');
  const [quoteNote, setQuoteNote] = useState('');
  const [isSavingQuote, setIsSavingQuote] = useState(false);
  const [deletingQuoteKey, setDeletingQuoteKey] = useState(null);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);

  const fetchJournal = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await request('/books/journal', 'GET');
      if (res?.success && res?.data) {
        const list = res.data.entries || [];
        setEntries(list);
        setSessionNotes(res.data.sessionNotes || []);
        if (!quoteEntryId && list.length > 0) {
          const readingFirst = list.find((e) => e.status === 'READING') || list[0];
          setQuoteEntryId(readingFirst._id);
        }
      }
    } catch (err) {
      console.error('Failed to load commonplace book:', err);
      toast.error('Could not load Commonplace Book');
    } finally {
      setIsLoading(false);
    }
  }, [request, quoteEntryId]);

  useEffect(() => {
    fetchJournal();
  }, [fetchJournal]);

  const handleSaveQuote = async (e) => {
    e.preventDefault();
    if (!quoteEntryId) {
      toast.error('Select a book first');
      return;
    }
    if (!quoteText.trim()) {
      toast.error('Enter a quote to inscribe');
      return;
    }

    setIsSavingQuote(true);
    try {
      const res = await request(`/books/entries/${quoteEntryId}/quotes`, 'POST', {
        text: quoteText.trim(),
        page: quotePage !== '' ? Number(quotePage) : null,
        note: quoteNote.trim()
      });
      if (res?.success && res?.data) {
        setEntries((prev) =>
          prev.map((item) => (item._id === res.data._id ? res.data : item))
        );
        setQuoteText('');
        setQuotePage('');
        setQuoteNote('');
        setIsComposerOpen(false);
        toast.success('Quote inscribed in your Commonplace Book');
      } else {
        toast.error(res?.message || 'Could not save quote');
      }
    } catch (err) {
      console.error('Save quote failed:', err);
      toast.error(err.message || 'Failed to save quote');
    } finally {
      setIsSavingQuote(false);
    }
  };

  const handleDeleteQuote = async (entryId, quoteId) => {
    const key = `${entryId}-${quoteId}`;
    setDeletingQuoteKey(key);
    try {
      const res = await request(`/books/entries/${entryId}/quotes/${quoteId}`, 'DELETE');
      if (res?.success && res?.data) {
        setEntries((prev) =>
          prev.map((item) => (item._id === res.data._id ? res.data : item))
        );
        toast.success('Quote removed');
      }
    } catch (err) {
      console.error('Delete quote failed:', err);
      toast.error('Could not remove quote');
    } finally {
      setDeletingQuoteKey(null);
    }
  };

  // Flatten into unified chronological/filterable commonplace items
  const { allItems, counts } = useMemo(() => {
    const items = [];
    let qCount = 0;
    let nCount = 0;
    let sCount = 0;

    for (const entry of entries) {
      const book = entry.book || {};
      if (Array.isArray(entry.quotes)) {
        for (const q of entry.quotes) {
          qCount += 1;
          items.push({
            id: `quote-${entry._id}-${q._id}`,
            type: 'QUOTE',
            entryId: entry._id,
            quoteId: q._id,
            title: book.title || 'Book',
            author: book.author || '',
            text: q.text,
            page: q.page,
            subNote: q.note,
            sortTime: new Date(q.createdAt || entry.updatedAt || 0).getTime()
          });
        }
      }
      if (entry.notes && entry.notes.trim()) {
        nCount += 1;
        items.push({
          id: `note-${entry._id}`,
          type: 'BOOK_NOTE',
          entryId: entry._id,
          title: book.title || 'Book',
          author: book.author || '',
          text: entry.notes.trim(),
          status: entry.status,
          sortTime: new Date(entry.updatedAt || 0).getTime()
        });
      }
    }

    for (const log of sessionNotes) {
      sCount += 1;
      items.push({
        id: `session-${log._id}`,
        type: 'SESSION_LOG',
        title: log.book?.title || 'Book',
        author: log.book?.author || '',
        text: log.note.trim(),
        dateKey: log.dateKey,
        pagesRead: log.pagesRead || 0,
        minutesRead: log.minutesRead || 0,
        sortTime: new Date(log.createdAt || `${log.dateKey}T12:00:00Z`).getTime()
      });
    }

    items.sort((a, b) => b.sortTime - a.sortTime);

    return {
      allItems: items,
      counts: {
        ALL: items.length,
        QUOTE: qCount,
        BOOK_NOTE: nCount,
        SESSION_LOG: sCount
      }
    };
  }, [entries, sessionNotes]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allItems.filter((item) => {
      if (activeFilter !== 'ALL' && item.type !== activeFilter) return false;
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.author || '').toLowerCase().includes(q) ||
        (item.text || '').toLowerCase().includes(q) ||
        (item.subNote || '').toLowerCase().includes(q)
      );
    });
  }, [allItems, activeFilter, searchQuery]);

  const sortedBooksForSelect = useMemo(
    () =>
      [...entries].sort((a, b) => {
        if (a.status === 'READING' && b.status !== 'READING') return -1;
        if (b.status === 'READING' && a.status !== 'READING') return 1;
        return (a.book?.title || '').localeCompare(b.book?.title || '');
      }),
    [entries]
  );

  useNavbarActions({
    onPrimary: () => setIsBookModalOpen(true),
    onSecondary: () => setIsQuickLogOpen(true),
    primaryLabel: 'Add Book',
  });

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-102px)] bg-[#F5EFE2] text-[#2A1F18] selection:bg-[#7C2D36]/15 selection:text-[#2A1F18] pb-28 lg:pb-16 relative overflow-x-clip"
    >
      <main className="relative z-10 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 flex flex-col gap-5">
        {/* Compact Journal Header + Tabs + Search */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#2A1F18] leading-tight">
                Reading Journal
              </h1>
              <p
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] text-[#6B5A4C]"
              >
                Quotes, book notes &amp; session reflections
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsComposerOpen((p) => !p)}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-[10.5px] font-bold uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
            >
              <Plus size={13} strokeWidth={2.5} />
              <span>Add Quote</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-y border-[#2A1F18]/20 py-2.5">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'QUOTE', label: 'Quotes' },
                { id: 'BOOK_NOTE', label: 'Book Notes' },
                { id: 'SESSION_LOG', label: 'Reflections' }
              ].map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#7C2D36] text-[#FAF6EC] font-bold'
                        : 'text-[#5C493C] hover:text-[#2A1F18] font-semibold'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`text-[9.5px] font-bold ${
                        isActive ? 'text-[#FAF6EC]/85' : 'text-[#6B5A4C]'
                      }`}
                    >
                      {counts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B5A4C] size-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quotes or books..."
                className="w-full h-9 pl-8.5 pr-7 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-sm text-[#2A1F18] placeholder:text-[#9D8C78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B5A4C] hover:text-[#2A1F18] cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inline Quote Composer */}
        {isComposerOpen && (
          <form
            onSubmit={handleSaveQuote}
            className="p-4 sm:p-5 rounded-xl bg-[#FCF8EE] border border-[#2A1F18]/20 shadow-sm space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#7C2D36]">
                <Feather size={15} />
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[11px] font-bold uppercase tracking-wider"
                >
                  Save a New Quote
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="text-[#6B5A4C] hover:text-[#2A1F18] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3 space-y-1">
                <label
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase text-[#5C493C] block"
                >
                  Book
                </label>
                <select
                  value={quoteEntryId}
                  onChange={(e) => setQuoteEntryId(e.target.value)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] outline-none focus:border-[#7C2D36]"
                >
                  {sortedBooksForSelect.map((e) => (
                    <option key={e._id} value={e._id}>
                      {e.book?.title} — {e.book?.author}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase text-[#5C493C] block"
                >
                  Page # (Opt)
                </label>
                <input
                  type="number"
                  min="0"
                  value={quotePage}
                  onChange={(e) => setQuotePage(e.target.value)}
                  placeholder="e.g. 142"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] outline-none focus:border-[#7C2D36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase text-[#5C493C] block"
              >
                Quote / Passage *
              </label>
              <textarea
                rows={3}
                required
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                placeholder="Write the quote you want to remember..."
                className="w-full p-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-base italic text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <input
                type="text"
                value={quoteNote}
                onChange={(e) => setQuoteNote(e.target.value)}
                placeholder="Optional note..."
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex-1 h-9 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36]"
              />
              <button
                type="submit"
                disabled={isSavingQuote}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="h-9 px-4 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isSavingQuote ? 'Saving...' : 'Save Quote'}
              </button>
            </div>
          </form>
        )}

        {/* Entries Feed */}
        {isLoading ? (
          <div className="w-full h-64 flex flex-col items-center justify-center gap-3">
            <Loader2 size={26} className="text-[#7C2D36] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-[#6B5A4C]"
            >
              Loading journal...
            </p>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="py-14 text-center space-y-3 border border-dashed border-[#D8CBB6] rounded-xl bg-[#FCF8EE]">
            <Sparkles size={22} className="mx-auto text-[#7C2D36]" />
            <p className="text-lg font-bold text-[#2A1F18]">
              No journal entries yet
            </p>
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs text-[#6B5A4C] max-w-md mx-auto px-4"
            >
              Save your favorite quotes above, or add notes when logging reading sessions.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D8CBB6]">
            {visibleItems.map((item) => (
              <article key={item.id} className="py-5 first:pt-1 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${
                        item.type === 'QUOTE'
                          ? 'bg-[#7C2D36] text-[#FAF6EC] border-[#7C2D36]'
                          : item.type === 'BOOK_NOTE'
                          ? 'bg-[#FCF8EE] text-[#7C2D36] border-[#7C2D36]/40'
                          : 'bg-[#FFFEFA] text-[#2A1F18] border-[#2A1F18]/25'
                      }`}
                    >
                      {item.type === 'QUOTE' && <Quote size={10} />}
                      {item.type === 'BOOK_NOTE' && <BookOpen size={10} />}
                      {item.type === 'SESSION_LOG' && <CalendarIcon size={10} />}
                      <span>
                        {item.type === 'QUOTE'
                          ? 'Quote'
                          : item.type === 'BOOK_NOTE'
                          ? 'Book Note'
                          : 'Session Note'}
                      </span>
                    </span>

                    <span className="text-base sm:text-lg font-bold text-[#2A1F18]">
                      {item.title}
                    </span>
                    {item.author && (
                      <span className="text-sm italic text-[#6B5A4C]">
                        by {item.author}
                      </span>
                    )}
                  </div>

                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center gap-2 shrink-0 text-[10px] text-[#6B5A4C]"
                  >
                    {item.type === 'QUOTE' && item.page !== null && item.page !== undefined && (
                      <span className="font-bold text-[#7C2D36]">
                        p. {item.page}
                      </span>
                    )}
                    {item.type === 'SESSION_LOG' && (
                      <span>{formatDisplayDate(item.dateKey)}</span>
                    )}
                    {item.type === 'QUOTE' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteQuote(item.entryId, item.quoteId)}
                        disabled={deletingQuoteKey === `${item.entryId}-${item.quoteId}`}
                        className="p-1 rounded text-[#6B5A4C] hover:text-[#7C2D36] cursor-pointer transition-colors"
                        title="Remove quote"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <blockquote
                  className={`pl-3.5 border-l-2 ${
                    item.type === 'QUOTE'
                      ? 'border-[#7C2D36] text-lg sm:text-xl italic'
                      : 'border-[#2A1F18]/30 text-base sm:text-lg'
                  } text-[#2A1F18] leading-relaxed`}
                >
                  {item.type === 'QUOTE' ? `“${item.text}”` : item.text}
                </blockquote>

                {item.subNote && (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[11px] text-[#6B5A4C] pl-3.5"
                  >
                    ↳ {item.subNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      <AddBookModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onSaved={fetchJournal}
      />

      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => setIsQuickLogOpen(false)}
        entries={entries}
        initialDateKey={todayKey}
        onLogged={fetchJournal}
      />
    </div>
  );
};

export default Journal;
