"use client";

type Props = {
  title: string;
  metaDescription: string;
  wordCount: number;
};

export default function OnPageSeoCard({
  title,
  metaDescription,
  wordCount,
}: Props) {
  const titleLength = title?.length || 0;
  const metaLength = metaDescription?.length || 0;

  const Item = ({
    label,
    value,
    good,
  }: {
    label: string;
    value: string | number;
    good: boolean;
  }) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 hover:shadow-md transition">
      <p className="text-sm font-semibold text-slate-500">{label}</p>

      <p
        className={`mt-2 text-lg font-bold ${
          good ? "text-green-600" : "text-red-500"
        }`}
      >
        {value}
      </p>
    </div>
  );

  return (
    <div className="rounded-3xl bg-white p-8 shadow-lg">
      <h2 className="mb-6 text-3xl font-bold text-slate-800">
        📄 On Page SEO
      </h2>

      <div className="grid gap-5 md:grid-cols-3">
        <Item
          label="Title Length"
          value={`${titleLength} Characters`}
          good={titleLength >= 30 && titleLength <= 60}
        />

        <Item
          label="Meta Description"
          value={`${metaLength} Characters`}
          good={metaLength >= 120 && metaLength <= 160}
        />

        <Item
          label="Word Count"
          value={wordCount}
          good={wordCount >= 300}
        />
      </div>

      <div className="mt-8 rounded-2xl bg-slate-100 p-5">
        <p className="font-semibold text-slate-700">Page Title</p>

        <p className="mt-2 text-slate-600 break-words">
          {title || "Not Found"}
        </p>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-100 p-5">
        <p className="font-semibold text-slate-700">
          Meta Description
        </p>

        <p className="mt-2 text-slate-600 break-words">
          {metaDescription || "Not Found"}
        </p>
      </div>
    </div>
  );
}