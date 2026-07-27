"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import Modal from "@/components/Modal";
import FormField, { inputClass } from "@/components/FormField";
import type { CartItem, Invoice, PaymentMethod } from "@/types/api";

export default function CartPage() {
  const router = useRouter();
  const { email } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<CartItem[] | null>(null);
  const [editQty, setEditQty] = useState<Record<string, string>>({});
  const [checkout, setCheckout] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [rzpReady, setRzpReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [purchased, setPurchased] = useState<Invoice[] | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.getCart();
      setItems(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to load cart", "error");
      setItems([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const total = (items ?? []).reduce((sum, i) => sum + i.lineTotal, 0);

  const updateQty = async (item: CartItem) => {
    const qty = parseFloat(editQty[item.cropId] ?? "");
    if (Number.isNaN(qty) || qty <= 0) {
      toast("Enter a valid quantity", "error");
      return;
    }
    try {
      const res = await api.editCartItem(item.cropId, qty);
      setItems(res.data);
      setEditQty((prev) => ({ ...prev, [item.cropId]: "" }));
      toast("Quantity updated", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Update failed", "error");
    }
  };

  const clearCart = async () => {
    try {
      await api.clearCart();
      setItems([]);
      toast("Cart cleared", "info");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to clear cart", "error");
    }
  };

  const finishPurchase = useCallback(
    (invoices: Invoice[]) => {
      setCheckout(false);
      setItems([]);
      setPurchased(invoices);
      setTimeout(() => router.push("/dashboard"), 4000);
    },
    [router]
  );

  const payDirect = async () => {
    if (method === "UPI" && !upiId.trim()) {
      toast("Enter your UPI ID", "error");
      return;
    }
    if (method === "CreditCard" && (!cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim())) {
      toast("Fill in all card details", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await api.purchase(method);
      toast("Payment successful", "success");
      finishPurchase(res.data);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Purchase failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const payRazorpay = async () => {
    setBusy(true);
    try {
      const orderRes = await api.createRazorpayOrder();
      const order = orderRes.data;
      setCheckout(false);
      const rzp = new window.Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "CropDeal",
        description: "Crop purchase",
        prefill: { email: email ?? undefined },
        theme: { color: "#059669" },
        modal: { ondismiss: () => toast("Payment cancelled", "info") },
        handler: async (response) => {
          try {
            const verifyRes = await api.verifyPayment({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            });
            toast("Payment verified", "success");
            finishPurchase(verifyRes.data);
          } catch (err) {
            toast(err instanceof ApiError ? err.message : "Payment verification failed", "error");
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not start Razorpay payment", "error");
    } finally {
      setBusy(false);
    }
  };

  if (purchased) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
          ✅
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-800">Purchase Complete!</h1>
        <p className="mt-2 text-sm text-slate-500">
          {purchased.length} invoice{purchased.length > 1 ? "s" : ""} generated — total ₹
          {purchased.reduce((s, i) => s + i.totalAmount, 0)}
        </p>
        <p className="mt-4 text-xs text-slate-400">Redirecting to your dashboard...</p>
        <Link href="/invoices" className="mt-4 inline-block text-sm font-medium text-emerald-600 hover:underline">
          View invoices
        </Link>
      </div>
    );
  }

  if (items === null) return <Spinner label="Loading cart..." />;

  return (
    <div>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onLoad={() => setRzpReady(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Cart</h1>
          <p className="mt-1 text-sm text-slate-500">Review items before checkout</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-4xl">🧺</div>
          <p className="mt-4 text-slate-500">Your cart is empty.</p>
          <Link href="/dealer/crops" className="mt-2 inline-block text-sm font-medium text-emerald-600 hover:underline">
            Browse the marketplace
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-4">
            {items.map((item) => (
              <div
                key={item.cropId}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">{item.cropName}</h3>
                  <p className="text-sm text-slate-500">
                    {item.quantityInKg} kg × ₹{item.unitPrice}/kg
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="New qty"
                    className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    value={editQty[item.cropId] ?? ""}
                    onChange={(e) => setEditQty((prev) => ({ ...prev, [item.cropId]: e.target.value }))}
                  />
                  <button
                    onClick={() => updateQty(item)}
                    className="rounded-xl border border-emerald-300 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    Update
                  </button>
                  <span className="w-24 text-right font-semibold text-slate-800">₹{item.lineTotal}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between rounded-2xl bg-gradient-to-br from-emerald-600 to-green-800 p-6 text-white shadow-lg">
            <div>
              <p className="text-sm opacity-80">Total ({items.length} item{items.length > 1 ? "s" : ""})</p>
              <p className="text-3xl font-extrabold">₹{total}</p>
            </div>
            <button
              onClick={() => setCheckout(true)}
              className="rounded-2xl bg-white px-8 py-3 font-semibold text-emerald-700 shadow hover:bg-emerald-50"
            >
              Checkout
            </button>
          </div>
        </>
      )}

      {checkout && (
        <Modal title="Choose payment method" onClose={() => setCheckout(false)}>
          <div className="space-y-3">
            {(["UPI", "CreditCard", "Razorpay"] as PaymentMethod[]).map((m) => (
              <label
                key={m}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 ${
                  method === m ? "border-emerald-500 bg-emerald-50" : "border-slate-200"
                } ${m === "Razorpay" && !rzpReady ? "opacity-50" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={method === m}
                  disabled={m === "Razorpay" && !rzpReady}
                  onChange={() => setMethod(m)}
                />
                <span className="font-medium text-slate-700">
                  {m === "UPI" && "📱 UPI"}
                  {m === "CreditCard" && "💳 Credit Card"}
                  {m === "Razorpay" && `⚡ Razorpay${rzpReady ? "" : " (loading...)"}`}
                </span>
              </label>
            ))}

            {method === "UPI" && (
              <FormField label="UPI ID">
                <input
                  className={inputClass}
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                />
              </FormField>
            )}
            {method === "CreditCard" && (
              <div className="space-y-3">
                <FormField label="Card Number">
                  <input
                    className={inputClass}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Expiry">
                    <input
                      className={inputClass}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                    />
                  </FormField>
                  <FormField label="CVV">
                    <input
                      type="password"
                      className={inputClass}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                    />
                  </FormField>
                </div>
              </div>
            )}

            <button
              onClick={method === "Razorpay" ? payRazorpay : payDirect}
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? "Processing..." : `Pay ₹${total}`}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
