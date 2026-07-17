export interface ImageSeoResult {
  imageCount: number;
  missingAlt: number;
  lazyLoaded: number;
  webpImages: number;
  largeImages: number;
  imageSeoScore: number;
}

export async function getImageSeo(
  url: string
): Promise<ImageSeoResult> {
  const response = await fetch("/api/image-seo", {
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
      data.message || "Image SEO Analysis Failed"
    );
  }

  return data.data;
}