export type BrokenLinksResult = {
  internalLinks: number;
  externalLinks: number;
  brokenLinks: number;
  broken: string[];
};

export async function getBrokenLinks(
  url: string
): Promise<BrokenLinksResult> {
  const response = await fetch("/api/broken-links", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Broken Link Analysis Failed"
    );
  }

  return data.data;
}