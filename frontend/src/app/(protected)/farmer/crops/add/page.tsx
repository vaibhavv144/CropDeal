"use client";

import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import CropForm from "@/components/CropForm";
import type { CropRequest } from "@/types/api";

export default function AddCropPage() {
  const router = useRouter();
  const { toast } = useToast();

  const submit = async (values: CropRequest) => {
    try {
      await api.addCrop(values);
      toast("Crop listed successfully", "success");
      router.push("/farmer/crops");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to add crop", "error");
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-800">Add Crop</h1>
      <p className="mt-1 text-sm text-slate-500">List a new crop for dealers to purchase</p>
      <div className="mt-6">
        <CropForm submitLabel="List Crop" onSubmit={submit} onCancel={() => router.back()} />
      </div>
    </div>
  );
}
