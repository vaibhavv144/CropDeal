"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import StarRating from "@/components/StarRating";
import type { Rating } from "@/types/api";

export default function FarmerReviewsPage() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Rating[] | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getFarmerReviews();
        setReviews(res.data);
      } catch (err) {
        toast(err instanceof ApiError ? err.message : "Failed to load reviews", "error");
        setReviews([]);
      }
    })();
  }, [toast]);

  if (reviews === null) return <Spinner label="Loading reviews..." />;

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.ratingStar, 0) / reviews.length
      : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">My Reviews</h1>
      <p className="mt-1 text-sm text-slate-500">What dealers say about your crops</p>

      {reviews.length > 0 && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-800 p-6 text-white shadow-lg">
          <span className="text-4xl font-extrabold">{average.toFixed(1)}</span>
          <div>
            <StarRating value={Math.round(average)} />
            <p className="text-sm opacity-80">
              Based on {reviews.length} review{reviews.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">⭐</div>
          <p className="mt-4 text-slate-500">No reviews yet.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {reviews.map((r) => (
            <div key={r.ratingId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">{r.dealerName ?? "Dealer"}</span>
                <span className="text-xs text-slate-400">
                  {new Date(r.createdOn).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-2">
                <StarRating value={r.ratingStar} size="text-lg" />
              </div>
              <p className="mt-2 text-sm text-slate-600">{r.review}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
