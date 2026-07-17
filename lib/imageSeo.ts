import type { CheerioAPI } from "cheerio";
import type { ImageSeoData } from "@/types/seo";

// =====================================================
// Image SEO Analyzer
// Accepts pre-loaded cheerio $ — no duplicate fetch
// =====================================================

export function analyzeImageSeo($: CheerioAPI): ImageSeoData {
  const images = $("img");
  const imageCount = images.length;

  if (imageCount === 0) {
    return {
      imageCount: 0,
      missingAlt: 0,
      emptyAlt: 0,
      lazyLoaded: 0,
      withoutLazyLoad: 0,
      modernFormat: 0,
      legacyFormat: 0,
      withDimensions: 0,
      withoutDimensions: 0,
      withSrcset: 0,
      hasPictureElements: 0,
      imageSeoScore: 0,
    };
  }

  let missingAlt = 0;
  let emptyAlt = 0;
  let lazyLoaded = 0;
  let withoutLazyLoad = 0;
  let modernFormat = 0;
  let legacyFormat = 0;
  let withDimensions = 0;
  let withoutDimensions = 0;
  let withSrcset = 0;

  const modernExtensions = [
    ".webp",
    ".avif",
    ".svg",
  ];
  const legacyExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".bmp",
    ".tiff",
  ];

  images.each((_, img) => {
    const el = $(img);
    const src = (el.attr("src") || "").toLowerCase();
    const alt = el.attr("alt");
    const loading = el.attr("loading");
    const width = el.attr("width");
    const height = el.attr("height");
    const srcset = el.attr("srcset");

    // ----- Alt attribute -----
    if (alt === undefined || alt === null) {
      missingAlt++; // No alt attribute at all
    } else if (alt.trim() === "") {
      emptyAlt++; // Alt exists but is empty (decorative image or mistake)
    }

    // ----- Lazy loading -----
    if (loading === "lazy") {
      lazyLoaded++;
    } else {
      withoutLazyLoad++;
    }

    // ----- Image format -----
    const srcForFormat = src.split("?")[0]; // remove query params
    if (modernExtensions.some((ext) => srcForFormat.endsWith(ext))) {
      modernFormat++;
    } else if (
      legacyExtensions.some((ext) => srcForFormat.endsWith(ext))
    ) {
      legacyFormat++;
    }
    // Note: some images use data URIs or CDN URLs without extensions — skip

    // ----- Dimensions (prevents CLS) -----
    if (width && height) {
      withDimensions++;
    } else {
      withoutDimensions++;
    }

    // ----- Responsive images -----
    if (srcset) {
      withSrcset++;
    }
  });

  // ----- <picture> elements (modern format delivery) -----
  const hasPictureElements = $("picture").length;

  // Also check for modern formats inside <source> elements in <picture>
  $("picture source").each((_, source) => {
    const type = $(source).attr("type") || "";
    if (
      type.includes("webp") ||
      type.includes("avif")
    ) {
      modernFormat++; // Count sources with modern formats
    }
  });

  // =====================================================
  // Score Calculation (out of 100)
  // =====================================================
  let imageSeoScore = 100;

  // Alt tags: -3 per missing (critical for accessibility + SEO)
  imageSeoScore -= Math.min(missingAlt * 3, 25);

  // Empty alt: -1 per (may be intentional for decorative images)
  imageSeoScore -= Math.min(emptyAlt * 1, 10);

  // Lazy loading: deduct based on percentage not lazy loaded
  // (first image shouldn't be lazy — above the fold)
  if (imageCount > 1) {
    const lazyLoadRate = lazyLoaded / (imageCount - 1); // exclude hero image
    if (lazyLoadRate < 0.5) {
      imageSeoScore -= 10;
    } else if (lazyLoadRate < 0.8) {
      imageSeoScore -= 5;
    }
  }

  // Modern formats: deduct if less than half use WebP/AVIF
  const totalFormatted = modernFormat + legacyFormat;
  if (totalFormatted > 0) {
    const modernRate = modernFormat / totalFormatted;
    if (modernRate < 0.3) {
      imageSeoScore -= 15;
    } else if (modernRate < 0.6) {
      imageSeoScore -= 8;
    } else if (modernRate < 0.9) {
      imageSeoScore -= 3;
    }
  }

  // Dimensions: important for CLS prevention
  if (withoutDimensions > 0) {
    const dimRate = withDimensions / imageCount;
    if (dimRate < 0.5) {
      imageSeoScore -= 15;
    } else if (dimRate < 0.8) {
      imageSeoScore -= 8;
    } else {
      imageSeoScore -= 3;
    }
  }

  // Responsive: bonus for having srcset
  if (imageCount > 3 && withSrcset === 0) {
    imageSeoScore -= 5;
  }

  // Clamp
  imageSeoScore = Math.max(0, Math.min(100, imageSeoScore));

  return {
    imageCount,
    missingAlt,
    emptyAlt,
    lazyLoaded,
    withoutLazyLoad,
    modernFormat,
    legacyFormat,
    withDimensions,
    withoutDimensions,
    withSrcset,
    hasPictureElements,
    imageSeoScore,
  };
}