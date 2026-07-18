"use client";

import React from "react";

interface ToolPageWrapperProps {
  title: string;
  subtitle: string;
  icon: string;
  accentColor?: string; // e.g. "cyan", "purple", "emerald"
  children: React.ReactNode;
}

export default function ToolPageWrapper({
  title,
  subtitle,
  icon,
  accentColor = "cyan",
  children,
}: ToolPageWrapperProps) {
  const colorMap: Record<string, { gradient: string; glow: string; badge: string }> = {
    cyan: {
      gradient: "from-cyan-400 via-blue-400 to-indigo-400",
      glow: "shadow-cyan-500/20",
      badge: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    },
    purple: {
      gradient: "from-purple-400 via-fuchsia-400 to-pink-400",
      glow: "shadow-purple-500/20",
      badge: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    },
    emerald: {
      gradient: "from-emerald-400 via-teal-400 to-cyan-400",
      glow: "shadow-emerald-500/20",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    },
    amber: {
      gradient: "from-amber-400 via-orange-400 to-red-400",
      glow: "shadow-amber-500/20",
      badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    },
    indigo: {
      gradient: "from-indigo-400 via-blue-400 to-cyan-400",
      glow: "shadow-indigo-500/20",
      badge: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    },
    rose: {
      gradient: "from-rose-400 via-pink-400 to-fuchsia-400",
      glow: "shadow-rose-500/20",
      badge: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    },
    blue: {
      gradient: "from-blue-400 via-indigo-400 to-purple-400",
      glow: "shadow-blue-500/20",
      badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    },
    orange: {
      gradient: "from-orange-400 via-amber-400 to-yellow-400",
      glow: "shadow-orange-500/20",
      badge: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    },
    teal: {
      gradient: "from-teal-400 via-cyan-400 to-blue-400",
      glow: "shadow-teal-500/20",
      badge: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    },
  };

  const colors = colorMap[accentColor] || colorMap.cyan;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className={`inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs font-medium ${colors.badge}`}>
          <span>{icon}</span>
          SEO Tool
        </div>
        <h1 className={`text-3xl font-bold bg-gradient-to-r ${colors.gradient} bg-clip-text text-transparent`}>
          {title}
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl">
          {subtitle}
        </p>
      </div>

      {/* Tool Content */}
      {children}
    </div>
  );
}
