"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type Props = {
  mobile: number;
  desktop: number;
};

export default function PerformanceChart({
  mobile,
  desktop,
}: Props) {
  const data = [
    {
      name: "Mobile",
      score: mobile,
    },
    {
      name: "Desktop",
      score: desktop,
    },
  ];

  return (
    <div className="rounded-2xl bg-white p-6 shadow-lg border">
      <h2 className="mb-6 text-2xl font-bold text-slate-800">
        Performance Comparison
      </h2>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="name" />

            <YAxis domain={[0, 100]} />

            <Tooltip />

            <Bar
              dataKey="score"
              radius={[8, 8, 0, 0]}
              fill="#2563eb"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}