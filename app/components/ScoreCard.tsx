"use client";

type Props = {
  score: number;
  title?: string;
};

export default function ScoreCard({
  score,
  title = "Overall SEO Score",
}: Props) {
  const radius = 70;
  const stroke = 12;

  const normalizedRadius = radius - stroke * 0.5;

  const circumference = normalizedRadius * 2 * Math.PI;

  const strokeDashoffset =
    circumference - (score / 100) * circumference;

  const color =
    score >= 90
      ? "#22c55e"
      : score >= 75
      ? "#2563eb"
      : score >= 60
      ? "#f59e0b"
      : "#ef4444";

  const grade =
    score >= 95
      ? "A+"
      : score >= 90
      ? "A"
      : score >= 80
      ? "B"
      : score >= 70
      ? "C"
      : "D";

  const health =
    score >= 90
      ? "Excellent"
      : score >= 75
      ? "Good"
      : score >= 60
      ? "Average"
      : "Poor";

  return (
    <div className="rounded-3xl bg-white p-8 shadow-xl border border-gray-100">

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-3xl font-bold text-slate-800">
            {title}
          </h2>

          <p className="mt-2 text-gray-500">
            Website Health Overview
          </p>

          <div className="mt-8">

            <span
              className="rounded-full px-5 py-2 text-sm font-semibold text-white"
              style={{
                background: color,
              }}
            >
              {health}
            </span>

          </div>

        </div>

        <svg
          width="180"
          height="180"
        >
          <circle
            stroke="#e5e7eb"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx="90"
            cy="90"
          />

          <circle
            stroke={color}
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            r={normalizedRadius}
            cx="90"
            cy="90"
            style={{
              transform: "rotate(-90deg)",
              transformOrigin: "50% 50%",
              transition: "all .8s ease",
            }}
          />

          <text
            x="50%"
            y="48%"
            textAnchor="middle"
            className="fill-slate-900 text-4xl font-bold"
          >
            {score}
          </text>

          <text
            x="50%"
            y="64%"
            textAnchor="middle"
            className="fill-gray-500 text-lg"
          >
            {grade}
          </text>
        </svg>

      </div>

      <div className="mt-8">

        <div className="mb-2 flex justify-between text-sm font-medium text-gray-600">
          <span>SEO Health</span>
          <span>{score}%</span>
        </div>

        <div className="h-3 w-full rounded-full bg-gray-200">

          <div
            className="h-3 rounded-full transition-all duration-700"
            style={{
              width: `${score}%`,
              background: color,
            }}
          />

        </div>

      </div>

    </div>
  );
}