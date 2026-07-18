"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { BacklinkCheckerResult } from "@/types/tools";

export default function BacklinkCheckerPage() {
  const [result, setResult] = useState<BacklinkCheckerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/backlink-checker", {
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

  return (
    <ToolPageWrapper
      title="Backlink Checker"
      subtitle="Analyze the backlink profile for any URL — referring domains, dofollow/nofollow ratio, anchor texts, and authority distribution."
      icon="🔗"
      accentColor="emerald"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Website URL", placeholder: "https://example.com", type: "url" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Analyze Backlinks"
        loadingText="Analyzing backlinks..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Total Backlinks", value: result.summary.totalBacklinks, color: "cyan" },
              { label: "Referring Domains", value: result.summary.referringDomains, color: "indigo" },
              { label: "Dofollow", value: result.summary.dofollow, color: "emerald" },
              { label: "Nofollow", value: result.summary.nofollow, color: "amber" },
              { label: "Authority Score", value: `${result.summary.authorityScore}/100`, color: "purple" },
            ].map((card) => (
              <div key={card.label} className={`glass-card p-5 text-center border-t-2 border-${card.color}-500/40`}>
                <div className="text-2xl font-bold text-white">{card.value}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{card.label}</div>
              </div>
            ))}
          </div>

          {/* Dofollow vs Nofollow Chart */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-emerald-400">📊</span>
              Link Type Distribution
            </h3>
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <div className="h-4 rounded-full bg-white/10 overflow-hidden flex">
                  {result.summary.totalBacklinks > 0 && (
                    <>
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-1000"
                        style={{ width: `${(result.summary.dofollow / result.summary.totalBacklinks) * 100}%` }}
                      />
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-1000"
                        style={{ width: `${(result.summary.nofollow / result.summary.totalBacklinks) * 100}%` }}
                      />
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  Dofollow ({result.summary.dofollow})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  Nofollow ({result.summary.nofollow})
                </span>
              </div>
            </div>
          </div>

          {/* Backlinks Table */}
          {result.backlinks.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-cyan-400">🔗</span>
                Backlinks ({result.backlinks.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] text-xs uppercase tracking-wider border-b border-white/10">
                      <th className="pb-3 pr-4">Source</th>
                      <th className="pb-3 pr-4">Anchor Text</th>
                      <th className="pb-3 pr-4">Type</th>
                      <th className="pb-3 pr-4">Authority</th>
                      <th className="pb-3">First Seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {result.backlinks.map((bl, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="text-blue-400 truncate max-w-[200px]">{bl.sourceDomain}</div>
                          <div className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">{bl.sourceUrl}</div>
                        </td>
                        <td className="py-3 pr-4 text-[var(--text-secondary)] max-w-[150px] truncate">{bl.anchorText}</td>
                        <td className="py-3 pr-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            bl.type === "dofollow"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {bl.type}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${bl.authority}%` }} />
                            </div>
                            <span className="text-xs text-[var(--text-muted)]">{bl.authority}</span>
                          </div>
                        </td>
                        <td className="py-3 text-xs text-[var(--text-muted)]">{bl.firstSeen}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Anchor Texts + Top Referring Domains */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Anchor Texts */}
            {result.anchorTexts.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-indigo-400">🏷</span>
                  Top Anchor Texts
                </h3>
                <div className="space-y-3">
                  {result.anchorTexts.map((at, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-[var(--text-secondary)] truncate flex-1">&quot;{at.text}&quot;</span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${at.percentage}%` }} />
                        </div>
                        <span className="text-xs text-[var(--text-muted)] w-10 text-right">{at.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Referring Domains */}
            {result.topReferringDomains.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-purple-400">🌐</span>
                  Top Referring Domains
                </h3>
                <div className="space-y-3">
                  {result.topReferringDomains.map((rd, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/5 p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-bold text-[var(--text-muted)] w-5">{i + 1}</span>
                        <span className="text-sm text-blue-400 truncate">{rd.domain}</span>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <span className="text-xs text-[var(--text-muted)]">{rd.backlinks} links</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400">DA {rd.authority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </ToolPageWrapper>
  );
}
