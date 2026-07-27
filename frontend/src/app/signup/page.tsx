"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import FormField, { inputClass } from "@/components/FormField";
import { PHONE_RE, required, pattern, type FieldErrors } from "@/lib/validators";

type Field = "username" | "email" | "password" | "phoneNumber" | "role";

const ROLE_OPTIONS = [
  { role: "Farmer" as const, icon: "🌾", description: "Sell your crops directly to dealers" },
  { role: "Dealer" as const, icon: "🤝", description: "Buy fresh produce from farmers" },
];

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<"Farmer" | "Dealer" | null>(null);
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: FieldErrors<Field> = {};
    next.username = required(username, "Username") ?? undefined;
    next.email = required(email, "Email") ?? undefined;
    next.password =
      required(password, "Password") ??
      (password.length < 6 ? "Password must be at least 6 characters" : undefined);
    next.phoneNumber =
      required(phoneNumber, "Phone number") ??
      pattern(phoneNumber, PHONE_RE, "Phone number must be 10 digits") ??
      undefined;
    next.role = role ? undefined : "Please choose a role";
    setErrors(next);
    return Object.values(next).every((v) => !v);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    if (!validate() || !role) return;
    setSubmitting(true);
    try {
      await api.signup({ username, email, password, phoneNumber, roles: [role] });
      toast("Account created — please log in", "success");
      router.replace("/login");
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : "Registration failed");
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-gradient-to-br from-emerald-50 to-green-100 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-slate-800">Create your account</h2>
        <p className="mt-1 text-sm text-slate-500">Join CropDeal as a farmer or dealer</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {ROLE_OPTIONS.map((opt) => (
              <button
                key={opt.role}
                type="button"
                onClick={() => setRole(opt.role)}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  role === opt.role
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-slate-200 hover:border-emerald-200"
                }`}
              >
                <div className="text-2xl">{opt.icon}</div>
                <div className="mt-1 font-semibold text-slate-800">{opt.role}</div>
                <div className="text-xs text-slate-500">{opt.description}</div>
              </button>
            ))}
          </div>
          {errors.role && <p className="text-xs text-red-600">{errors.role}</p>}

          <FormField label="Username" error={errors.username}>
            <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} />
          </FormField>
          <FormField label="Email" error={errors.email}>
            <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </FormField>
          <FormField label="Password" error={errors.password}>
            <input
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormField>
          <FormField label="Phone Number" error={errors.phoneNumber}>
            <input
              className={inputClass}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="10-digit mobile number"
            />
          </FormField>

          {apiError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-emerald-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
