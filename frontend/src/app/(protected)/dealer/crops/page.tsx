"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import Modal from "@/components/Modal";
import StarRating from "@/components/StarRating";
import FormField, { inputClass } from "@/components/FormField";
import type { Crop } from "@/types/api";

const titleCase = (s: string) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());

export default function MarketplacePage() {
  const { toast } = useToast();
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [subscribedIds, setSubscribedIds] = useState<Set<string>>(new Set());
  const [cartIds, setCartIds] = useState<Set<string>>(new Set());
  const [cartModal, setCartModal] = useState<Crop | null>(null);
  const [quantity, setQuantity] = useState("");
  const [reviewModal, setReviewModal] = useState<Crop | null>(null);
  const [stars, setStars] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [cropsRes, cartRes, subsRes] = await Promise.all([
        api.getAllCrops(),
        api.getCart(),
        api.getSubscriptions(),
      ]);
      setCrops(cropsRes.data.filter((c) => !c.isSold));
      setCartIds(new Set(cartRes.data.map((i) => i.cropId)));
      setSubscribedIds(new Set(subsRes.data.map((s) => s.cropId)));
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load marketplace", "error");
      setCrops([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const subscribe = async (crop: Crop) => {
    try {
      await api.subscribe(crop.cropId);
      setSubscribedIds((prev) => new Set(prev).add(crop.cropId));
      toast(`Subscribed to ${titleCase(crop.cropName)}`, "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Subscription failed", "error");
    }
  };

  const addToCart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartModal) return;
    const qty = parseFloat(quantity);
    if (Number.isNaN(qty) || qty <= 0) {
      toast("Enter a valid quantity", "error");
      return;
    }
    setBusy(true);
    try {
      await api.addToCart(cartModal.cropId, qty);
      setCartIds((prev) => new Set(prev).add(cartModal.cropId));
      toast(`${titleCase(cartModal.cropName)} added to cart`, "success");
      setCartModal(null);
      setQuantity("");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not add to cart", "error");
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModal) return;
    if (stars < 1) {
      toast("Please choose a star rating", "error");
      return;
    }
    if (!reviewText.trim()) {
      toast("Please write a short review", "error");
      return;
    }
    setBusy(true);
    try {
      await api.addRating({ farmerId: reviewModal.farmerId, ratingStar: stars, review: reviewText });
      toast("Review submitted", "success");
      setReviewModal(null);
      setStars(0);
      setReviewText("");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not submit review", "error");
    } finally {
      setBusy(false);
    }
  };

  if (crops === null) return <Spinner label="Loading marketplace..." />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Marketplace</h1>
          <p className="mt-1 text-sm text-slate-500">Fresh crops available from farmers</p>
        </div>
        <Link
          href="/dealer/cart"
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Go to Cart 🧺
        </Link>
      </div>

      {crops.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">🌾</div>
          <p className="mt-4 text-slate-500">No crops available right now. Check back soon!</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {crops.map((crop) => (
            <div key={crop.cropId} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold text-slate-800">{titleCase(crop.cropName)}</h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  {crop.cropType}
                </span>
              </div>
              <dl className="mt-4 flex-1 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <dt>Available</dt>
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
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setCartModal(crop)}
                  disabled={cartIds.has(crop.cropId)}
                  className="rounded-xl bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cartIds.has(crop.cropId) ? "In Cart ✓" : "Add to Cart"}
                </button>
                <button
                  onClick={() => subscribe(crop)}
                  disabled={subscribedIds.has(crop.cropId)}
                  className="rounded-xl border border-emerald-300 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {subscribedIds.has(crop.cropId) ? "Subscribed ✓" : "Subscribe"}
                </button>
                <button
                  onClick={() => setReviewModal(crop)}
                  className="col-span-2 rounded-xl border border-slate-300 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  ⭐ Review Farmer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {cartModal && (
        <Modal title={`Add ${titleCase(cartModal.cropName)} to cart`} onClose={() => setCartModal(null)}>
          <form onSubmit={addToCart} className="space-y-4">
            <p className="text-sm text-slate-500">
              Available: <span className="font-medium text-slate-700">{cartModal.quantityInKg} kg</span> at ₹
              {cartModal.price}/kg
            </p>
            <FormField label="Quantity (kg)">
              <input
                type="number"
                step="0.01"
                min="1"
                className={inputClass}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                autoFocus
              />
            </FormField>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Adding..." : "Add to Cart"}
            </button>
          </form>
        </Modal>
      )}

      {reviewModal && (
        <Modal title={`Review farmer of ${titleCase(reviewModal.cropName)}`} onClose={() => setReviewModal(null)}>
          <form onSubmit={submitReview} className="space-y-4">
            <div className="flex justify-center">
              <StarRating value={stars} onChange={setStars} size="text-3xl" />
            </div>
            <FormField label="Review">
              <textarea
                className={`${inputClass} min-h-24 resize-y`}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={500}
                placeholder="Share your experience with this farmer..."
              />
            </FormField>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
