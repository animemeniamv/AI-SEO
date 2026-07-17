"use client";

type Props = {
  score: number;
  performance: number;
  accessibility: number;
  bestPractices: number;
};

export default function StatsCards({
  score,
  performance,
  accessibility,
  bestPractices,
}: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

      <div className="glass-card p-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <h2 className="text-[var(--text-secondary)] font-medium">SEO Score</h2>
        <p className="mt-4 text-5xl font-bold text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]">
          {score}
        </p>
      </div>

      <div className="glass-card p-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <h2 className="text-[var(--text-secondary)] font-medium">Performance</h2>
        <p className="mt-4 text-5xl font-bold text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
          {performance}
        </p>
      </div>

      <div className="glass-card p-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <h2 className="text-[var(--text-secondary)] font-medium">Accessibility</h2>
        <p className="mt-4 text-5xl font-bold text-purple-400 drop-shadow-[0_0_15px_rgba(192,132,252,0.3)]">
          {accessibility}
        </p>
      </div>

      <div className="glass-card p-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <h2 className="text-[var(--text-secondary)] font-medium">Best Practices</h2>
        <p className="mt-4 text-5xl font-bold text-orange-400 drop-shadow-[0_0_15px_rgba(251,146,60,0.3)]">
          {bestPractices}
        </p>
      </div>

    </div>
  );
}