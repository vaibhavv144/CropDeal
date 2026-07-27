"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import FormField, { inputClass } from "@/components/FormField";
import { ACCOUNT_RE, PHONE_RE, pattern, required, type FieldErrors } from "@/lib/validators";
import type { BankAccount, UserProfile } from "@/types/api";

type Field = "phoneNumber" | "bankName" | "accountNumber";

export default function ProfilePage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [bankModal, setBankModal] = useState<BankAccount | null>(null);
  const [confirmDeleteBank, setConfirmDeleteBank] = useState(false);

  const hasBank = profile && profile.bankName !== "No Account Available";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getProfile();
      setProfile(res.data);
      setPhoneNumber(res.data.phoneNumber ?? "");
      setBankName(res.data.bankName === "No Account Available" ? "" : res.data.bankName);
      setAccountNumber(res.data.accountNumber === "No Account Available" ? "" : res.data.accountNumber);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors<Field> = {};
    next.phoneNumber =
      required(phoneNumber, "Phone number") ??
      pattern(phoneNumber, PHONE_RE, "Phone number must be 10 digits") ??
      undefined;
    if (hasBank) {
      next.bankName = required(bankName, "Bank name") ?? undefined;
      next.accountNumber =
        required(accountNumber, "Account number") ??
        pattern(accountNumber, ACCOUNT_RE, "Account number must be 9-18 digits") ??
        undefined;
    }
    setErrors(next);
    if (!Object.values(next).every((v) => !v)) return;

    try {
      const res = await api.updateProfile({ phoneNumber, bankName, accountNumber });
      setProfile(res.data);
      setEditing(false);
      toast("Profile updated", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Update failed", "error");
    }
  };

  const openBankDetails = async () => {
    try {
      const res = await api.getBankAccount();
      setBankModal(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "No bank account found", "error");
    }
  };

  const deleteBank = async () => {
    if (!bankModal) return;
    try {
      await api.deleteBankAccount(bankModal.bankId);
      toast("Bank account deleted", "success");
      setConfirmDeleteBank(false);
      setBankModal(null);
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Delete failed", "error");
    }
  };

  if (loading) return <Spinner label="Loading profile..." />;
  if (!profile) return <p className="text-center text-slate-500">Could not load profile.</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-green-800 p-8 text-white shadow-lg">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-3xl">
          👤
        </div>
        <h1 className="mt-4 text-2xl font-bold">{profile.userName}</h1>
        <p className="text-sm opacity-80">{profile.email}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {!editing ? (
          <>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Phone Number</dt>
                <dd className="font-medium text-slate-800">{profile.phoneNumber || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Bank Name</dt>
                <dd className="font-medium text-slate-800">{profile.bankName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Account Number</dt>
                <dd className="font-medium text-slate-800">{profile.accountNumber}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setEditing(true)}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Edit Profile
              </button>
              {hasBank ? (
                <button
                  onClick={openBankDetails}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Bank Details
                </button>
              ) : (
                <Link
                  href="/bank-details"
                  className="rounded-xl border border-emerald-300 px-5 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Add Bank Account
                </Link>
              )}
            </div>
          </>
        ) : (
          <form onSubmit={save} className="space-y-4">
            <FormField label="Phone Number" error={errors.phoneNumber}>
              <input className={inputClass} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
            </FormField>
            {hasBank && (
              <>
                <FormField label="Bank Name" error={errors.bankName}>
                  <input className={inputClass} value={bankName} onChange={(e) => setBankName(e.target.value)} />
                </FormField>
                <FormField label="Account Number" error={errors.accountNumber}>
                  <input
                    className={inputClass}
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                  />
                </FormField>
              </>
            )}
            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {bankModal && !confirmDeleteBank && (
        <Modal title="Bank Details" onClose={() => setBankModal(null)}>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Account Holder</dt>
              <dd className="font-medium">{bankModal.accountHolderName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Account Number</dt>
              <dd className="font-medium">{bankModal.accountNumber}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">IFSC Code</dt>
              <dd className="font-medium">{bankModal.ifscCode}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Bank Name</dt>
              <dd className="font-medium">{bankModal.bankName}</dd>
            </div>
          </dl>
          <button
            onClick={() => setConfirmDeleteBank(true)}
            className="mt-6 w-full rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete Bank Account
          </button>
        </Modal>
      )}

      {confirmDeleteBank && (
        <ConfirmDialog
          title="Delete bank account?"
          message="This will remove your saved bank account details."
          onConfirm={deleteBank}
          onCancel={() => setConfirmDeleteBank(false)}
        />
      )}
    </div>
  );
}
