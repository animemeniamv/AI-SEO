"use client";

import { useState } from "react";
import ToolPageWrapper from "../../../components/tools/ToolPageWrapper";
import ToolInput from "../../../components/tools/ToolInput";
import type { SnippetGeneratorResult } from "@/types/tools";

export default function SnippetGeneratorPage() {
  const [result, setResult] = useState<SnippetGeneratorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/tools/snippet-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: values.url || undefined,
          title: values.title || undefined,
          description: values.description || undefined,
          keyword: values.keyword || undefined,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const getLengthColor = (len: number, type: "title" | "desc") => {
    if (type === "title") {
      if (len >= 30 && len <= 60) return "text-emerald-400";
      if (len >= 20 && len <= 70) return "text-amber-400";
      return "text-red-400";
    }
    if (len >= 120 && len <= 155) return "text-emerald-400";
    if (len >= 100 && len <= 165) return "text-amber-400";
    return "text-red-400";
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <ToolPageWrapper
      title="Snippet Generator"
      subtitle="Generate optimized Google SERP snippets with live preview. Get AI-powered title and description suggestions."
      icon="✂️"
      accentColor="amber"
    >
      <ToolInput
        fields={[
          { key: "url", label: "Website URL (optional)", placeholder: "https://example.com", type: "url", required: false },
          { key: "keyword", label: "Target Keyword", placeholder: "e.g. best seo tools 2025", type: "text" },
        ]}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Generate Snippets"
        loadingText="Generating..."
      />

      {error && <div className="auth-error">{error}</div>}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Current Snippet */}
          {(result.currentTitle || result.currentDescription) && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-red-400">📌</span>
                Current Snippet
              </h3>
              {/* Google SERP Preview */}
              <div className="rounded-xl bg-white p-6 max-w-2xl">
                <div className="text-sm text-[#202124] mb-1 font-sans">
                  <span className="text-xs text-[#4d5156] flex items-center gap-1">
                    {result.url && (
                      <>
                        <span className="w-4 h-4 rounded-full bg-gray-200 inline-block" />
                        <span>{result.url.replace(/https?:\/\//, "").split("/")[0]}</span>
                        <span className="text-gray-400">›</span>
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-xl text-[#1a0dab] font-normal leading-snug cursor-pointer hover:underline font-sans">
                  {result.currentTitle || "No title found"}
                </h3>
                <p className="text-sm text-[#4d5156] mt-1 leading-relaxed font-sans">
                  {result.currentDescription || "No description found"}
                </p>
              </div>
              <div className="mt-3 flex gap-4 text-xs text-[var(--text-muted)]">
                <span>Title: <span className={getLengthColor(result.currentTitle.length, "title")}>{result.currentTitle.length} chars</span></span>
                <span>Description: <span className={getLengthColor(result.currentDescription.length, "desc")}>{result.currentDescription.length} chars</span></span>
              </div>
            </div>
          )}

          {/* Generated Snippets */}
          {result.snippets.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="text-amber-400">✨</span>
                AI-Optimized Snippets
              </h3>

              {result.snippets.map((snippet) => (
                <div key={snippet.id} className="glass-card p-6 hover:border-amber-500/30 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/15 text-amber-400">
                      {snippet.label}
                    </span>
                    <button
                      onClick={() => copyToClipboard(`${snippet.title}\n${snippet.description}`)}
                      className="text-xs text-[var(--text-muted)] hover:text-white transition-colors flex items-center gap-1"
                    >
                      📋 Copy
                    </button>
                  </div>

                  {/* Google SERP Preview */}
                  <div className="rounded-xl bg-white p-6 max-w-2xl">
                    <div className="text-sm text-[#202124] mb-1 font-sans">
                      <span className="text-xs text-[#4d5156] flex items-center gap-1">
                        {result.url && (
                          <>
                            <span className="w-4 h-4 rounded-full bg-gray-200 inline-block" />
                            <span>{result.url.replace(/https?:\/\//, "").split("/")[0]}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <h3 className="text-xl text-[#1a0dab] font-normal leading-snug cursor-pointer hover:underline font-sans">
                      {snippet.title}
                    </h3>
                    <p className="text-sm text-[#4d5156] mt-1 leading-relaxed font-sans">
                      {snippet.description}
                    </p>
                  </div>

                  {/* Metrics */}
                  <div className="mt-3 flex gap-6 text-xs">
                    <span className="text-[var(--text-muted)]">
                      Title: <span className={getLengthColor(snippet.titleLength, "title")}>{snippet.titleLength} chars</span>
                    </span>
                    <span className="text-[var(--text-muted)]">
                      Description: <span className={getLengthColor(snippet.descriptionLength, "desc")}>{snippet.descriptionLength} chars</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ToolPageWrapper>
  );
}
