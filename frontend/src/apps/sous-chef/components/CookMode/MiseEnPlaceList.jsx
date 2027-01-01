import React from "react";
import { Check } from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const MiseEnPlaceList = ({
  groupedIngredients,
  checkedIngredients,
  onToggleIngredient,
  formatScaledQty,
  largeText = false,
}) => {
  return (
    <div className="space-y-4">
      {groupedIngredients.map((group) => {
        const GroupIcon = group.Icon;
        return (
          <div key={group.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--chef-ink-muted)] px-0.5">
              <div className="flex items-center gap-1.5">
                <GroupIcon
                  size={13}
                  aria-hidden="true"
                  className={group.iconColor}
                />
                <span>{group.title}</span>
              </div>
              <span className="text-[11px] tabular-nums">
                {group.items.length}
              </span>
            </div>

            <div className="space-y-1.5">
              {group.items.map((ing) => {
                const isChecked = Boolean(checkedIngredients[ing.originalIdx]);
                const qty = formatScaledQty(ing.quantity);

                return (
                  <button
                    key={ing.originalIdx}
                    type="button"
                    aria-pressed={isChecked}
                    onClick={() => onToggleIngredient(ing.originalIdx)}
                    className={`w-full min-h-11 p-2.5 rounded-[0.48em] border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${FOCUS_RING} ${
                      largeText ? "text-[15px]" : "text-[13px]"
                    } ${
                      isChecked
                        ? "bg-[var(--chef-success-soft)] border-[var(--chef-success)]/30 text-[var(--chef-ink-muted)] line-through"
                        : "bg-[var(--chef-surface)] border-[var(--chef-border-subtle)] hover:bg-[var(--chef-surface-warm)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-[0.28em] flex items-center justify-center border shrink-0 transition-colors ${
                          isChecked
                            ? "bg-[var(--chef-success)] border-[var(--chef-success)] text-white"
                            : "border-[var(--chef-border)]"
                        }`}
                      >
                        {isChecked && <Check size={10} strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 line-clamp-2 break-words">
                        <span
                          className={`font-semibold ${
                            isChecked
                              ? "text-[var(--chef-ink-muted)]"
                              : "text-[var(--chef-ink)]"
                          }`}
                        >
                          {ing.name}
                        </span>
                        {ing.notes && (
                          <span
                            className={`text-[var(--chef-ink-muted)] ml-1.5 ${
                              largeText ? "text-sm" : "text-xs"
                            }`}
                          >
                            ({ing.notes})
                          </span>
                        )}
                      </div>
                    </div>

                    {(qty !== "" || ing.unit) && (
                      <span
                        className={`px-2 py-0.5 rounded-[0.42em] font-semibold shrink-0 tabular-nums border ${group.badgeClass} ${
                          largeText ? "text-xs" : "text-[11px]"
                        }`}
                      >
                        {`${qty} ${ing.unit || ""}`.trim()}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MiseEnPlaceList;
