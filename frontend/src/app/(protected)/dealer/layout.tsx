"use client";

import RoleGuard from "@/components/RoleGuard";

export default function DealerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard role="Dealer">{children}</RoleGuard>;
}
