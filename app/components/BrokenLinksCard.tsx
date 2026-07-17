"use client";

type Props = {
  internalLinks: number;
  externalLinks: number;
  brokenLinks: number;
};

export default function BrokenLinksCard({
  internalLinks,
  externalLinks,
  brokenLinks,
}: Props) {
  return (
    <div className="glass-card p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
        </svg>
      </div>
      <h2 className="mb-6 text-xl font-bold text-white flex items-center gap-2">
        <span className="text-orange-400">🔗</span> Link Analysis
      </h2>

      <div className="space-y-3 relative z-10">
        <div className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
          <span className="text-[var(--text-secondary)]">Internal Links</span>
          <span className="font-bold text-white text-lg">{internalLinks}</span>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
          <span className="text-[var(--text-secondary)]">External Links</span>
          <span className="font-bold text-white text-lg">{externalLinks}</span>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-4 transition-colors hover:bg-white/10">
          <span className="text-[var(--text-secondary)]">Broken Links</span>
          <span
            className={`font-bold text-lg px-3 py-1 rounded-lg border ${
              brokenLinks > 0 
                ? "bg-red-500/20 text-red-400 border-red-500/30" 
                : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
            }`}
          >
            {brokenLinks}
          </span>
        </div>
      </div>
    </div>
  );
}