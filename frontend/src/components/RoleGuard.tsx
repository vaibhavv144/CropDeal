"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";
import Spinner from "@/components/Spinner";
import type { Role } from "@/types/api";

export default function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const { ready, authenticated, role: userRole } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const allowed = authenticated && userRole === role;

  useEffect(() => {
    if (ready && authenticated && userRole !== role) {
      toast("You are not authorized to view that page", "error");
      router.replace("/dashboard");
    }
  }, [ready, authenticated, userRole, role, router, toast]);

  if (!ready || !allowed) return <Spinner />;
  return <>{children}</>;
}
