"use client";

import Link from "next/link";

export default function ActionCard({
  href,
  icon,
  title,
  description,
  color = "emerald",
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  color?: "emerald" | "indigo";
}) {
  const accent =
    color === "indigo"
      ? "hover:border-indigo-300 group-hover:bg-indigo-100"
      : "hover:border-emerald-300 group-hover:bg-emerald-100";
  return (
    <Link
      href={href}
      className={`group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg ${accent.split(" ")[0]}`}
    >
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
          color === "indigo" ? "bg-indigo-50" : "bg-emerald-50"
        } ${accent.split(" ")[1]}`}
      >
        {icon}
      </div>
      <h3 className="mb-1 font-semibold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
    </Link>
  );
}
