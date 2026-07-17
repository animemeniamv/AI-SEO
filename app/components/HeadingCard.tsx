"use client";

type Props = {
  h1Count: number;
  h2Count: number;
  h3Count: number;
};

export default function HeadingCard({
  h1Count,
  h2Count,
  h3Count,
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
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:shadow-md">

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
        🏷 Heading Structure
      </h2>

      <div className="grid gap-5 md:grid-cols-3">

        <Card
          title="H1 Tags"
          value={h1Count}
          color={h1Count === 1 ? "text-green-600" : "text-red-500"}
        />

        <Card
          title="H2 Tags"
          value={h2Count}
          color="text-blue-600"
        />

        <Card
          title="H3 Tags"
          value={h3Count}
          color="text-orange-500"
        />

      </div>

      <div className="mt-8 rounded-2xl bg-slate-100 p-5">

        <h3 className="font-semibold">
          SEO Recommendation
        </h3>

        <ul className="mt-3 space-y-2 text-slate-600">

          <li>
            {h1Count === 1
              ? "✅ Perfect! One H1 tag found."
              : "❌ A page should contain exactly one H1 tag."}
          </li>

          <li>
            {h2Count > 0
              ? "✅ H2 headings are present."
              : "⚠ No H2 headings found."}
          </li>

          <li>
            {h3Count > 0
              ? "✅ H3 headings are present."
              : "ℹ No H3 headings found."}
          </li>

        </ul>

      </div>

    </div>
  );
}