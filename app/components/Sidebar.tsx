"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  
  const menus = [
    { name: "Overview", href: "/dashboard", icon: "📊" },
    { name: "Website Audit", href: "/dashboard/audit", icon: "🌐" },
    { name: "Keyword Research", href: "/dashboard/keywords", icon: "🔍" },
    { name: "AI Content Gen", href: "/dashboard/content", icon: "✍️" },
    { name: "Backlink Tracker", href: "/dashboard/backlinks", icon: "🔗" },
    { name: "Competitor Analysis", href: "/dashboard/competitors", icon: "📈" },
    { name: "Reports", href: "/dashboard/reports", icon: "📄" },
    { name: "Settings", href: "/dashboard/settings", icon: "⚙️" },
  ];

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
        <nav className="flex flex-col gap-2">
          {menus.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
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