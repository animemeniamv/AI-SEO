"use client";

type Props = {
  pageSpeed: {
    mobile: {
      fcp: string;
      lcp: string;
      cls: string;
      tbt: string;
      speedIndex: string;
    };
    desktop: {
      fcp: string;
      lcp: string;
      cls: string;
      tbt: string;
      speedIndex: string;
    };
  };
};

export default function CoreWebVitals({ pageSpeed }: Props) {
  const mobile = pageSpeed.mobile;

  const Item = ({
    title,
    value,
  }: {
    title: string;
    value: string;
  }) => (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 transition-colors hover:bg-white/10">
      <p className="text-sm text-[var(--text-secondary)]">{title}</p>
      <h2 className="mt-2 text-2xl font-bold text-white drop-shadow-md">
        {value}
      </h2>
    </div>
  );

  return (
    <div className="glass-card p-6 md:p-8 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
        <svg width="150" height="150" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
        </svg>
      </div>

      <h2 className="mb-6 text-2xl font-bold text-white flex items-center gap-2 relative z-10">
        <span className="text-blue-400">⏱️</span> Core Web Vitals
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 relative z-10">
        <Item title="First Contentful Paint" value={mobile.fcp} />
        <Item title="Largest Contentful Paint" value={mobile.lcp} />
        <Item title="Cumulative Layout Shift" value={mobile.cls} />
        <Item title="Total Blocking Time" value={mobile.tbt} />
        <Item title="Speed Index" value={mobile.speedIndex} />
      </div>

    </div>
  );
}