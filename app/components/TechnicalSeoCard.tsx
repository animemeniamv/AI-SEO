"use client";

type Props = {
  robotsTxt: boolean;
  sitemap: boolean;
  ssl: boolean;
  canonical: string;
  viewport: string;
  language: string;
  favicon: string;
  ogTitle: string;
  twitterCard: string;
};

export default function TechnicalSeoCard({
  robotsTxt,
  sitemap,
  ssl,
  canonical,
  viewport,
  language,
  favicon,
  ogTitle,
  twitterCard,
}: Props) {

  const StatusCard = ({
    title,
    status,
    success,
  }: {
    title: string;
    status: string;
    success: boolean;
  }) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:shadow-md">

      <div className="mb-2 text-sm font-semibold text-slate-500">
        {title}
      </div>

      <div
        className={`text-lg font-bold ${
          success ? "text-green-600" : "text-red-500"
        }`}
      >
        {status}
      </div>

    </div>
  );

  return (
    <div className="rounded-3xl bg-white p-8 shadow-lg">

      <h2 className="mb-8 text-3xl font-bold text-slate-800">
        Technical SEO Health
      </h2>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

        <StatusCard
          title="SSL Certificate"
          status={ssl ? "✅ Active" : "❌ Missing"}
          success={ssl}
        />

        <StatusCard
          title="Robots.txt"
          status={robotsTxt ? "✅ Found" : "❌ Missing"}
          success={robotsTxt}
        />

        <StatusCard
          title="Sitemap.xml"
          status={sitemap ? "✅ Found" : "❌ Missing"}
          success={sitemap}
        />

        <StatusCard
          title="Canonical Tag"
          status={canonical !== "Not Found" ? "✅ Found" : "❌ Missing"}
          success={canonical !== "Not Found"}
        />

        <StatusCard
          title="Viewport"
          status={viewport !== "Not Found" ? "✅ Configured" : "❌ Missing"}
          success={viewport !== "Not Found"}
        />

        <StatusCard
          title="Language"
          status={language}
          success={language !== "Not Found"}
        />

        <StatusCard
          title="Favicon"
          status={favicon !== "Not Found" ? "✅ Found" : "❌ Missing"}
          success={favicon !== "Not Found"}
        />

        <StatusCard
          title="Open Graph"
          status={ogTitle !== "Not Found" ? "✅ Available" : "❌ Missing"}
          success={ogTitle !== "Not Found"}
        />

        <StatusCard
          title="Twitter Card"
          status={twitterCard !== "Not Found" ? "✅ Available" : "❌ Missing"}
          success={twitterCard !== "Not Found"}
        />

      </div>

    </div>
  );
}