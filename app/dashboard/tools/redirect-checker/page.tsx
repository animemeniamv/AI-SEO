"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { RedirectCheckerResult } from "@/types/tools";

export default function RedirectCheckerPage() {
  const [result, setResult] = useState<RedirectCheckerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/redirect-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: values.url }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Check failed");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (code: number) => {
    if (code >= 200 && code < 300) return "bg-emerald-500 text-white";
    if (code >= 300 && code < 400) return "bg-amber-500 text-white";
    if (code >= 400) return "bg-red-500 text-white";
    return "bg-gray-500 text-white";
  };

  const getStatusBorderColor = (code: number) => {
    if (code >= 200 && code < 300) return "border-emerald-500/30";
    if (code >= 300 && code < 400) return "border-amber-500/30";
    if (code >= 400) return "border-red-500/30";
    return "border-gray-500/30";
  };

  return (
    <ToolPageWrapper
      title="Redirect Checker"
      subtitle="Trace the full redirect chain for any URL. See every hop with status codes, timing, and the final destination."
      icon="🔀"
      accentColor="orange"
    >
      <ToolInput
        fields={[
          { key: "url", label: "URL to Check", placeholder: "https://example.com/old-page", type: "url" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Trace Redirects"
        loadingText="Tracing..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-5 text-center">
              <div className={`text-3xl font-bold ${result.isRedirected ? "text-amber-400" : "text-emerald-400"}`}>
                {result.totalHops}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Redirects</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-white">{result.totalTimeMs}<span className="text-sm text-[var(--text-muted)]">ms</span></div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Total Time</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className={`text-3xl font-bold ${result.isRedirected ? "text-amber-400" : "text-emerald-400"}`}>
                {result.isRedirected ? "Yes" : "No"}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Redirected</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-cyan-400">{result.chain.length}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Total Steps</div>
            </div>
          </div>

          {/* Final URL */}
          <div className="glass-card p-5">
            <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Final Destination</div>
            <div className="text-sm text-emerald-400 font-mono break-all">{result.finalUrl}</div>
          </div>

          {/* Redirect Chain */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <span className="text-orange-400">🔗</span>
              Redirect Chain
            </h3>

            <div className="relative">
              {result.chain.map((hop, i) => (
                <div key={i} className="relative flex gap-4 pb-8 last:pb-0">
                  {/* Vertical line */}
                  {i < result.chain.length - 1 && (
                    <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-gradient-to-b from-white/20 to-transparent" />
                  )}

                  {/* Step indicator */}
                  <div className="flex-shrink-0 relative z-10">
                    <div className={`w-10 h-10 rounded-xl ${getStatusColor(hop.statusCode)} flex items-center justify-center text-sm font-bold shadow-lg`}>
                      {hop.statusCode || "?"}
                    </div>
                  </div>

                  {/* Content */}
                  <div className={`flex-1 rounded-xl bg-white/5 border ${getStatusBorderColor(hop.statusCode)} p-4`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[var(--text-muted)]">Step {hop.step}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          hop.type === "final" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
                        }`}>
                          {hop.type === "final" ? "Final" : hop.type.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--text-muted)]">{hop.timeMs}ms</span>
                    </div>

                    <div className="text-sm text-blue-400 font-mono break-all">{hop.url}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">{hop.statusText}</div>

                    {hop.headers && Object.keys(hop.headers).length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/5">
                        {Object.entries(hop.headers).map(([key, val]) => (
                          <div key={key} className="text-xs text-[var(--text-muted)] flex gap-2">
                            <span className="text-white/40 font-mono">{key}:</span>
                            <span className="text-[var(--text-secondary)] font-mono truncate">{val}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Issues */}
          {result.issues.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-red-400">⚠️</span>
                Issues Found
              </h3>
              <div className="space-y-2">
                {result.issues.map((issue, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-red-500/5 border border-red-500/10 p-4">
                    <span className="text-red-400 flex-shrink-0">•</span>
                    <span className="text-sm text-[var(--text-secondary)]">{issue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolPageWrapper>
  );
}
