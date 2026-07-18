"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { KeywordCheckerResult } from "@/types/tools";

export default function KeywordCheckerPage() {
  const [result, setResult] = useState<KeywordCheckerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/keyword-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: values.url, keyword: values.keyword }),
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

  const getDensityColor = (rating: string) => {
    switch (rating) {
      case "optimal": return "text-emerald-400";
      case "low": return "text-amber-400";
      case "high": return "text-orange-400";
      case "stuffing": return "text-red-400";
      default: return "text-white/50";
    }
  };

  const getDensityBarColor = (rating: string) => {
    switch (rating) {
      case "optimal": return "bg-emerald-500";
      case "low": return "bg-amber-500";
      case "high": return "bg-orange-500";
      case "stuffing": return "bg-red-500";
      default: return "bg-white/20";
    }
  };

  const getProminenceColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 50) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <ToolPageWrapper
      title="Keyword Checker"
      subtitle="Check keyword density, placement, and prominence across your page. See exactly where your keyword appears."
      icon="✓"
      accentColor="teal"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Page URL", placeholder: "https://example.com/your-page", type: "url" },
          { key: "keyword", label: "Target Keyword", placeholder: "e.g. seo optimization", type: "text" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Check Keyword"
        loadingText="Analyzing..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Overview Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-5 text-center">
              <div className={`text-3xl font-bold ${getDensityColor(result.densityRating)}`}>{result.density}%</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Density</div>
              <span className={`text-xs ${getDensityColor(result.densityRating)} capitalize`}>{result.densityRating}</span>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-white">{result.totalOccurrences}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Occurrences</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className={`text-3xl font-bold ${getProminenceColor(result.prominenceScore)}`}>{result.prominenceScore}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Prominence</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-indigo-400">{result.wordCount.toLocaleString()}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Word Count</div>
            </div>
          </div>

          {/* Density Meter */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-teal-400">📊</span>
              Keyword Density Meter
            </h3>
            <div className="relative">
              <div className="h-6 rounded-full bg-white/10 overflow-hidden relative">
                {/* Optimal zone indicator */}
                <div
                  className="absolute h-full bg-emerald-500/20 border-x border-emerald-500/30"
                  style={{ left: "10%", width: "20%" }}
                />
                {/* Current density bar */}
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${getDensityBarColor(result.densityRating)}`}
                  style={{ width: `${Math.min(result.density * 10, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-[var(--text-muted)]">
                <span>0%</span>
                <span className="text-emerald-400">Optimal (1-2%)</span>
                <span>3%+</span>
              </div>
            </div>
          </div>

          {/* Keyword Placement Matrix */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-cyan-400">📋</span>
              Keyword Placement
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {result.placements.map((p) => (
                <div
                  key={p.zone}
                  className={`rounded-xl border p-4 flex items-center justify-between transition-colors ${
                    p.found
                      ? "bg-emerald-500/5 border-emerald-500/20"
                      : "bg-red-500/5 border-red-500/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{p.found ? "✅" : "❌"}</span>
                    <div>
                      <div className="text-sm font-medium text-white">{p.label}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {p.found ? `${p.count} occurrence${p.count > 1 ? "s" : ""}` : "Not found"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Occurrences in Context */}
          {result.occurrences.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-purple-400">🔎</span>
                Keyword in Context
              </h3>
              <div className="space-y-2">
                {result.occurrences.map((occ, i) => (
                  <div key={i} className="rounded-xl bg-white/5 border border-white/5 p-4">
                    <p className="text-sm text-[var(--text-secondary)] font-mono leading-relaxed">
                      {occ.context.split(new RegExp(`(${result.keyword})`, "gi")).map((part, j) =>
                        part.toLowerCase() === result.keyword.toLowerCase() ? (
                          <mark key={j} className="bg-amber-500/30 text-amber-300 px-0.5 rounded">{part}</mark>
                        ) : (
                          <span key={j}>{part}</span>
                        )
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {result.suggestions.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-amber-400">💡</span>
                Recommendations
              </h3>
              <div className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/5 p-4">
                    <span className="text-amber-400 flex-shrink-0 mt-0.5">→</span>
                    <span className="text-sm text-[var(--text-secondary)]">{s}</span>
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
