import React, { useState, useEffect, useRef } from "react";
import { Search, User, ArrowRight, X, Command, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../../../../shared/hooks/useApi";

const toTitleCase = (str) =>
  str
    ? str
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "";

const UniversalSearch = ({ autoFocus = false, onSelectCallback }) => {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { request } = useApi();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await request("/clients/");
        if (res?.success) {
          setClients(res.data || []);
        } else {
          setClients([]);
        }
      } catch (err) {
        console.error("Search fetch error:", err);
        setClients([]);
      }
    };
    fetchClients();

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [request, autoFocus]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredClients = clients
    ?.filter(
      (c) =>
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.pan?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .slice(0, 6);

  const handleSelect = (client) => {
    navigate(`/client/${client._id}`);
    setSearchTerm("");
    setIsOpen(false);
    if (onSelectCallback) onSelectCallback();
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      {/* COMMAND INPUT */}
      <div className="relative flex items-center w-full group">
        <div className="absolute left-3.5 flex items-center justify-center text-slate-400 dark:text-slate-400 group-focus-within:text-sky-600 dark:group-focus-within:text-sky-400 transition-colors duration-200 pointer-events-none">
          <Search className="w-4 h-4" strokeWidth={2.4} />
        </div>

        <input
          ref={inputRef}
          type="text"
          placeholder="Search investor by Name or PAN..."
          autoComplete="off"
          className="w-full pl-10 pr-20 py-2.5 bg-slate-100/80 dark:bg-[#131720] text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 border border-slate-300/90 dark:border-slate-600/80 rounded-md outline-none focus:bg-white dark:focus:bg-[#232B3B] focus:border-sky-500 dark:focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all shadow-2xs"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />

        {/* Action Controls (Right) */}
        <div className="absolute right-2.5 flex items-center gap-1.5 z-10">
          {searchTerm ? (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                inputRef.current?.focus();
              }}
              className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors focus:outline-none cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" strokeWidth={2.5} />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-300 bg-white dark:bg-[#1B212E] border border-slate-200 dark:border-slate-600 rounded shadow-2xs pointer-events-none select-none group-focus-within:opacity-0 transition-opacity duration-150">
              <Command className="w-2.5 h-2.5" strokeWidth={2.25} />K
            </kbd>
          )}
        </div>
      </div>

      {/* RESULTS PALETTE */}
      {isOpen && searchTerm.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-[#1B212E] border border-slate-200 dark:border-slate-600 rounded-lg shadow-[0_18px_45px_-10px_rgba(15,23,42,0.2)] dark:shadow-[0_22px_55px_-10px_rgba(0,0,0,0.75)] overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-[#151A24] border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity
                className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400"
                strokeWidth={2.4}
              />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">
                Investor Directory
              </span>
            </div>
            <span className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400">
              {filteredClients.length}{" "}
              {filteredClients.length === 1 ? "match" : "matches"}
            </span>
          </div>

          <div className="max-h-[50vh] overflow-y-auto p-1.5 scroll-smooth">
            {filteredClients.length > 0 ? (
              <div className="flex flex-col gap-1">
                {filteredClients.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className="group relative flex items-center justify-between w-full p-2.5 hover:bg-slate-100/80 dark:hover:bg-[#232B3B] rounded-md cursor-pointer transition-all outline-none text-left border border-transparent hover:border-slate-200 dark:hover:border-slate-600"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-[#131720] border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-sky-600 dark:group-hover:bg-sky-500 group-hover:border-sky-600 dark:group-hover:border-sky-400 group-hover:text-white dark:group-hover:text-slate-950 transition-all duration-150 shrink-0">
                        <User className="w-4 h-4" strokeWidth={2.4} />
                      </div>

                      <div className="flex flex-col items-start min-w-0">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {toTitleCase(c.name)}
                        </span>

                        {c.pan && (
                          <span className="mt-0.5 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-[#131720] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 tracking-wider uppercase">
                            {c.pan}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="w-6 h-6 flex items-center justify-center text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0 ml-2">
                      <ArrowRight
                        className="w-4 h-4 -translate-x-1 opacity-70 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-150"
                        strokeWidth={2.4}
                      />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-8 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-[#131720] border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-2.5">
                  <Search className="w-4 h-4 text-slate-400" strokeWidth={2} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  No matching investors
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-56">
                  Verify the client spelling or 10-character PAN number.
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UniversalSearch;