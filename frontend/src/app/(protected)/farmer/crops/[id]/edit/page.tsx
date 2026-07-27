"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import CropForm from "@/components/CropForm";
import type { Crop, CropRequest } from "@/types/api";

export default function EditCropPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getCrop(params.id);
        setCrop(res.data);
      } catch (err) {
        toast(err instanceof ApiError ? err.message : "Crop not found", "error");
        router.replace("/farmer/crops");
      }
    })();
  }, [params.id, router, toast]);

  const submit = async (values: CropRequest) => {
    try {
      await api.editCrop(params.id, values);
      toast("Crop updated", "success");
      router.push("/farmer/crops");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Update failed", "error");
    }
  };

  if (!crop) return <Spinner label="Loading crop..." />;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-800">Edit Crop</h1>
      <p className="mt-1 text-sm text-slate-500">Update details for {crop.cropName}</p>
      <div className="mt-6">
        <CropForm
          initial={crop}
          submitLabel="Save Changes"
          onSubmit={submit}
          onCancel={() => router.back()}
        />
      </div>
    </div>
  );
}
