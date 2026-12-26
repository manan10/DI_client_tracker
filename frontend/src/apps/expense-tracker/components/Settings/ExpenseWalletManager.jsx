import React, { useState, useEffect, useMemo } from "react";
import {
  Edit3,
  X,
  Loader2,
  Check,
  Trash2,
  Eraser,
  Archive,
  QrCode,
  Wallet as WalletIcon,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Plus,
  ChevronDown,
} from "lucide-react";
import { useApi } from "../../../../shared/hooks/useApi";
import { toast } from "sonner";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount || 0
  );

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  type = "danger",
  loading,
}) => {
  if (!isOpen) return null;
  const isDanger = type === "danger";

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm bg-[var(--exp-surface)] rounded-xl p-5 shadow-xl border border-[var(--exp-border)]">
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg shrink-0 ${
              isDanger
                ? "bg-rose-700/10 text-rose-700"
                : "bg-amber-700/10 text-amber-700"
            }`}
          >
            {isDanger ? <ShieldAlert size={18} /> : <AlertTriangle size={18} />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-[var(--exp-ink)]">{title}</h3>
            <p className="text-xs text-[var(--exp-ink-muted)] mt-1 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-5 pt-3 border-t border-[var(--exp-border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer ${
              isDanger
                ? "bg-rose-700 hover:bg-rose-800"
                : "bg-amber-700 hover:bg-amber-800"
            }`}
          >
            {loading && <Loader2 className="animate-spin" size={13} />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const ExpenseWalletManager = ({ wallets = [], onUpdate }) => {
  const { request, loading } = useApi();
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    type: "danger",
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const [formData, setFormData] = useState({
    walletName: "",
    balance: 0,
    targetAllowance: 0,
    isGeneralPool: false,
    isVirtual: false,
    user: "",
  });

  const sortedWallets = useMemo(() => {
    return [...wallets].sort((a, b) => {
      if (a.isGeneralPool) return -1;
      if (b.isGeneralPool) return 1;
      if (a.isVirtual && !b.isVirtual) return 1;
      if (!a.isVirtual && b.isVirtual) return -1;
      return (a.walletName || "").localeCompare(b.walletName || "");
    });
  }, [wallets]);

  const poolExists = wallets.find((w) => w.isGeneralPool);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await request("/users");
        setUsers(data || []);
      } catch (err) {
        console.error("User fetch failed", err);
      }
    };
    if (isModalOpen) fetchUsers();
  }, [request, isModalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setFormData({
      walletName: "",
      balance: 0,
      targetAllowance: 0,
      isGeneralPool: false,
      isVirtual: false,
      user: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (wallet) => {
    setEditingId(wallet._id);
    setFormData({
      walletName: wallet.walletName,
      balance: wallet.balance,
      targetAllowance: wallet.targetAllowance,
      isGeneralPool: wallet.isGeneralPool,
      isVirtual: wallet.isVirtual || false,
      user: wallet.user?._id || wallet.user || "",
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await request(`/wallets/${editingId}`, "PUT", formData);
        toast.success("Wallet updated");
      } else {
        await request("/wallets", "POST", formData);
        toast.success("Wallet added");
      }
      setIsModalOpen(false);
      onUpdate();
    } catch (err) {
      toast.error("Operation failed", { description: err.message });
    }
  };

  const triggerDelete = (id) => {
    setConfirmConfig({
      isOpen: true,
      type: "danger",
      title: "Delete Wallet",
      message:
        "Cash funds will return to the Primary Drawer, and digital bindings will be removed.",
      onConfirm: async () => {
        try {
          await request(`/wallets/${id}`, "DELETE");
          onUpdate();
          setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
          toast.success("Wallet removed");
        } catch (err) {
          toast.error("Delete failed", { description: err.message });
        }
      },
    });
  };

  const triggerClear = (wallet) => {
    setConfirmConfig({
      isOpen: true,
      type: "warning",
      title: "Sweep Wallet Funds",
      message: `Reset balance for "${wallet.walletName}". Physical cash will transfer back to the Primary Drawer.`,
      onConfirm: async () => {
        try {
          await request(`/wallets/${wallet._id}/clear`, "POST");
          onUpdate();
          setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
          toast.success("Balance swept to Primary Drawer");
        } catch (err) {
          toast.error("Sweep failed", { description: err.message });
        }
      },
    });
  };

  const selectedUser = users.find((u) => u._id === formData.user);

  return (
    <div className="space-y-4">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-semibold text-[var(--exp-ink-muted)] tabular-nums">
          {sortedWallets.length}{" "}
          {sortedWallets.length === 1 ? "wallet" : "wallets"} configured
        </span>

        <button
          type="button"
          onClick={openCreate}
          className="h-9 px-3.5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] inline-flex items-center gap-1.5 text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <Plus size={14} strokeWidth={2.4} />
          <span>Add Wallet</span>
        </button>
      </div>

      {/* Unified Wallet List Card */}
      {sortedWallets.length === 0 ? (
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] py-12 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
          No wallets configured. Tap &ldquo;Add Wallet&rdquo; to create one.
        </div>
      ) : (
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
          {sortedWallets.map((w) => {
            const ownerName = w.user?.name || "Unassigned";
            return (
              <div
                key={w._id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
              >
                {/* Row Top / Left: Icon + Name + Mobile Balance */}
                <div className="flex items-center justify-between gap-3 min-w-0 flex-1">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        w.isGeneralPool
                          ? "bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/30 text-[var(--exp-accent-text)]"
                          : "bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink-muted)]"
                      }`}
                    >
                      {w.isGeneralPool ? (
                        <Archive size={16} />
                      ) : w.isVirtual ? (
                        <QrCode size={15} />
                      ) : (
                        <WalletIcon size={15} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] truncate">
                          {w.walletName}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider shrink-0 ${
                            w.isGeneralPool
                              ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)]"
                              : "bg-[var(--exp-surface-alt)] text-[var(--exp-ink-muted)]"
                          }`}
                        >
                          {w.isGeneralPool
                            ? "Primary"
                            : w.isVirtual
                            ? "Digital"
                            : "Cash"}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] block truncate mt-0.5">
                        {w.isGeneralPool ? "Central Cash Reserve" : ownerName}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Balance (Right of Top Line) */}
                  <div className="sm:hidden text-right shrink-0">
                    <span className="text-[14px] font-bold text-[var(--exp-ink)] tabular-nums block leading-none">
                      {w.isVirtual ? "Linked" : `₹${formatINR(w.balance)}`}
                    </span>
                  </div>
                </div>

                {/* Row Bottom / Right: Target + Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
                  <div className="sm:text-right">
                    <span className="hidden sm:block text-[14px] font-bold text-[var(--exp-ink)] tabular-nums leading-none">
                      {w.isVirtual ? "Linked" : `₹${formatINR(w.balance)}`}
                    </span>
                    {!w.isVirtual && (
                      <span className="text-[11px] sm:text-[10.5px] font-medium text-[var(--exp-ink-muted)] tabular-nums block sm:mt-1 leading-none">
                        Target ₹{formatINR(w.targetAllowance)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {!w.isGeneralPool && !w.isVirtual && w.balance > 0 && (
                      <button
                        type="button"
                        onClick={() => triggerClear(w)}
                        title="Sweep balance to Primary"
                        className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-amber-700 hover:bg-amber-700/10 transition-colors cursor-pointer"
                      >
                        <Eraser size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(w)}
                      title="Edit wallet"
                      className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors cursor-pointer"
                    >
                      <Edit3 size={14} />
                    </button>
                    {!w.isGeneralPool && (
                      <button
                        type="button"
                        onClick={() => triggerDelete(w._id)}
                        title="Delete wallet"
                        className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-rose-700 hover:bg-rose-700/10 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        type={confirmConfig.type}
        loading={loading}
        confirmText="Confirm"
      />

      {/* EDIT / CREATE WALLET MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px]"
            onClick={() => setIsModalOpen(false)}
          />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-sm bg-[var(--exp-surface)] rounded-xl p-5 shadow-xl border border-[var(--exp-border)]"
          >
            <div className="flex justify-between items-center pb-3 border-b border-[var(--exp-border-subtle)] mb-4">
              <h3 className="text-sm font-bold text-[var(--exp-ink)]">
                {editingId ? "Edit Wallet" : "New Wallet"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] rounded-md cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                  Account Type
                </label>
                <div className="grid grid-cols-3 gap-1 p-0.5 bg-[var(--exp-surface-alt)] rounded-lg">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        isGeneralPool: false,
                        isVirtual: false,
                      })
                    }
                    className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      !formData.isGeneralPool && !formData.isVirtual
                        ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                        : "text-[var(--exp-ink-muted)]"
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        isGeneralPool: false,
                        isVirtual: true,
                      })
                    }
                    className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      formData.isVirtual
                        ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                        : "text-[var(--exp-ink-muted)]"
                    }`}
                  >
                    Digital
                  </button>
                  <button
                    type="button"
                    disabled={poolExists && !formData.isGeneralPool}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        isGeneralPool: true,
                        isVirtual: false,
                        walletName: "Master Pool",
                        user: "",
                      })
                    }
                    className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      formData.isGeneralPool
                        ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                        : "text-[var(--exp-ink-muted)] disabled:opacity-30"
                    }`}
                  >
                    Primary
                  </button>
                </div>
              </div>

              {!formData.isGeneralPool && (
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    Wallet Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.walletName}
                    onChange={(e) =>
                      setFormData({ ...formData, walletName: e.target.value })
                    }
                    className="w-full h-9 bg-[var(--exp-bg)] px-3 rounded-lg border border-[var(--exp-border)] text-xs font-medium text-[var(--exp-ink)] outline-none focus:border-[var(--exp-accent)]"
                    placeholder="e.g. Daily Pocket"
                  />
                </div>
              )}

              {!formData.isGeneralPool && (
                <div className="space-y-1 relative">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    Custodian
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="w-full h-9 bg-[var(--exp-bg)] px-3 rounded-lg border border-[var(--exp-border)] text-left text-xs flex justify-between items-center cursor-pointer"
                  >
                    <span
                      className={
                        selectedUser
                          ? "text-[var(--exp-ink)] font-medium"
                          : "text-[var(--exp-ink-muted)]"
                      }
                    >
                      {selectedUser ? selectedUser.name : "Unassigned / Shared"}
                    </span>
                    <ChevronDown
                      size={14}
                      className="text-[var(--exp-ink-muted)]"
                    />
                  </button>

                  {showUserDropdown && (
                    <div className="absolute top-full left-0 w-full mt-1 bg-[var(--exp-surface)] border border-[var(--exp-border)] rounded-lg shadow-lg z-50 py-1 max-h-40 overflow-y-auto">
                      {users.map((u) => (
                        <button
                          key={u._id}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, user: u._id });
                            setShowUserDropdown(false);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs hover:bg-[var(--exp-surface-alt)] flex items-center justify-between cursor-pointer"
                        >
                          <span className="text-[var(--exp-ink)]">
                            {u.name}
                          </span>
                          {formData.user === u._id && (
                            <Check
                              size={12}
                              className="text-[var(--exp-accent-text)]"
                            />
                          )}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, user: "" });
                          setShowUserDropdown(false);
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs text-rose-700 hover:bg-rose-700/10 border-t border-[var(--exp-border-subtle)] cursor-pointer"
                      >
                        Clear Custodian
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!formData.isVirtual ? (
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    Monthly Target (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.targetAllowance}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        targetAllowance: e.target.value,
                      })
                    }
                    className="w-full h-9 bg-[var(--exp-bg)] px-3 rounded-lg border border-[var(--exp-border)] text-xs font-semibold text-[var(--exp-ink)] tabular-nums outline-none focus:border-[var(--exp-accent)]"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 p-2.5 bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/20 rounded-lg">
                  <AlertCircle
                    size={14}
                    className="text-[var(--exp-accent-text)] shrink-0"
                  />
                  <p className="text-[11px] text-[var(--exp-ink)]">
                    Digital accounts are reconciled separately from monthly cash
                    refills.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 h-9.5 bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] rounded-lg text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="animate-spin mx-auto" size={14} />
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  "Create Wallet"
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ExpenseWalletManager;
