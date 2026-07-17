"use client";

type Props = {
  score: number;
};

export default function ScoreCircle({ score }: Props) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">

      <svg width="180" height="180">

        <circle
          cx="90"
          cy="90"
          r={radius}
          stroke="#e5e7eb"
          strokeWidth="14"
          fill="none"
        />

        <circle
          cx="90"
          cy="90"
          r={radius}
          stroke="#22c55e"
          strokeWidth="14"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 90 90)"
        />

        <text
          x="90"
          y="98"
          textAnchor="middle"
          className="fill-black text-3xl font-bold"
        >
          {score}
        </text>

      </svg>

      <p className="mt-4 text-xl font-bold text-black">
        SEO Score
      </p>

    </div>
  );
}