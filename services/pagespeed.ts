export interface PageSpeedMetrics {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  speedIndex: string;
}

export interface PageSpeedResult {
  mobile: PageSpeedMetrics;
  desktop: PageSpeedMetrics;
}

export async function getPageSpeed(
  url: string
): Promise<PageSpeedResult> {
  const response = await fetch("/api/pagespeed", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error("Unable to fetch PageSpeed");
  }

  const json = await response.json();

  if (!json.success) {
    throw new Error(json.message || "Unable to fetch PageSpeed");
  }

  return json.data;
}