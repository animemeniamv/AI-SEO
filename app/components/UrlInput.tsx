"use client";

import { useState } from "react";
import { useAnalyze } from "@/hooks/useAnalyze";

export default function UrlInput() {
  const { analyze } = useAnalyze();

  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    try {
      setLoading(true);

      await analyze(url);
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 flex w-full max-w-5xl rounded-2xl bg-white p-3 shadow-xl">
      <input
        type="text"
        placeholder="https://example.com"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="flex-1 rounded-xl px-6 py-5 text-xl text-black outline-none"
      />

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="ml-3 rounded-xl bg-blue-600 px-8 py-5 text-xl font-bold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>
    </div>
  );
}