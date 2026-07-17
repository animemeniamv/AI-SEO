type Props = {
  website: string;
  score: number;
  title: number;
  meta: number;
  h1: number;
  images: number;
  internal: number;
  external: number;
};

export default function CompetitorCard({
  website,
  score,
  title,
  meta,
  h1,
  images,
  internal,
  external,
}: Props) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-md">
      <h2 className="mb-5 text-xl font-bold">{website}</h2>

      <div className="space-y-3">

        <div className="flex justify-between">
          <span>SEO Score</span>
          <b>{score}</b>
        </div>

        <div className="flex justify-between">
          <span>Title Length</span>
          <b>{title}</b>
        </div>

        <div className="flex justify-between">
          <span>Meta Length</span>
          <b>{meta}</b>
        </div>

        <div className="flex justify-between">
          <span>H1 Tags</span>
          <b>{h1}</b>
        </div>

        <div className="flex justify-between">
          <span>Images</span>
          <b>{images}</b>
        </div>

        <div className="flex justify-between">
          <span>Internal Links</span>
          <b>{internal}</b>
        </div>

        <div className="flex justify-between">
          <span>External Links</span>
          <b>{external}</b>
        </div>

      </div>
    </div>
  );
}