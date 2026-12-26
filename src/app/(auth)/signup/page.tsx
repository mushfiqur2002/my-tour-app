"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Button from "../../../components/Button";
import { signUpWithEmail } from "../../actions/auth";

export default function SignUpPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "user",
    name: "",
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [animKey, setAnimKey] = useState(0);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const target = e.target;
    const name = target.name;
    const value =
      target.type === "checkbox"
        ? (target as HTMLInputElement).checked
        : target.value;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    startTransition(async () => {
      try {
        const payload = new FormData();
        payload.set("name", formData.name);
        payload.set("email", formData.email);
        payload.set("password", formData.password);
        payload.set("role", formData.role);

        await signUpWithEmail({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        });

        setStatusMessage("Account created! Redirecting to home...");
        setAnimKey((k) => k + 1);

        router.push("/");
        router.refresh();
      } catch (error: unknown) {
        if (
          typeof error === "object" &&
          error !== null &&
          "digest" in error &&
          String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
        ) {
          throw error;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not create your account. Please try again."
        );
        setAnimKey((k) => k + 1);
      }
    });
  };

  return (
    <main className="min-h-[calc(100vh-10rem)] w-full flex flex-col items-center justify-center gap-5 py-10 px-4">
      <div className="w-full max-w-md bg-white p-7 sm:p-8 rounded-2xl shadow-xs border border-gray-200/80 space-y-6">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-extrabold text-gray-900">
            Create an Account
          </h1>
          <p className="text-sm text-gray-500">
            Get started with your tour profile
          </p>
        </div>

        {/* Animated Error / Status Banners */}
        {errorMessage && (
          <div
            key={`err-${animKey}`}
            role="alert"
            className="auth-shake flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div
            key={`ok-${animKey}`}
            role="status"
            className="auth-pop flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#A1CB35]/15 border border-[#A1CB35]/50 text-xs text-[#3f5908] font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5F8314]" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="role" className="text-sm font-medium text-gray-700">
              I am registering as a
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isPending}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm bg-white transition-colors cursor-pointer disabled:bg-gray-50"
            >
              <option value="user">User / Traveler</option>
              <option value="agency">Agency</option>
              <option value="driver">Driver</option>
              <option value="hotelier">Hotelier</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={isPending}
              required
              placeholder="Your full name"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm transition-colors disabled:bg-gray-50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={isPending}
              required
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm transition-colors disabled:bg-gray-50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={isPending}
                required
                placeholder="Create a strong password"
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-gray-300 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm transition-colors disabled:bg-gray-50"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="terms"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
              disabled={isPending}
              required
              className="rounded border-gray-300 accent-[#A1CB35] cursor-pointer"
            />
            <label
              htmlFor="terms"
              className="text-xs text-gray-600 cursor-pointer"
            >
              I agree to the{" "}
              <Link
                href="#"
                className="text-[#5F8314] hover:underline font-semibold"
              >
                Terms and Conditions
              </Link>
            </label>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2.5 px-4 bg-[#A1CB35] hover:bg-[#91ba29] disabled:opacity-70 text-[#1A2E05] font-semibold rounded-xl transition-all cursor-pointer text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isPending ? "Creating account..." : "Sign Up"}</span>
          </button>
        </form>
      </div>

      <div className="flex items-center justify-center gap-3 flex-col text-center">
        <p className="text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/signin"
            className="text-[#5F8314] font-semibold hover:underline"
          >
            Sign in
          </Link>
        </p>
        <Button text="back to home" isDark={false} link="/" />
      </div>

      <style jsx>{`
        @keyframes authShake {
          0%, 100% { transform: translateX(0); opacity: 1; }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes authPop {
          0% { transform: translateY(6px) scale(0.97); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .auth-shake {
          animation: authShake 0.38s ease-out;
        }
        .auth-pop {
          animation: authPop 0.28s ease-out;
        }
      `}</style>
    </main>
  );
}