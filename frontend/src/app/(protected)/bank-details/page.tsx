"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import FormField, { inputClass } from "@/components/FormField";
import { ACCOUNT_RE, BANKCODE_RE, IFSC_RE, pattern, required, type FieldErrors } from "@/lib/validators";

type Field = "accountHolderName" | "accountNumber" | "ifscCode" | "bankName";

export default function BankDetailsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors<Field> = {};
    next.accountHolderName = required(accountHolderName, "Account holder name") ?? undefined;
    next.accountNumber =
      required(accountNumber, "Account number") ??
      pattern(accountNumber, ACCOUNT_RE, "Account number must be 9-18 digits") ??
      undefined;
    next.ifscCode =
      required(ifscCode, "IFSC code") ??
      pattern(ifscCode, IFSC_RE, "IFSC must look like HDFC0001234") ??
      undefined;
    next.bankName =
      required(bankName, "Bank code") ??
      pattern(bankName, BANKCODE_RE, "Bank code must be 3 uppercase letters (e.g. HDF)") ??
      undefined;
    setErrors(next);
    if (!Object.values(next).every((v) => !v)) return;

    setSubmitting(true);
    try {
      await api.addBankAccount({ accountHolderName, accountNumber, ifscCode, bankName });
      toast("Bank account added", "success");
      router.push("/profile");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to add bank account", "error");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-800">Add Bank Account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Your bank account is used for settlement of crop purchases and sales.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormField label="Account Holder Name" error={errors.accountHolderName}>
          <input
            className={inputClass}
            value={accountHolderName}
            onChange={(e) => setAccountHolderName(e.target.value)}
          />
        </FormField>
        <FormField label="Account Number" error={errors.accountNumber}>
          <input className={inputClass} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
        </FormField>
        <FormField label="IFSC Code" error={errors.ifscCode}>
          <input
            className={inputClass}
            value={ifscCode}
            onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
            placeholder="HDFC0001234"
          />
        </FormField>
        <FormField label="Bank Code" error={errors.bankName}>
          <input
            className={inputClass}
            value={bankName}
            onChange={(e) => setBankName(e.target.value.toUpperCase())}
            placeholder="e.g. HDF"
          />
        </FormField>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save Bank Account"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
        </div>
      </form>
    </div>
  );
}
