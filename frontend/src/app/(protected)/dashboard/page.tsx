"use client";

import { useAuth } from "@/lib/auth-context";
import ActionCard from "@/components/ActionCard";

export default function DashboardPage() {
  const { role, email } = useAuth();

  return (
    <div>
      <div
        className={`rounded-2xl p-8 text-white shadow-lg ${
          role === "Admin"
            ? "bg-gradient-to-br from-indigo-600 to-blue-800"
            : "bg-gradient-to-br from-emerald-600 to-green-800"
        }`}
      >
        <h1 className="text-3xl font-bold">Welcome{role ? `, ${role}` : ""}!</h1>
        <p className="mt-2 text-sm opacity-80">{email}</p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {role === "Farmer" && (
          <>
            <ActionCard href="/farmer/crops" icon="🌾" title="My Crops" description="View and manage your crop listings" />
            <ActionCard href="/farmer/crops/add" icon="➕" title="Add Crop" description="List a new crop for sale" />
            <ActionCard href="/farmer/reviews" icon="⭐" title="My Reviews" description="See what dealers say about you" />
            <ActionCard href="/invoices" icon="🧾" title="Invoices" description="Your sales history and PDF reports" />
            <ActionCard href="/profile" icon="👤" title="Profile" description="Manage your account and bank details" />
          </>
        )}
        {role === "Dealer" && (
          <>
            <ActionCard href="/dealer/crops" icon="🛒" title="Marketplace" description="Browse fresh crops from farmers" />
            <ActionCard href="/dealer/cart" icon="🧺" title="Cart" description="Review your cart and check out" />
            <ActionCard href="/dealer/subscriptions" icon="🔔" title="Subscriptions" description="Crops you follow" />
            <ActionCard href="/dealer/ratings" icon="⭐" title="My Ratings" description="Reviews you have written" />
            <ActionCard href="/invoices" icon="🧾" title="Invoices" description="Your purchase history and PDFs" />
            <ActionCard href="/profile" icon="👤" title="Profile" description="Manage your account and bank details" />
          </>
        )}
        {role === "Admin" && (
          <>
            <ActionCard href="/admin/users" icon="🧑‍💼" title="Manage Users" description="Enable, disable, or remove accounts" color="indigo" />
          </>
        )}
      </div>
    </div>
  );
}
