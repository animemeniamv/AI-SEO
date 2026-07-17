import type { SeoData } from "@/types/seo";

export async function analyzeWebsite(url: string): Promise<SeoData> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
    }),
  });

  if (!response.ok) {
    throw new Error("SEO Analysis Failed");
  }

  const data: SeoData = await response.json();

  return data;
}