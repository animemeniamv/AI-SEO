"use client";

import { useSeo } from "@/app/context/SeoContext";
import { generateSeoReport } from "@/lib/pdf";

export default function DownloadButton() {
  const { seoData, aiSuggestions } = useSeo();

  if (!seoData) return null;

  const handleDownload = () => {
    generateSeoReport({
      seoData,
      aiSuggestions,
    });
  };

  return (
    <button
      onClick={handleDownload}
      className="btn-primary rounded-xl px-6 py-3 font-semibold flex items-center gap-2 whitespace-nowrap shadow-lg shadow-indigo-500/20"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
      </svg>
      Download PDF Report
    </button>
  );
}