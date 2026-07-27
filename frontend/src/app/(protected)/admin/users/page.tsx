"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { downloadBlob } from "@/lib/download";
import Spinner from "@/components/Spinner";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { UserSummary } from "@/types/api";

export default function ManageUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserSummary[] | null>(null);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<UserSummary | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.getAllUsers();
      setUsers(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load users", "error");
      setUsers([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const nonAdminUsers = useMemo(
    () => (users ?? []).filter((u) => !u.roles.includes("Admin")),
    [users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nonAdminUsers;
    return nonAdminUsers.filter(
      (u) => u.userName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [nonAdminUsers, search]);

  const activeCount = nonAdminUsers.filter((u) => u.isActive).length;

  const toggleActive = async (user: UserSummary) => {
    setBusyId(user.id);
    try {
      if (user.isActive) {
        await api.disableUser(user.id);
        toast(`${user.userName} disabled`, "info");
      } else {
        await api.enableUser(user.id);
        toast(`${user.userName} enabled`, "success");
      }
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Action failed", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await api.deleteUser(deleting.id);
      toast(`${deleting.userName} deleted`, "success");
      setDeleting(null);
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Delete failed", "error");
    }
  };

  const downloadPdf = async (user: UserSummary) => {
    try {
      const blob = await api.downloadUserInvoicesPdf(user.id);
      downloadBlob(blob, `${user.userName}-invoices.pdf`);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Download failed", "error");
    }
  };

  if (users === null) return <Spinner label="Loading users..." />;

  return (
    <div>
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-800 p-8 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Manage Users</h1>
        <p className="mt-1 text-sm opacity-80">Enable, disable, or remove platform accounts</p>
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/10 p-4 text-center">
            <p className="text-2xl font-extrabold">{nonAdminUsers.length}</p>
            <p className="text-xs opacity-80">Total Users</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 text-center">
            <p className="text-2xl font-extrabold">{activeCount}</p>
            <p className="text-xs opacity-80">Active</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 text-center">
            <p className="text-2xl font-extrabold">{nonAdminUsers.length - activeCount}</p>
            <p className="text-xs opacity-80">Inactive</p>
          </div>
        </div>
      </div>

      <input
        className="mt-6 w-full max-w-md rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        placeholder="Search by username or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No users found.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{user.userName}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                      {user.roles.join(", ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">{user.phoneNumber || "—"}</td>
                  <td className="px-4 py-3">
                    {user.isActive ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
                        Disabled
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleActive(user)}
                        disabled={busyId === user.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                          user.isActive
                            ? "border border-amber-300 text-amber-700 hover:bg-amber-50"
                            : "border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {user.isActive ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => downloadPdf(user)}
                        className="rounded-lg border border-indigo-300 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                      >
                        Invoices PDF
                      </button>
                      <button
                        onClick={() => setDeleting(user)}
                        className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.userName}?`}
          message={`This permanently removes ${deleting.email} along with their crops, ratings, and subscriptions.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
