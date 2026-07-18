"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { TfidfResult } from "@/types/tools";

export default function TfidfPage() {
  const [result, setResult] = useState<TfidfResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/tfidf", {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "optimal": return "text-emerald-400";
      case "underused": return "text-amber-400";
      case "overused": return "text-red-400";
      case "missing": return "text-red-400";
      default: return "text-white/50";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "optimal": return "bg-emerald-500/15 text-emerald-400";
      case "underused": return "bg-amber-500/15 text-amber-400";
      case "overused": return "bg-red-500/15 text-red-400";
      case "missing": return "bg-red-500/15 text-red-400";
      default: return "bg-white/10 text-white/50";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <ToolPageWrapper
      title="TF*IDF Tool"
      subtitle="Analyze term frequency against top-ranking pages. Discover which terms to add, remove, or optimize for better content relevance."
      icon="📐"
      accentColor="rose"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Page URL", placeholder: "https://example.com/blog/your-article", type: "url" },
          { key: "keyword", label: "Target Keyword", placeholder: "e.g. content marketing strategy", type: "text" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Analyze TF*IDF"
        loadingText="Analyzing content..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Overview Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="glass-card p-5 text-center">
              <div className={`text-3xl font-bold ${getScoreColor(result.overallScore)}`}>{result.overallScore}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Content Score</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-white">{result.contentWordCount.toLocaleString()}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Word Count</div>
            </div>
            <div className="glass-card p-5 text-center">
              <div className="text-3xl font-bold text-indigo-400">{result.terms.length}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Terms Analyzed</div>
            </div>
          </div>

          {/* TF*IDF Term Table */}
          {result.terms.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-rose-400">📊</span>
                Term Analysis
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] text-xs uppercase tracking-wider border-b border-white/10">
                      <th className="pb-3 pr-4">Term</th>
                      <th className="pb-3 pr-4">Your TF</th>
                      <th className="pb-3 pr-4">Recommended</th>
                      <th className="pb-3 pr-4">Gap</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Importance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {result.terms.map((term, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-4 font-medium text-white">{term.term}</td>
                        <td className="py-3 pr-4 text-[var(--text-secondary)] font-mono">{term.yourTf}</td>
                        <td className="py-3 pr-4 text-cyan-400 font-mono">{term.recommendedTf}</td>
                        <td className="py-3 pr-4">
                          <span className={getStatusColor(term.status)}>
                            {term.gap > 0 ? `+${term.gap}` : term.gap}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusBg(term.status)}`}>
                            {term.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                style={{ width: `${term.importance}%` }}
                              />
                            </div>
                            <span className="text-xs text-[var(--text-muted)]">{term.importance}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Suggestions */}
          {result.suggestions.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-amber-400">💡</span>
                Content Optimization Tips
              </h3>
              <div className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/5 p-4">
                    <span className="text-amber-400 flex-shrink-0 mt-0.5">{i + 1}.</span>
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
