"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";
import { downloadBlob } from "@/lib/download";
import Spinner from "@/components/Spinner";
import type { Invoice } from "@/types/api";

export default function InvoicesPage() {
  const { role } = useAuth();
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [downloading, setDownloading] = useState(false);

  const load = useCallback(async () => {
    if (!role || role === "Admin") return;
    try {
      const res = role === "Farmer" ? await api.getFarmerInvoices() : await api.getDealerInvoices();
      setInvoices(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load invoices", "error");
      setInvoices([]);
    }
  }, [role, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const downloadPdf = async () => {
    setDownloading(true);
    try {
      const blob =
        role === "Farmer"
          ? await api.downloadFarmerInvoicesPdf()
          : await api.downloadDealerInvoicesPdf();
      downloadBlob(blob, "Invoices.pdf");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Download failed", "error");
    } finally {
      setDownloading(false);
    }
  };

  if (invoices === null) return <Spinner label="Loading invoices..." />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Invoices</h1>
          <p className="mt-1 text-sm text-slate-500">
            {role === "Farmer" ? "Crops you have sold" : "Crops you have purchased"}
          </p>
        </div>
        {invoices.length > 0 && (
          <button
            onClick={downloadPdf}
            disabled={downloading}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {downloading ? "Preparing..." : "Download PDF"}
          </button>
        )}
      </div>

      {invoices.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">🧾</div>
          <p className="mt-4 text-slate-500">No invoices yet.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Qty (kg)</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Transaction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.invoiceId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{inv.cropName}</td>
                  <td className="px-4 py-3">{inv.quantity}</td>
                  <td className="px-4 py-3">₹{inv.unitPrice}</td>
                  <td className="px-4 py-3 font-semibold">₹{inv.totalAmount}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      {inv.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{inv.transactionId.slice(0, 8)}…</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
