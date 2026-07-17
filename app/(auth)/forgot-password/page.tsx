"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Logo & Header */}
      <div className="text-center space-y-3">
        <Link href="/" className="inline-block">
          <h1 className="text-4xl font-bold logo-glow bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
            AI Marketing OS
          </h1>
        </Link>
        <p className="text-[var(--text-secondary)] text-base">
          Reset your password
        </p>
      </div>

      {/* Glass Card */}
      <div className="glass-card p-8 space-y-6">
        {/* Success State */}
        {success ? (
          <div className="text-center space-y-6">
            {/* Checkmark Icon */}
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                Check your email
              </h2>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                We&apos;ve sent a password reset link to{" "}
                <span className="text-indigo-400 font-medium">{email}</span>.
                <br />
                Click the link in the email to reset your password.
              </p>
            </div>

            <div className="auth-success text-sm">
              💡 Didn&apos;t receive the email? Check your spam folder or try
              again.
            </div>

            <button
              onClick={() => {
                setSuccess(false);
                setEmail("");
              }}
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <>
            {/* Error Message */}
            {error && (
              <div className="auth-error flex items-center gap-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="shrink-0"
                >
                  <circle
                    cx="10"
                    cy="10"
                    r="9"
                    stroke="#fca5a5"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10 6v5M10 13.5v.5"
                    stroke="#fca5a5"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                {error}
              </div>
            )}

            {/* Info */}
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Enter the email address associated with your account. We&apos;ll
              send you a link to reset your password.
            </p>

            {/* Reset Form */}
            <form onSubmit={handleReset} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="reset-email"
                  className="block text-sm font-medium text-[var(--text-secondary)]"
                >
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                  className="auth-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="spinner" />
                    Sending link...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Footer */}
      <p className="text-center text-sm text-[var(--text-muted)]">
        Remember your password?{" "}
        <Link
          href="/login"
          className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
