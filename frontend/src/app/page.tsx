import Link from "next/link";

const FEATURES = [
  {
    icon: "🌾",
    title: "Quality Crops",
    description: "Fresh produce listed directly by verified farmers across the country.",
  },
  {
    icon: "💰",
    title: "Fair Pricing",
    description: "Transparent prices with no middlemen — farmers earn more, dealers pay less.",
  },
  {
    icon: "🚚",
    title: "Fast Delivery",
    description: "Streamlined purchasing with instant invoices and secure online payments.",
  },
];

export default function HomePage() {
  return (
    <main className="flex-1">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold text-emerald-700">🌾 CropDeal</span>
          <div className="flex gap-2">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 px-4 py-24 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold text-white sm:text-5xl">
          Connecting Farmers and Dealers, <span className="text-emerald-400">Directly</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
          List your crops, discover fresh produce, and trade with confidence on India&apos;s
          agricultural marketplace.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-2xl bg-emerald-500 px-8 py-3 font-semibold text-white shadow-lg hover:bg-emerald-600"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="rounded-2xl border border-slate-500 px-8 py-3 font-semibold text-slate-200 hover:bg-slate-800"
          >
            Sign In
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold text-slate-800">Why CropDeal?</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="text-4xl">{f.icon}</div>
              <h3 className="mt-4 text-lg font-semibold text-slate-800">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        © 2026 Crop Deal Management Pvt Ltd.
      </footer>
    </main>
  );
}
