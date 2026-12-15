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
import BookNavbar from '../components/BookNavbar';
import AddBookModal from '../components/AddBookModal';
import QuickLogModal from '../components/QuickLogModal';

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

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

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      className="min-h-screen bg-[#F3EFE6] dark:bg-[#11100F] text-[#1E1915] dark:text-[#F4EFE6] selection:bg-[#7C2D36]/15 selection:text-[#1E1915] dark:selection:bg-[#E88B95]/25 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-20 relative overflow-x-hidden"
    >
      <style>{`
        @keyframes floatMote {
          0%, 100% { transform: translateY(0px) translateX(0px) scale(0.85); opacity: 0.2; }
          50% { transform: translateY(-28px) translateX(10px) scale(1.25); opacity: 0.85; }
        }
        @keyframes candlePulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.8; }
        }
        @keyframes inkReveal {
          0% { opacity: 0; transform: translateY(8px) scale(0.985); filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8) rotate(0deg); }
          50% { opacity: 0.9; transform: scale(1.15) rotate(15deg); }
        }
      `}</style>

      {/* Ambient Candlelight Glow & Dust Motes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          style={{ animation: 'candlePulse 6s ease-in-out infinite' }}
          className="absolute -top-32 left-1/4 w-[320px] sm:w-[520px] h-[260px] sm:h-[360px] rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.18)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,182,117,0.11)_0%,transparent_70%)] blur-2xl"
        />
        <div
          style={{ animation: 'candlePulse 7.5s ease-in-out 1.5s infinite' }}
          className="absolute top-1/3 right-1/6 w-[280px] sm:w-[440px] h-[240px] sm:h-[320px] rounded-full bg-[radial-gradient(circle,rgba(124,45,54,0.09)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,119,130,0.08)_0%,transparent_70%)] blur-2xl"
        />
        {[
          { left: '12%', top: '24%', size: 'w-1.5 h-1.5', dur: '6.5s', delay: '0s' },
          { left: '30%', top: '52%', size: 'w-1 h-1', dur: '8.5s', delay: '1.2s' },
          { left: '54%', top: '28%', size: 'w-1.5 h-1.5', dur: '8s', delay: '0.8s' },
          { left: '78%', top: '48%', size: 'w-1.5 h-1.5', dur: '7s', delay: '1.6s' }
        ].map((mote, i) => (
          <span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              animation: `floatMote ${mote.dur} ease-in-out ${mote.delay} infinite`
            }}
            className={`absolute ${mote.size} rounded-full bg-[#D9B675]/70 dark:bg-[#E6CFA8]/50 shadow-[0_0_8px_rgba(217,182,117,0.75)]`}
          />
        ))}
      </div>

      <BookNavbar
        onOpenAddBook={() => setIsBookModalOpen(true)}
        onOpenQuickLog={() => setIsQuickLogOpen(true)}
        primaryActionLabel="Add Book"
      />

      <main className="relative z-10 w-full max-w-[1100px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-6 flex flex-col gap-6">
        {/* Centered Bookplate Masthead */}
        <div
          style={{ animation: 'inkReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) both' }}
          className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-1.5 sm:gap-2 pt-2 sm:pt-4 select-none px-2"
        >
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-[260px] sm:max-w-xs">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.24em] shrink-0 flex items-center gap-1.5"
            >
              <span style={{ animation: 'starTwinkle 4s ease-in-out infinite' }}>✦</span>
              <span>Ex Libris</span>
              <span style={{ animation: 'starTwinkle 4s ease-in-out 2s infinite' }}>✦</span>
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
          </div>

          <h1 className="text-[26px] sm:text-[42px] font-bold uppercase tracking-[0.05em] sm:tracking-[0.06em] leading-tight sm:leading-none text-[#2A1F18] dark:text-[#F4EFE6]">
            The Commonplace Book
          </h1>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-md pt-0.5">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-50" />
            <p className="text-[13px] sm:text-[16px] italic text-[#6B6054] dark:text-[#C8BCA9] leading-snug">
              Inscribed Quotes, Volume Notes &amp; Daily Reflections
            </p>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-50" />
          </div>
        </div>

        {/* Ruled Ledger Bar: Filter Tabs + Search + Inscribe Quote */}
        <div className="border-y border-[#CBBFA8] dark:border-[#3A322B] py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                  className={`relative px-2.5 sm:px-3.5 py-1.5 text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#7C2D36] dark:text-[#E88B95] font-bold'
                      : 'text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-[#F5E6CC] font-semibold'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`text-[9px] sm:text-[10px] px-1.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-[#7C2D36]/12 dark:bg-[#E88B95]/18 text-[#7C2D36] dark:text-[#E88B95]'
                        : 'text-[#8E8273] dark:text-[#968978]'
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#7C2D36] dark:bg-[#E88B95]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56 border-b border-[#B8A68B] dark:border-[#4A3F35] focus-within:border-[#7C2D36] dark:focus-within:border-[#E88B95]">
              <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[#8C6D46] dark:text-[#D9B675] size-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search passages or books..."
                className="w-full h-8 pl-7 pr-6 bg-transparent text-[15px] italic text-[#1E1915] dark:text-[#F5E6CC] placeholder:text-[#8E8273] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-[#8E8273] hover:text-[#1E1915] cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsComposerOpen((p) => !p)}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
            >
              <Plus size={13} strokeWidth={2.5} />
              <span>Inscribe Quote</span>
            </button>
          </div>
        </div>

        {/* Inline Quote Composer */}
        {isComposerOpen && (
          <form
            onSubmit={handleSaveQuote}
            className="p-4 sm:p-5 rounded-xl bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#7C2D36] dark:text-[#E88B95]">
                <Feather size={15} />
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[11px] font-bold uppercase tracking-wider"
                >
                  Inscribe a New Passage
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="text-[#8E8273] hover:text-[#1E1915] dark:hover:text-white cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3 space-y-1">
                <label
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] block"
                >
                  Volume
                </label>
                <select
                  value={quoteEntryId}
                  onChange={(e) => setQuoteEntryId(e.target.value)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-full h-9 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] outline-none focus:border-[#7C2D36]"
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
                  className="text-[10px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] block"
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
                  className="w-full h-9 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] outline-none focus:border-[#7C2D36]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] block"
              >
                Quote / Passage *
              </label>
              <textarea
                rows={3}
                required
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                placeholder="Transcribe the passage you want to remember..."
                className="w-full p-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-base italic text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <input
                type="text"
                value={quoteNote}
                onChange={(e) => setQuoteNote(e.target.value)}
                placeholder="Optional reflection or context..."
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex-1 h-9 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36]"
              />
              <button
                type="submit"
                disabled={isSavingQuote}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="h-9 px-4 rounded-md bg-[#2B4C3F] hover:bg-[#1E362C] dark:bg-[#6CA88E] dark:hover:bg-[#7DB89E] text-[#FAF6EC] dark:text-zinc-950 text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isSavingQuote ? 'Inscribing...' : 'Save Passage'}
              </button>
            </div>
          </form>
        )}

        {/* Manuscript Entries Feed */}
        {isLoading ? (
          <div className="w-full h-64 flex flex-col items-center justify-center gap-3">
            <Loader2 size={26} className="text-[#7C2D36] dark:text-[#E88B95] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-[#6B6054] dark:text-[#B8AA96]"
            >
              Opening Commonplace Book...
            </p>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="py-14 text-center space-y-3 border border-dashed border-[#CBBFA8] dark:border-[#3A322B] rounded-xl">
            <Sparkles size={22} className="mx-auto text-[#8C6D46] dark:text-[#D9B675]" />
            <p className="text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
              No inscribed passages yet
            </p>
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs text-[#6B6054] dark:text-[#B8AA96] max-w-md mx-auto px-4"
            >
              Inscribe favorite quotes above, or add notes when logging reading sessions or editing books.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D8CEB8] dark:divide-[#2E2822]">
            {visibleItems.map((item) => (
              <article key={item.id} className="py-5 first:pt-1 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        item.type === 'QUOTE'
                          ? 'bg-[#7C2D36]/10 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] border-[#7C2D36]/30'
                          : item.type === 'BOOK_NOTE'
                          ? 'bg-[#8C6D46]/12 dark:bg-[#D9B675]/15 text-[#6B5132] dark:text-[#D9B675] border-[#8C6D46]/35'
                          : 'bg-[#2B4C3F]/12 dark:bg-[#6CA88E]/15 text-[#2B4C3F] dark:text-[#6CA88E] border-[#2B4C3F]/30'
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
                          : 'Session Log'}
                      </span>
                    </span>

                    <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                      {item.title}
                    </span>
                    {item.author && (
                      <span className="text-sm italic text-[#6B6054] dark:text-[#B8AA96]">
                        by {item.author}
                      </span>
                    )}
                  </div>

                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center gap-2 shrink-0 text-[10px] text-[#8E8273] dark:text-[#968978]"
                  >
                    {item.type === 'QUOTE' && item.page !== null && item.page !== undefined && (
                      <span className="font-bold text-[#8C6D46] dark:text-[#D9B675]">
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
                        className="p-1 rounded text-[#8E8273] hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer transition-colors"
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
                      ? 'border-[#7C2D36]/50 dark:border-[#E88B95]/50 text-lg sm:text-xl italic'
                      : 'border-[#CBBFA8] dark:border-[#3A322B] text-base sm:text-lg'
                  } text-[#2A1F18] dark:text-[#F4EFE6] leading-relaxed`}
                >
                  {item.type === 'QUOTE' ? `“${item.text}”` : item.text}
                </blockquote>

                {item.subNote && (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[11px] text-[#6B6054] dark:text-[#B8AA96] pl-3.5"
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
