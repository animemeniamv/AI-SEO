"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Props = {
  score: number;
  issues: number;
  internalLinks: number;
  externalLinks: number;
};

export default function SeoChart({
  score,
  issues,
  internalLinks,
  externalLinks,
}: Props) {
  const data = [
    {
      name: "SEO Score",
      value: score,
    },
    {
      name: "Issues",
      value: issues,
    },
    {
      name: "Internal",
      value: internalLinks,
    },
    {
      name: "External",
      value: externalLinks,
    },
  ];

  return (
    <div className="mt-10 rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="mb-6 text-2xl font-bold text-black">
        SEO Analytics
      </h2>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}