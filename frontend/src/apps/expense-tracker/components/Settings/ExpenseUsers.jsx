import React, { useState, useEffect, useCallback } from "react";
import {
  UserPlus,
  Search,
  X,
  Edit3,
  Trash2,
  Key,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../../shared/hooks/useApi";

const ExpenseUsers = () => {
  const { request, loading } = useApi();
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | 'password'
  const [targetUser, setTargetUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    isAdmin: false,
    allowedApps: ["EXPENSE_TRACKER"],
  });

  const loadUsers = useCallback(async () => {
    try {
      const data = await request("/users");
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  }, [request]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q)
    );
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === "password" && targetUser) {
        await request(`/users/${targetUser._id}/reset-password`, "PATCH", {
          password: formData.password,
        });
        toast.success("Password updated");
      } else if (modalMode === "edit" && targetUser) {
        await request(`/users/${targetUser._id}`, "PUT", formData);
        toast.success("User updated");
      } else {
        await request("/users/register", "POST", formData);
        toast.success("User added");
      }
      setModalMode(null);
      setTargetUser(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleDelete = async (u) => {
    try {
      await request(`/users/${u._id}`, "DELETE");
      toast.success("User removed");
      loadUsers();
    } catch {
      toast.error("Failed to delete user");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex-1 relative bg-[var(--exp-surface)] rounded-lg border border-[var(--exp-border)] focus-within:border-[var(--exp-accent)] flex items-center h-10">
          <Search
            size={15}
            className="text-[var(--exp-ink-muted)] ml-3 shrink-0"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search members..."
            className="w-full bg-transparent px-2.5 text-xs font-medium text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-1 mr-2 text-[var(--exp-ink-muted)] cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setTargetUser(null);
            setFormData({
              name: "",
              email: "",
              username: "",
              password: "",
              isAdmin: false,
              allowedApps: ["EXPENSE_TRACKER"],
            });
            setModalMode("create");
          }}
          className="h-10 px-3.5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
        >
          <UserPlus size={14} />
          <span>Add User</span>
        </button>
      </div>

      <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
        {filteredUsers.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--exp-ink-muted)]">
            No users found.
          </div>
        ) : (
          filteredUsers.map((u) => (
            <div
              key={u._id}
              className="px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] truncate">
                    {u.name}
                  </span>
                  {u.isAdmin && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] text-[9.5px] font-bold uppercase">
                      <ShieldCheck size={10} />
                      Admin
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[var(--exp-ink-muted)] block truncate mt-0.5">
                  @{u.username}
                  {u.email ? ` · ${u.email}` : ""}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setTargetUser(u);
                    setFormData({
                      name: u.name || "",
                      email: u.email || "",
                      username: u.username || "",
                      password: "",
                      isAdmin: Boolean(u.isAdmin),
                      allowedApps: u.allowedApps || ["EXPENSE_TRACKER"],
                    });
                    setModalMode("edit");
                  }}
                  title="Edit user"
                  className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] cursor-pointer"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTargetUser(u);
                    setFormData((prev) => ({ ...prev, password: "" }));
                    setModalMode("password");
                  }}
                  title="Reset password"
                  className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] cursor-pointer"
                >
                  <Key size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(u)}
                  title="Delete user"
                  className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-rose-700 hover:bg-rose-700/10 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalMode && (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px]"
            onClick={() => setModalMode(null)}
          />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-sm bg-[var(--exp-surface)] rounded-xl p-5 shadow-xl border border-[var(--exp-border)] space-y-3.5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--exp-border-subtle)]">
              <h3 className="text-sm font-bold text-[var(--exp-ink)]">
                {modalMode === "create"
                  ? "New User"
                  : modalMode === "password"
                  ? "Reset Password"
                  : "Edit User"}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1 text-[var(--exp-ink-muted)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {modalMode !== "password" && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none"
                />
              </>
            )}

            {(modalMode === "create" || modalMode === "password") && (
              <input
                type="password"
                required
                placeholder="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full h-9 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none"
              />
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-9.5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              <span>Save</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ExpenseUsers;
