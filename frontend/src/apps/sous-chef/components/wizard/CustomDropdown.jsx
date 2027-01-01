import React, { useState, useRef, useEffect, useCallback, useId } from "react";
import { ChevronDown, Check } from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const CustomDropdown = ({ label, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);
  const triggerId = useId();
  const listboxId = useId();

  const normalizedOptions = (options || []).map((opt) =>
    typeof opt === "string"
      ? { value: opt, label: opt, desc: null }
      : { value: opt.label, label: opt.label, desc: opt.desc }
  );

  const closeMenu = useCallback(({ restoreFocus = false } = {}) => {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      const selected =
        listboxRef.current?.querySelector('[aria-selected="true"]') ||
        listboxRef.current?.querySelector('[role="option"]');
      selected?.focus();
    });

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeMenu({ restoreFocus: true });
        return;
      }

      const items = Array.from(
        listboxRef.current?.querySelectorAll('[role="option"]') || []
      );
      if (!items.length) return;

      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const char = e.key.toLowerCase();
        const start = idx >= 0 ? idx + 1 : 0;
        const ordered = [...items.slice(start), ...items.slice(0, start)];
        const match = ordered.find((el) =>
          el.textContent?.trim().toLowerCase().startsWith(char)
        );
        if (match) {
          e.preventDefault();
          match.focus();
        }
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, closeMenu]);

  const handleBlur = (e) => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget)) {
      closeMenu();
    }
  };

  const selected =
    normalizedOptions.find((o) => o.value === value) || normalizedOptions[0];

  return (
    <div
      className="space-y-1.5 relative"
      ref={containerRef}
      onBlur={handleBlur}
    >
      {label && (
        <label
          htmlFor={triggerId}
          className="block text-xs font-semibold text-[var(--chef-ink)] cursor-pointer"
        >
          {label}
        </label>
      )}

      <button
        id={triggerId}
        ref={triggerRef}
        type="button"
        onClick={() =>
          open ? closeMenu({ restoreFocus: true }) : setOpen(true)
        }
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border text-[13.5px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
          open
            ? "border-[var(--chef-ink)] bg-[var(--chef-surface-warm)] text-[var(--chef-ink)]"
            : "border-[var(--chef-border)] bg-[var(--chef-bg)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)]"
        }`}
      >
        <span className="font-semibold truncate">
          {selected?.label || value}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-[var(--chef-ink-muted)] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[var(--chef-accent-text)]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          ref={listboxRef}
          role="listbox"
          aria-label={label || "Select option"}
          className="absolute left-0 right-0 mt-1.5 rounded-[0.65em] overflow-hidden border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] shadow-[0_16px_40px_rgba(18,14,12,0.14)] py-1 z-40 max-h-60 overflow-y-auto no-scrollbar"
        >
          {normalizedOptions.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  closeMenu({ restoreFocus: true });
                }}
                className={`w-full flex items-center justify-between min-h-11 sm:min-h-10 px-3.5 py-2 text-left transition-colors cursor-pointer ${FOCUS_RING} ${
                  active
                    ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                    : "text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)]"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="text-[13px] font-semibold truncate">
                    {opt.label}
                  </div>
                  {opt.desc && (
                    <div
                      className={`text-[11px] truncate mt-0.5 ${
                        active
                          ? "text-[var(--chef-bg)]/80"
                          : "text-[var(--chef-ink-muted)]"
                      }`}
                    >
                      {opt.desc}
                    </div>
                  )}
                </div>
                {active && (
                  <Check
                    size={14}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
