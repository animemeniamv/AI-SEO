"use client";

export default function Topbar() {
  return (
    <header className="flex h-20 items-center justify-between glass-card rounded-none border-t-0 border-l-0 border-r-0 border-b border-[var(--bg-glass-border)] px-8 sticky top-0 z-40">

      <div>
        <h1 className="text-2xl font-bold text-white">
          Dashboard
        </h1>
        <p className="text-[var(--text-secondary)] text-sm mt-0.5">
          Welcome to AI SEO OS
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search projects..."
            className="w-72 auth-input pl-10 py-2.5 text-sm"
          />
        </div>

        <button className="btn-primary py-2.5 px-5 text-sm whitespace-nowrap shadow-lg shadow-indigo-500/20">
          + Analyze Website
        </button>

        <div className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-bold text-white ring-2 ring-white/10 transition-all hover:ring-white/30">
          S
        </div>

      </div>

    </header>
  );
}