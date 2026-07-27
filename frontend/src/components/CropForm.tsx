"use client";

import { useState } from "react";
import FormField, { inputClass } from "@/components/FormField";
import { min, required, type FieldErrors } from "@/lib/validators";
import type { CropRequest } from "@/types/api";

type Field = "cropName" | "cropType" | "quantityInKg" | "location" | "price";

export default function CropForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<CropRequest>;
  submitLabel: string;
  onSubmit: (values: CropRequest) => Promise<void>;
  onCancel: () => void;
}) {
  const [cropName, setCropName] = useState(initial?.cropName ?? "");
  const [cropType, setCropType] = useState(initial?.cropType ?? "");
  const [quantityInKg, setQuantityInKg] = useState(initial?.quantityInKg?.toString() ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [price, setPrice] = useState(initial?.price?.toString() ?? "");
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantityInKg);
    const prc = parseFloat(price);
    const next: FieldErrors<Field> = {};
    next.cropName = required(cropName, "Crop name") ?? undefined;
    next.cropType = required(cropType, "Crop type") ?? undefined;
    next.location = required(location, "Location") ?? undefined;
    next.quantityInKg = Number.isNaN(qty)
      ? "Quantity is required"
      : (min(qty, 1, "Quantity") ?? undefined);
    next.price = Number.isNaN(prc) ? "Price is required" : (min(prc, 1, "Price") ?? undefined);
    setErrors(next);
    if (!Object.values(next).every((v) => !v)) return;

    setSubmitting(true);
    try {
      await onSubmit({ cropName, cropType, quantityInKg: qty, location, price: prc });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <FormField label="Crop Name" error={errors.cropName}>
        <input className={inputClass} value={cropName} onChange={(e) => setCropName(e.target.value)} />
      </FormField>
      <FormField label="Crop Type" error={errors.cropType}>
        <input
          className={inputClass}
          value={cropType}
          onChange={(e) => setCropType(e.target.value)}
          placeholder="e.g. Grain, Vegetable, Fruit"
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Quantity (kg)" error={errors.quantityInKg}>
          <input
            type="number"
            step="0.01"
            className={inputClass}
            value={quantityInKg}
            onChange={(e) => setQuantityInKg(e.target.value)}
          />
        </FormField>
        <FormField label="Price per kg (₹)" error={errors.price}>
          <input
            type="number"
            step="0.01"
            className={inputClass}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </FormField>
      </div>
      <FormField label="Location" error={errors.location}>
        <input className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} />
      </FormField>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
