"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  const [toolsOpen, setToolsOpen] = useState(() => pathname?.startsWith("/dashboard/tools") ?? false);

  const menus = [
    { name: "Overview", href: "/dashboard", icon: "📊" },
    { name: "Website Audit", href: "/dashboard/audit", icon: "🌐" },
    { name: "Reports", href: "/dashboard/reports", icon: "📄" },
    { name: "Settings", href: "/dashboard/settings", icon: "⚙️" },
  ];

  const tools = [
    { name: "SEO Checker",       href: "/dashboard/tools/seo-checker",       icon: "✅" },
    { name: "Ranking Checker",   href: "/dashboard/tools/ranking-checker",   icon: "📊" },
    { name: "Backlink Checker",  href: "/dashboard/tools/backlink-checker",  icon: "🔗" },
    { name: "Keyword Research",  href: "/dashboard/tools/keyword-research",  icon: "🔍" },
    { name: "Snippet Generator", href: "/dashboard/tools/snippet-generator", icon: "✂️" },
    { name: "TF*IDF Tool",      href: "/dashboard/tools/tfidf",             icon: "📐" },
    { name: "Redirect Checker",  href: "/dashboard/tools/redirect-checker",  icon: "🔀" },
    { name: "SEO Compare",       href: "/dashboard/tools/seo-compare",       icon: "⚔️" },
    { name: "Keyword Checker",   href: "/dashboard/tools/keyword-checker",   icon: "✓" },
  ];

  const isToolsActive = pathname?.startsWith("/dashboard/tools");

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 glass-card rounded-none border-t-0 border-l-0 border-b-0 border-r border-[var(--bg-glass-border)] z-50 flex flex-col">
      <div className="p-8 border-b border-[var(--bg-glass-border)]">
        <Link href="/" className="inline-block">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent logo-glow">
            AI SEO OS
          </h1>
        </Link>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Marketing Intelligence
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <nav className="flex flex-col gap-1">
          {/* Main menus */}
          {menus.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-[var(--brand-primary)]/10 text-cyan-400 border border-cyan-400/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* Tools Section Divider */}
          <div className="mt-5 mb-2 px-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              SEO Tools
            </span>
          </div>

          {/* Tools Toggle */}
          <button
            onClick={() => setToolsOpen((v) => !v)}
            className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 w-full ${
              isToolsActive
                ? "bg-[var(--brand-primary)]/10 text-cyan-400 border border-cyan-400/20"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
            }`}
          >
            <span className="flex items-center gap-4">
              <span className="text-xl">🛠</span>
              <span>Tools</span>
              <span className="ml-1 text-[10px] font-bold rounded-full bg-cyan-500/15 text-cyan-400 px-2 py-0.5">
                9
              </span>
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-300 ${toolsOpen ? "rotate-180" : ""}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {/* Tool Sub-items */}
          <div
            className={`overflow-hidden transition-all duration-500 ease-in-out ${
              toolsOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-white/10 pl-3">
              {tools.map((tool) => {
                const isActive = pathname === tool.href;
                return (
                  <Link
                    key={tool.name}
                    href={tool.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-200 ${
                      isActive
                        ? "text-cyan-400 bg-cyan-500/10"
                        : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-white/5"
                    }`}
                  >
                    <span className="text-sm">{tool.icon}</span>
                    <span>{tool.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      <div className="p-6 border-t border-[var(--bg-glass-border)]">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-cyan-500/30 p-5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <h3 className="text-lg font-bold text-white relative z-10 flex items-center gap-2">
            Upgrade Pro <span className="animate-pulse">✨</span>
          </h3>
          <p className="mt-1 text-xs text-cyan-200/70 relative z-10">
            Unlock Unlimited AI Audits
          </p>
          <button className="mt-4 w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:-translate-y-0.5 relative z-10">
            Upgrade Now
          </button>
        </div>
      </div>
    </aside>
  );
}