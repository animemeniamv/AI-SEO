"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { SeoCompareResult } from "@/types/tools";

export default function SeoComparePage() {
  const [result, setResult] = useState<SeoCompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/seo-compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url1: values.url1, url2: values.url2 }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  const getWinnerBg = (winner: 0 | 1 | 2, side: 1 | 2) => {
    if (winner === 0) return "";
    if (winner === side) return "bg-emerald-500/10 text-emerald-400 font-bold";
    return "text-red-400/70";
  };

  const shortenUrl = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url.substring(0, 30);
    }
  };

  return (
    <ToolPageWrapper
      title="SEO Compare"
      subtitle="Compare two URLs side by side — scores, meta tags, technical SEO, content, and link profiles."
      icon="⚔️"
      accentColor="blue"
    >
      <ToolInput
        fields={[
          { key: "url1", label: "First URL", placeholder: "https://yoursite.com", type: "url" },
          { key: "url2", label: "Second URL", placeholder: "https://competitor.com", type: "url" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Compare SEO"
        loadingText="Comparing..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Winner Banner */}
          <div className="glass-card p-6 text-center">
            <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2">Overall Winner</div>
            <div className="text-2xl font-bold text-emerald-400">
              {result.winner === "Tie" ? "🤝 It's a Tie!" : `🏆 ${shortenUrl(result.winner)}`}
            </div>
            <div className="mt-4 flex justify-center gap-8">
              <div className="text-center">
                <div className={`text-4xl font-bold ${result.url1.score >= result.url2.score ? "text-emerald-400" : "text-[var(--text-secondary)]"}`}>
                  {result.url1.score}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1 max-w-[150px] truncate">{shortenUrl(result.url1.url)}</div>
              </div>
              <div className="flex items-center text-2xl text-[var(--text-muted)]">vs</div>
              <div className="text-center">
                <div className={`text-4xl font-bold ${result.url2.score >= result.url1.score ? "text-emerald-400" : "text-[var(--text-secondary)]"}`}>
                  {result.url2.score}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1 max-w-[150px] truncate">{shortenUrl(result.url2.url)}</div>
              </div>
            </div>
          </div>

          {/* Comparison Tables */}
          {result.categories.map((cat) => (
            <div key={cat.name} className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4">{cat.name}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[var(--text-muted)] text-xs uppercase tracking-wider border-b border-white/10">
                      <th className="pb-3 text-left pr-4">Metric</th>
                      <th className="pb-3 text-center px-4 min-w-[120px]">
                        <span className="truncate block max-w-[120px]">{shortenUrl(result.url1.url)}</span>
                      </th>
                      <th className="pb-3 text-center px-4 min-w-[120px]">
                        <span className="truncate block max-w-[120px]">{shortenUrl(result.url2.url)}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {cat.metrics.map((m, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-4 text-[var(--text-secondary)]">{m.label}</td>
                        <td className={`py-3 px-4 text-center rounded-lg ${getWinnerBg(m.winner, 1)}`}>
                          {String(m.value1)}
                          {m.winner === 1 && " 🏆"}
                        </td>
                        <td className={`py-3 px-4 text-center rounded-lg ${getWinnerBg(m.winner, 2)}`}>
                          {String(m.value2)}
                          {m.winner === 2 && " 🏆"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolPageWrapper>
  );
}
