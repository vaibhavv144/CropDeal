"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import type { Subscription } from "@/types/api";

export default function SubscriptionsPage() {
  const { toast } = useToast();
  const [subs, setSubs] = useState<Subscription[] | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getSubscriptions();
        setSubs(res.data);
      } catch (err) {
        toast(err instanceof ApiError ? err.message : "Failed to load subscriptions", "error");
        setSubs([]);
      }
    })();
  }, [toast]);

  if (subs === null) return <Spinner label="Loading subscriptions..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">My Subscriptions</h1>
      <p className="mt-1 text-sm text-slate-500">Crops you are following</p>

      {subs.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">🔔</div>
          <p className="mt-4 text-slate-500">You haven&apos;t subscribed to any crops yet.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Farmer</th>
                <th className="px-4 py-3">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subs.map((s) => (
                <tr key={s.subscriptionId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{s.cropName}</td>
                  <td className="px-4 py-3">{s.farmerName}</td>
                  <td className="px-4 py-3">{new Date(s.createdOn).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
