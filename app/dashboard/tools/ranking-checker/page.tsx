"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { RankingCheckerResult } from "@/types/tools";

export default function RankingCheckerPage() {
  const [result, setResult] = useState<RankingCheckerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/ranking-checker", {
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

  const getPositionColor = (pos: number | null) => {
    if (!pos) return "text-red-400";
    if (pos <= 3) return "text-emerald-400";
    if (pos <= 10) return "text-amber-400";
    if (pos <= 20) return "text-orange-400";
    return "text-red-400";
  };

  const getPositionBg = (pos: number | null) => {
    if (!pos) return "bg-red-500/10 border-red-500/20";
    if (pos <= 3) return "bg-emerald-500/10 border-emerald-500/20";
    if (pos <= 10) return "bg-amber-500/10 border-amber-500/20";
    if (pos <= 20) return "bg-orange-500/10 border-orange-500/20";
    return "bg-red-500/10 border-red-500/20";
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <ToolPageWrapper
      title="Ranking Checker"
      subtitle="Estimate where your URL ranks on Google for a specific keyword. Get AI-powered ranking analysis with competitor insights."
      icon="📊"
      accentColor="purple"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Website URL", placeholder: "https://example.com", type: "url" },
          { key: "keyword", label: "Target Keyword", placeholder: "e.g. best seo tools", type: "text" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Check Ranking"
        loadingText="Analyzing ranking..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Position Card */}
          <div className="glass-card p-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className={`flex-shrink-0 w-32 h-32 rounded-2xl border ${getPositionBg(result.estimatedPosition)} flex flex-col items-center justify-center`}>
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Position</span>
                <span className={`text-5xl font-bold ${getPositionColor(result.estimatedPosition)}`}>
                  {result.estimatedPosition ?? "N/A"}
                </span>
              </div>

              {/* Analysis Metrics */}
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {[
                  { label: "Content Relevance", value: result.analysis.contentRelevance },
                  { label: "Keyword Optimization", value: result.analysis.keywordOptimization },
                  { label: "Technical Readiness", value: result.analysis.technicalReadiness },
                  { label: "Overall Score", value: result.analysis.overallScore },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="text-xs text-[var(--text-muted)] mb-2">{metric.label}</div>
                    <div className="text-2xl font-bold text-white">{metric.value}<span className="text-sm text-[var(--text-muted)]">/100</span></div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${getScoreBarColor(metric.value)}`} style={{ width: `${metric.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Competitor SERP */}
          {result.competitors.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-purple-400">🏆</span>
                Estimated Top Results for &quot;{result.keyword}&quot;
              </h3>
              <div className="space-y-3">
                {result.competitors.map((comp, i) => (
                  <div key={i} className="flex items-start gap-4 rounded-xl bg-white/5 border border-white/5 p-4 hover:bg-white/[0.07] transition-colors">
                    <span className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      comp.position <= 3 ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-[var(--text-secondary)]"
                    }`}>
                      {comp.position}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-blue-400 truncate">{comp.title}</div>
                      <div className="text-xs text-emerald-400/70 truncate mt-0.5">{comp.url}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-1">{comp.description}</div>
                    </div>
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
                Ranking Improvement Tips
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
