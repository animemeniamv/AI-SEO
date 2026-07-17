"use client";

import { useSeo } from "../context/SeoContext";

import StatsCards from "./StatsCard";
import DownloadButton from "./DownloadButton";
import BrokenLinksCard from "./BrokenLinksCard";
import CoreWebVitals from "./CoreWebVitals";

export default function Dashboard() {
  const { seoData, aiSuggestions } = useSeo();

  if (!seoData) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="glass-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white">
            No SEO Report Found
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">
            Analyze a website to view your personalized dashboard.
          </p>
        </div>
      </div>
    );
  }

  const score = seoData.score || 0;
  const performance = seoData.performance || 0;
  const accessibility = seoData.accessibility || 0;
  const bestPractices = seoData.bestPractices || 0;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent logo-glow">
            SEO Intelligence
          </h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Comprehensive analysis for <span className="text-white font-medium">{seoData.url || "your website"}</span>
          </p>
        </div>
        
        {/* Download Button moved to top right for better UX */}
        <DownloadButton />
      </div>

      {/* Score Cards */}
      <StatsCards
        score={score}
        performance={performance}
        accessibility={accessibility}
        bestPractices={bestPractices}
      />

      {/* Core Web Vitals */}
      {seoData.pageSpeed && (
        <CoreWebVitals pageSpeed={seoData.pageSpeed} />
      )}

      {/* Google PageSpeed + Broken Links */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        <div className="glass-card p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <h2 className="mb-6 text-xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400">⚡</span> PageSpeed Overview
          </h2>

          {seoData.pageSpeed ? (
            <div className="space-y-3 relative z-10">
              <div className="flex justify-between items-center rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
                <span className="text-[var(--text-secondary)]">📱 Mobile Performance</span>
                <span className="font-bold text-white text-lg bg-indigo-500/20 px-3 py-1 rounded-lg border border-indigo-500/30">
                  {seoData.pageSpeed.mobile.performance}
                </span>
              </div>
              <div className="flex justify-between items-center rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
                <span className="text-[var(--text-secondary)]">🖥 Desktop Performance</span>
                <span className="font-bold text-white text-lg bg-cyan-500/20 px-3 py-1 rounded-lg border border-cyan-500/30">
                  {seoData.pageSpeed.desktop.performance}
                </span>
              </div>
              <div className="flex justify-between items-center rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
                <span className="text-[var(--text-secondary)]">📱 Mobile SEO</span>
                <span className="font-bold text-white text-lg bg-purple-500/20 px-3 py-1 rounded-lg border border-purple-500/30">
                  {seoData.pageSpeed.mobile.seo}
                </span>
              </div>
              <div className="flex justify-between items-center rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
                <span className="text-[var(--text-secondary)]">🖥 Desktop SEO</span>
                <span className="font-bold text-white text-lg bg-emerald-500/20 px-3 py-1 rounded-lg border border-emerald-500/30">
                  {seoData.pageSpeed.desktop.seo}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-[var(--text-muted)] text-sm">No PageSpeed Data Available</p>
          )}

        </div>

        <BrokenLinksCard
          internalLinks={seoData.brokenLinks?.internalLinks || 0}
          externalLinks={seoData.brokenLinks?.externalLinks || 0}
          brokenLinks={seoData.brokenLinks?.brokenLinks || 0}
        />

      </div>

      {/* AI Suggestions + Raw Data */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        <div className="glass-card p-6 flex flex-col h-full">
          <h2 className="mb-5 text-xl font-bold text-white flex items-center gap-2">
            <span className="text-purple-400">✨</span> AI Action Plan
          </h2>

          <div className="flex-1 rounded-xl bg-black/20 border border-white/5 p-5 whitespace-pre-wrap text-[var(--text-secondary)] leading-relaxed overflow-y-auto max-h-[400px]">
            {aiSuggestions || "Generating intelligent insights..."}
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col h-full">
          <h2 className="mb-5 text-xl font-bold text-white flex items-center gap-2">
            <span className="text-emerald-400">🛠</span> Raw Telemetry
          </h2>

          <div className="flex-1 relative rounded-xl overflow-hidden bg-[#0d1117] border border-white/10">
            <div className="absolute top-0 left-0 right-0 h-8 bg-white/5 border-b border-white/10 flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              <span className="ml-2 text-xs text-white/40 font-mono">seo_data.json</span>
            </div>
            <pre className="overflow-auto p-5 pt-12 text-xs font-mono text-cyan-300/80 max-h-[400px]">
              {JSON.stringify(seoData, null, 2)}
            </pre>
          </div>
        </div>

      </div>

    </div>
  );
}