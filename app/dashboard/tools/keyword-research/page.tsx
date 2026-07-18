"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { KeywordResearchResult, KeywordEntry } from "@/types/tools";

export default function KeywordResearchPage() {
  const [result, setResult] = useState<KeywordResearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState<keyof KeywordEntry>("volume");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/keyword-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: values.keyword }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Research failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleSort = (col: keyof KeywordEntry) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(col); setSortDir("desc"); }
  };

  const sortedKeywords = result
    ? [...result.keywords].sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDir === "asc" ? aVal - bVal : bVal - aVal;
        }
        return sortDir === "asc"
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      })
    : [];

  const getDifficultyColor = (d: number) => {
    if (d <= 30) return "bg-emerald-500";
    if (d <= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  const getDifficultyLabel = (d: number) => {
    if (d <= 30) return "Easy";
    if (d <= 60) return "Medium";
    return "Hard";
  };

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case "informational": return "bg-blue-500/15 text-blue-400";
      case "navigational": return "bg-purple-500/15 text-purple-400";
      case "commercial": return "bg-amber-500/15 text-amber-400";
      case "transactional": return "bg-emerald-500/15 text-emerald-400";
      default: return "bg-white/10 text-white/60";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return "↗️";
      case "down": return "↘️";
      default: return "→";
    }
  };

  return (
    <ToolPageWrapper
      title="Keyword Research"
      subtitle="Discover high-value keywords with search volume, difficulty scores, CPC estimates, and search intent analysis."
      icon="🔍"
      accentColor="indigo"
    >
      <ToolInput
        fields={[
          { key: "keyword", label: "Seed Keyword", placeholder: "e.g. digital marketing, SEO tools, web design", type: "text" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Research Keywords"
        loadingText="Researching..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Stats */}
          <div className="glass-card p-6 flex items-center justify-between">
            <div>
              <span className="text-sm text-[var(--text-muted)]">Results for</span>
              <h3 className="text-xl font-bold text-white">&quot;{result.seedKeyword}&quot;</h3>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-indigo-400">{result.keywords.length}</span>
              <span className="text-sm text-[var(--text-muted)] ml-1">keywords found</span>
            </div>
          </div>

          {/* Keywords Table */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-indigo-400">📊</span>
              Keyword Suggestions
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[var(--text-muted)] text-xs uppercase tracking-wider border-b border-white/10">
                    {[
                      { key: "keyword", label: "Keyword" },
                      { key: "volume", label: "Volume" },
                      { key: "difficulty", label: "Difficulty" },
                      { key: "cpc", label: "CPC" },
                      { key: "intent", label: "Intent" },
                      { key: "trend", label: "Trend" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        className="pb-3 pr-4 cursor-pointer hover:text-white/70 transition-colors select-none"
                        onClick={() => toggleSort(col.key as keyof KeywordEntry)}
                      >
                        {col.label}
                        {sortBy === col.key && (
                          <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortedKeywords.map((kw, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 pr-4 font-medium text-white">{kw.keyword}</td>
                      <td className="py-3 pr-4 text-[var(--text-secondary)]">
                        {kw.volume.toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div className={`h-full rounded-full ${getDifficultyColor(kw.difficulty)}`} style={{ width: `${kw.difficulty}%` }} />
                          </div>
                          <span className="text-xs text-[var(--text-muted)]">{kw.difficulty}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${getDifficultyColor(kw.difficulty)}/15 ${getDifficultyColor(kw.difficulty).replace("bg-", "text-").replace("-500", "-400")}`}>
                            {getDifficultyLabel(kw.difficulty)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-emerald-400">${kw.cpc.toFixed(2)}</td>
                      <td className="py-3 pr-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${getIntentColor(kw.intent)}`}>
                          {kw.intent}
                        </span>
                      </td>
                      <td className="py-3 text-lg">{getTrendIcon(kw.trend)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Related Topics */}
          {result.relatedTopics.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-cyan-400">🏷</span>
                Related Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.relatedTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-[var(--text-secondary)] hover:bg-white/10 hover:border-cyan-500/30 transition-all cursor-default"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ToolPageWrapper>
  );
}
