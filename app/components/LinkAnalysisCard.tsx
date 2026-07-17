"use client";

type Props = {
  internalLinks: number;
  externalLinks: number;
  brokenLinks: number;
};

export default function LinkAnalysisCard({
  internalLinks,
  externalLinks,
  brokenLinks,
}: Props) {

  const Card = ({
    title,
    value,
    color,
  }: {
    title: string;
    value: number;
    color: string;
  }) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 hover:shadow-md transition">

      <div className="text-sm font-semibold text-slate-500">
        {title}
      </div>

      <div className={`mt-3 text-4xl font-bold ${color}`}>
        {value}
      </div>

    </div>
  );

  return (
    <div className="rounded-3xl bg-white p-8 shadow-lg">

      <h2 className="mb-6 text-3xl font-bold">
        🔗 Link Analysis
      </h2>

      <div className="grid gap-5 md:grid-cols-3">

        <Card
          title="Internal Links"
          value={internalLinks}
          color="text-blue-600"
        />

        <Card
          title="External Links"
          value={externalLinks}
          color="text-green-600"
        />

        <Card
          title="Broken Links"
          value={brokenLinks}
          color={
            brokenLinks === 0
              ? "text-green-600"
              : "text-red-500"
          }
        />

      </div>

      <div className="mt-8 rounded-2xl bg-slate-100 p-5">

        <h3 className="font-semibold">
          SEO Recommendation
        </h3>

        <ul className="mt-3 space-y-2 text-slate-600">

          <li>
            ✅ Internal links improve crawlability.
          </li>

          <li>
            ✅ External links increase content trust.
          </li>

          <li>
            {brokenLinks === 0
              ? "✅ No broken links found."
              : `❌ ${brokenLinks} broken links detected.`}
          </li>

        </ul>

      </div>

    </div>
  );
}