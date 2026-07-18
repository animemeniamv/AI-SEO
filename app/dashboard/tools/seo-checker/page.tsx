"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { SeoCheckerResult } from "@/types/tools";

export default function SeoCheckerPage() {
  const [result, setResult] = useState<SeoCheckerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/seo-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: values.url }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass": return "✅";
      case "warning": return "⚠️";
      case "fail": return "❌";
      default: return "•";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pass": return "text-emerald-400";
      case "warning": return "text-amber-400";
      case "fail": return "text-red-400";
      default: return "text-white/50";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "from-emerald-400 to-teal-400";
    if (score >= 60) return "from-amber-400 to-orange-400";
    return "from-red-400 to-pink-400";
  };

  const getScoreRingColor = (score: number) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  };

  const categories = result
    ? [...new Set(result.checks.map((c) => c.category))]
    : [];

  const categoryLabels: Record<string, string> = {
    meta: "Meta Tags",
    headings: "Headings",
    technical: "Technical SEO",
    social: "Social Tags",
    content: "Content",
    schema: "Structured Data",
  };

  return (
    <ToolPageWrapper
      title="SEO Checker"
      subtitle="Run a comprehensive on-page SEO audit on any URL. Get scored results across 25+ checks with actionable recommendations."
      icon="✅"
      accentColor="cyan"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Website URL", placeholder: "https://example.com", type: "url" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Run SEO Check"
        loadingText="Analyzing..."
      />

      {error && (
        <div className="auth-error">{error}</div>
      )}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Score Overview */}
          <div className="glass-card p-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Score Circle */}
              <div className="relative w-36 h-36 flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle
                    cx="60" cy="60" r="52" fill="none"
                    stroke={getScoreRingColor(result.score)}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(result.score / 100) * 327} 327`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-4xl font-bold bg-gradient-to-r ${getScoreColor(result.score)} bg-clip-text text-transparent`}>
                    {result.score}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] mt-1">/ 100</span>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="flex-1 grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center">
                  <div className="text-3xl font-bold text-emerald-400">{result.summary.passed}</div>
                  <div className="text-xs text-emerald-400/70 mt-1">Passed</div>
                </div>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4 text-center">
                  <div className="text-3xl font-bold text-amber-400">{result.summary.warnings}</div>
                  <div className="text-xs text-amber-400/70 mt-1">Warnings</div>
                </div>
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-center">
                  <div className="text-3xl font-bold text-red-400">{result.summary.failed}</div>
                  <div className="text-xs text-red-400/70 mt-1">Failed</div>
                </div>
              </div>
            </div>
          </div>

          {/* Checks by Category */}
          {categories.map((cat) => (
            <div key={cat} className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-cyan-400">
                  {cat === "meta" ? "🏷" : cat === "headings" ? "📑" : cat === "technical" ? "🔧" : cat === "social" ? "📱" : cat === "content" ? "📝" : "📊"}
                </span>
                {categoryLabels[cat] || cat}
              </h3>
              <div className="space-y-2">
                {result.checks
                  .filter((c) => c.category === cat)
                  .map((check) => (
                    <div
                      key={check.id}
                      className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/5 p-4 hover:bg-white/[0.07] transition-colors"
                    >
                      <span className="text-lg flex-shrink-0 mt-0.5">{getStatusIcon(check.status)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-white">{check.label}</span>
                          <span className={`text-xs font-mono ${getStatusColor(check.status)}`}>
                            {check.value}
                          </span>
                        </div>
                        {check.recommendation && (
                          <p className="text-xs text-[var(--text-muted)] mt-1">{check.recommendation}</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolPageWrapper>
  );
}
