"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import StarRating from "@/components/StarRating";
import FormField, { inputClass } from "@/components/FormField";
import type { Rating } from "@/types/api";

export default function DealerRatingsPage() {
  const { toast } = useToast();
  const [ratings, setRatings] = useState<Rating[] | null>(null);
  const [editing, setEditing] = useState<Rating | null>(null);
  const [stars, setStars] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [deleting, setDeleting] = useState<Rating | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.getMyRatings();
      setRatings(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load ratings", "error");
      setRatings([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (rating: Rating) => {
    setEditing(rating);
    setStars(rating.ratingStar);
    setReviewText(rating.review);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await api.editRating(editing.ratingId, { ratingStar: stars, review: reviewText });
      toast("Rating updated", "success");
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Update failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await api.deleteRating(deleting.ratingId);
      toast("Rating deleted", "success");
      setDeleting(null);
      load();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Delete failed", "error");
    }
  };

  if (ratings === null) return <Spinner label="Loading your ratings..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">My Ratings</h1>
      <p className="mt-1 text-sm text-slate-500">Reviews you have written for farmers</p>

      {ratings.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">⭐</div>
          <p className="mt-4 text-slate-500">You haven&apos;t written any reviews yet.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {ratings.map((r) => (
            <div key={r.ratingId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">To: {r.farmerName ?? "Farmer"}</span>
                <span className="text-xs text-slate-400">
                  {new Date(r.createdOn).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-2">
                <StarRating value={r.ratingStar} size="text-lg" />
              </div>
              <p className="mt-2 text-sm text-slate-600">{r.review}</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => openEdit(r)}
                  className="rounded-xl border border-emerald-300 px-4 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleting(r)}
                  className="rounded-xl border border-red-300 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title="Edit rating" onClose={() => setEditing(null)}>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="flex justify-center">
              <StarRating value={stars} onChange={setStars} size="text-3xl" />
            </div>
            <FormField label="Review">
              <textarea
                className={`${inputClass} min-h-24 resize-y`}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={500}
              />
            </FormField>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete rating?"
          message="This review will be permanently removed."
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
