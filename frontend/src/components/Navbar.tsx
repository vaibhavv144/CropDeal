"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

interface NavLink {
  href: string;
  label: string;
}

const LINKS: Record<string, NavLink[]> = {
  Farmer: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/farmer/crops", label: "My Crops" },
    { href: "/farmer/crops/add", label: "Add Crop" },
    { href: "/farmer/reviews", label: "My Reviews" },
    { href: "/invoices", label: "Invoices" },
    { href: "/profile", label: "Profile" },
  ],
  Dealer: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dealer/crops", label: "Marketplace" },
    { href: "/dealer/cart", label: "Cart" },
    { href: "/dealer/subscriptions", label: "Subscriptions" },
    { href: "/dealer/ratings", label: "My Ratings" },
    { href: "/invoices", label: "Invoices" },
    { href: "/profile", label: "Profile" },
  ],
  Admin: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/admin/users", label: "Manage Users" },
  ],
};

export default function Navbar() {
  const { role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links = role ? (LINKS[role] ?? []) : [];

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold text-emerald-700">
          🌾 CropDeal
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="ml-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Logout
          </button>
        </div>

        <button
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 px-4 pb-4 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-emerald-50"
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="mt-2 w-full rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
