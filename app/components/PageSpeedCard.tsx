"use client";

type PageSpeedMetrics = {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  speedIndex: string;
};

type Props = {
  mobile: PageSpeedMetrics;
  desktop: PageSpeedMetrics;
};

export default function PageSpeedCard({ mobile, desktop }: Props) {
  const MetricRow = ({
    label,
    mobileValue,
    desktopValue,
  }: {
    label: string;
    mobileValue: number | string;
    desktopValue: number | string;
  }) => {
    const getColor = (val: number | string) => {
      if (typeof val === "string") return "text-slate-800";
      if (val >= 90) return "text-green-600";
      if (val >= 50) return "text-orange-500";
      return "text-red-500";
    };

    return (
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:shadow-md">
        <span className="font-medium text-slate-600">{label}</span>
        <div className="flex gap-8">
          <span className={`font-bold ${getColor(mobileValue)}`}>
            📱 {mobileValue}
          </span>
          <span className={`font-bold ${getColor(desktopValue)}`}>
            🖥 {desktopValue}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-3xl bg-white p-8 shadow-lg">
      <h2 className="mb-6 text-3xl font-bold text-slate-800">
        Google PageSpeed Insights
      </h2>

      <div className="space-y-3">
        <MetricRow
          label="Performance"
          mobileValue={mobile.performance}
          desktopValue={desktop.performance}
        />
        <MetricRow
          label="Accessibility"
          mobileValue={mobile.accessibility}
          desktopValue={desktop.accessibility}
        />
        <MetricRow
          label="Best Practices"
          mobileValue={mobile.bestPractices}
          desktopValue={desktop.bestPractices}
        />
        <MetricRow
          label="SEO"
          mobileValue={mobile.seo}
          desktopValue={desktop.seo}
        />
        <MetricRow
          label="FCP"
          mobileValue={mobile.fcp}
          desktopValue={desktop.fcp}
        />
        <MetricRow
          label="LCP"
          mobileValue={mobile.lcp}
          desktopValue={desktop.lcp}
        />
        <MetricRow
          label="CLS"
          mobileValue={mobile.cls}
          desktopValue={desktop.cls}
        />
        <MetricRow
          label="TBT"
          mobileValue={mobile.tbt}
          desktopValue={desktop.tbt}
        />
      </div>
    </div>
  );
}