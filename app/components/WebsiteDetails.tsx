type Props = {
  title: string;
  metaDescription: string;

  h1Count: number;
  h2Count: number;
  h3Count: number;

  imageCount: number;

  internalLinks: number;
  externalLinks: number;

  canonical: string;
  robots: string;
  viewport: string;
  language: string;

  favicon: string;
  ogTitle: string;
  twitterCard: string;
};

export default function WebsiteDetails({
  title,
  metaDescription,
  h1Count,
  h2Count,
  h3Count,
  imageCount,
  internalLinks,
  externalLinks,
  canonical,
  robots,
  viewport,
  language,
  favicon,
  ogTitle,
  twitterCard,
}: Props) {
  return (
    <div className="mt-8 rounded-2xl bg-white p-8 shadow-xl">
      <h2 className="mb-6 text-3xl font-bold text-black">
        Website Details
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Detail title="Title" value={title} />
        <Detail title="Meta Description" value={metaDescription} />

        <Detail title="H1 Tags" value={h1Count} />
        <Detail title="H2 Tags" value={h2Count} />
        <Detail title="H3 Tags" value={h3Count} />

        <Detail title="Images" value={imageCount} />

        <Detail title="Internal Links" value={internalLinks} />
        <Detail title="External Links" value={externalLinks} />

        <Detail
          title="Canonical URL"
          value={canonical}
          isLink={canonical !== "Not Found"}
        />

        <Detail title="Robots Meta" value={robots} />
        <Detail title="Viewport" value={viewport} />
        <Detail title="Language" value={language} />
        <Detail title="Open Graph" value={ogTitle} />
        <Detail title="Twitter Card" value={twitterCard} />

        <div className="rounded-xl border border-gray-200 p-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Favicon
          </p>

          <div className="mt-3 flex items-center gap-3">
            {favicon !== "Not Found" ? (
              <>
                <img
                  src={favicon}
                  alt="Favicon"
                  className="h-10 w-10 rounded border"
                />

                <span className="break-all text-black">
                  {favicon}
                </span>
              </>
            ) : (
              <span className="font-semibold text-red-600">
                Not Found
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({
  title,
  value,
  isLink = false,
}: {
  title: string;
  value: string | number;
  isLink?: boolean;
}) {
  const missing = value === "Not Found";

  return (
    <div className="rounded-xl border border-gray-200 p-4 transition hover:shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          {title}
        </p>

        {missing ? (
          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-600">
            Missing
          </span>
        ) : (
          <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700">
            OK
          </span>
        )}
      </div>

      {isLink && typeof value === "string" ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-blue-600 hover:underline"
        >
          {value}
        </a>
      ) : (
        <p
          className={`break-all text-lg font-semibold ${
            missing ? "text-red-600" : "text-black"
          }`}
        >
          {value}
        </p>
      )}
    </div>
  );
}