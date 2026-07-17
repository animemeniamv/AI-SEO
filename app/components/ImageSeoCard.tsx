"use client";

type Props = {
  imageCount: number;
  missingAlt: number;
  oversizedImages: number;
};

export default function ImageSeoCard({
  imageCount,
  missingAlt,
  oversizedImages,
}: Props) {

  const score = Math.max(
    0,
    100 - missingAlt * 5 - oversizedImages * 5
  );

  const Card = ({
    title,
    value,
    color,
  }: {
    title: string;
    value: string | number;
    color: string;
  }) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 hover:shadow-md transition">

      <div className="text-sm text-slate-500 font-semibold">
        {title}
      </div>

      <div className={`mt-3 text-3xl font-bold ${color}`}>
        {value}
      </div>

    </div>
  );

  return (
    <div className="rounded-3xl bg-white p-8 shadow-lg">

      <div className="flex items-center justify-between">

        <div>
          <h2 className="text-3xl font-bold">
            🖼 Image SEO
          </h2>

          <p className="text-gray-500 mt-2">
            Image Optimization Report
          </p>
        </div>

        <div className="text-right">

          <div className="text-sm text-gray-500">
            Optimization Score
          </div>

          <div className="text-5xl font-bold text-blue-600">
            {score}
          </div>

        </div>

      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">

        <Card
          title="Total Images"
          value={imageCount}
          color="text-blue-600"
        />

        <Card
          title="Missing ALT"
          value={missingAlt}
          color={
            missingAlt === 0
              ? "text-green-600"
              : "text-red-500"
          }
        />

        <Card
          title="Oversized Images"
          value={oversizedImages}
          color={
            oversizedImages === 0
              ? "text-green-600"
              : "text-orange-500"
          }
        />

      </div>

      <div className="mt-8">

        <div className="mb-2 flex justify-between">

          <span className="font-semibold">
            Image Optimization
          </span>

          <span className="font-bold">
            {score}%
          </span>

        </div>

        <div className="h-3 rounded-full bg-gray-200">

          <div
            className="h-3 rounded-full bg-blue-600 transition-all duration-700"
            style={{
              width: `${score}%`,
            }}
          />

        </div>

      </div>

    </div>
  );
}