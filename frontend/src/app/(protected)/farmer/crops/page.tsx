"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { Crop } from "@/types/api";

export default function FarmerCropsPage() {
  const { toast } = useToast();
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [deleting, setDeleting] = useState<Crop | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.getMyCrops();
      setCrops(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load crops", "error");
      setCrops([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await api.deleteCrop(deleting.cropId);
      toast("Crop deleted", "success");
      setDeleting(null);
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Delete failed", "error");
    }
  };

  if (crops === null) return <Spinner label="Loading your crops..." />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Crops</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your crop listings</p>
        </div>
        <Link
          href="/farmer/crops/add"
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          + Add Crop
        </Link>
      </div>

      {crops.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">🌾</div>
          <p className="mt-4 text-slate-500">You haven&apos;t listed any crops yet.</p>
          <Link href="/farmer/crops/add" className="mt-2 inline-block text-sm font-medium text-emerald-600 hover:underline">
            List your first crop
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {crops.map((crop) => (
            <div key={crop.cropId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold text-slate-800">{crop.cropName}</h3>
                {crop.isSold ? (
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
                    Sold Out
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Available
                  </span>
                )}
              </div>
              <dl className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <dt>Type</dt>
                  <dd className="font-medium">{crop.cropType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Quantity</dt>
                  <dd className="font-medium">{crop.quantityInKg} kg</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Price</dt>
                  <dd className="font-medium">₹{crop.price}/kg</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Location</dt>
                  <dd className="font-medium">{crop.location}</dd>
                </div>
              </dl>
              <div className="mt-5 flex gap-2">
                <Link
                  href={`/farmer/crops/${crop.cropId}/edit`}
                  className="flex-1 rounded-xl border border-emerald-300 py-2 text-center text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Edit
                </Link>
                <button
                  onClick={() => setDeleting(crop)}
                  className="flex-1 rounded-xl border border-red-300 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete crop?"
          message={`"${deleting.cropName}" will be permanently removed from your listings.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
