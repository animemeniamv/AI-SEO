import axios from "axios";
import * as cheerio from "cheerio";
import { getPageSpeed } from "./pagespeed";
import { analyzeTechnicalSeo } from "./technicalSeo";
import { analyzeLinks } from "./brokenLinks";
import { analyzeImageSeo } from "./imageSeo";
import type {
  SeoData,
  HeadingAnalysis,
  ContentQuality,
  ScoreBreakdown,
  PageSpeedResult,
} from "@/types/seo";

// =====================================================
// Main SEO Analyzer — AI Marketing OS
// Single fetch. Weighted scoring. 30+ checks.
// =====================================================

export async function analyzeWebsite(url: string): Promise<SeoData> {
  try {
    const startTime = Date.now();

    // ================================================
    // 1. SINGLE FETCH — used by all analyzers
    // ================================================
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
      },
      timeout: 20000,
      maxRedirects: 5,
    });

    const responseTime = Date.now() - startTime;
    const html: string = response.data;
    const pageSize = Buffer.byteLength(html, "utf8");
    const $ = cheerio.load(html);

    // Normalize response headers to Record<string, string>
    const responseHeaders: Record<string, string> = {};
    for (const [key, value] of Object.entries(response.headers)) {
      if (typeof value === "string") {
        responseHeaders[key] = value;
      } else if (Array.isArray(value)) {
        responseHeaders[key] = value.join(", ");
      }
    }

    // ================================================
    // 2. PARALLEL ANALYSIS — pass $ to all analyzers
    // ================================================
    const [pageSpeed, technical, linkAnalysis, imageSeo] =
      await Promise.all([
        getPageSpeed(url),
        analyzeTechnicalSeo($, url, responseHeaders),
        analyzeLinks($, url),
        Promise.resolve(analyzeImageSeo($)),
      ]);

    // ================================================
    // 3. ON-PAGE SEO ANALYSIS
    // ================================================

    // --- Title ---
    const title = $("title").text().trim();
    const titleLength = title.length;

    // --- Meta Description ---
    const metaDescElements = $('meta[name="description"]');
    const metaDescription =
      metaDescElements.first().attr("content")?.trim() || "";
    const metaDescriptionLength = metaDescription.length;
    const hasDuplicateMetaDesc = metaDescElements.length > 1;

    // --- Headings ---
    const headings = analyzeHeadings($);

    // --- Content Quality ---
    const contentQuality = analyzeContentQuality($, title);

    // ================================================
    // 4. LEGACY FIELDS (backward compatibility)
    // ================================================
    const canonical =
      $('link[rel="canonical"]').attr("href") || "Not Found";
    const robots =
      $('meta[name="robots"]').attr("content") || "Not Found";
    const viewport =
      $('meta[name="viewport"]').attr("content") || "Not Found";
    const language = $("html").attr("lang") || "Not Found";
    const favicon =
      $('link[rel="icon"]').attr("href") ||
      $('link[rel="shortcut icon"]').attr("href") ||
      "Not Found";
    const ogTitle =
      $('meta[property="og:title"]').attr("content") || "Not Found";
    const twitterCard =
      $('meta[name="twitter:card"]').attr("content") || "Not Found";

    // ================================================
    // 5. WEIGHTED SEO SCORE
    // ================================================
    const scoreBreakdown = calculateScore({
      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      hasDuplicateMetaDesc,
      headings,
      contentQuality,
      technical,
      pageSpeed,
      imageSeo,
      linkAnalysis,
      responseTime,
      pageSize,
    });

    const score = Math.round(
      scoreBreakdown.onPage +
        scoreBreakdown.technical +
        scoreBreakdown.performance +
        scoreBreakdown.imageSeo +
        scoreBreakdown.links +
        scoreBreakdown.social
    );

    const grade = getGrade(score);
    const health = getHealth(score);

    // ================================================
    // 6. RULE-BASED SUGGESTIONS
    // ================================================
    const suggestions = generateSuggestions({
      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      hasDuplicateMetaDesc,
      headings,
      contentQuality,
      technical,
      pageSpeed,
      imageSeo,
      linkAnalysis,
      responseTime,
      pageSize,
    });

    // ================================================
    // 7. RETURN COMPLETE RESULT
    // ================================================
    return {
      url,
      score,
      grade,
      health,
      scoreBreakdown,

      performance: pageSpeed.mobile.performance,
      accessibility: pageSpeed.mobile.accessibility,
      bestPractices: pageSpeed.mobile.bestPractices,

      keywords: 0,
      backlinks: 0,
      issues: suggestions.length,

      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      hasDuplicateMetaDesc,

      headings,
      h1Count: headings.h1Count,
      h2Count: headings.h2Count,
      h3Count: headings.h3Count,

      imageCount: imageSeo.imageCount,
      missingAlt: imageSeo.missingAlt,
      oversizedImages: 0,
      imageSeo,

      internalLinks: linkAnalysis.internalLinks,
      externalLinks: linkAnalysis.externalLinks,
      linkAnalysis,

      canonical,
      robots,
      viewport,
      language,
      favicon,
      ogTitle,
      twitterCard,

      robotsTxt: technical.robotsTxt,
      sitemap: technical.sitemap,
      ssl: technical.ssl,
      responseTime,
      pageSize,
      wordCount: contentQuality.wordCount,

      contentQuality,
      technical,
      pageSpeed,

      brokenLinks: linkAnalysis.brokenData,
      suggestions,
    };
  } catch (error: unknown) {
    console.error("SEO Analysis Error:", error);
    return createErrorResult(url);
  }
}

// =====================================================
// HEADING ANALYSIS
// =====================================================

function analyzeHeadings($: cheerio.CheerioAPI): HeadingAnalysis {
  const h1Texts: string[] = [];
  $("h1").each((_, el) => {
    h1Texts.push($(el).text().trim());
  });

  const counts = {
    h1: $("h1").length,
    h2: $("h2").length,
    h3: $("h3").length,
    h4: $("h4").length,
    h5: $("h5").length,
    h6: $("h6").length,
  };

  // Check for empty headings
  let hasEmptyHeadings = false;
  $("h1, h2, h3, h4, h5, h6").each((_, el) => {
    if ($(el).text().trim() === "") {
      hasEmptyHeadings = true;
    }
  });

  // Check hierarchy gaps (e.g. H1 → H3 with no H2)
  let hasHierarchyGaps = false;
  if (counts.h1 > 0 && counts.h3 > 0 && counts.h2 === 0) {
    hasHierarchyGaps = true;
  }
  if (counts.h2 > 0 && counts.h4 > 0 && counts.h3 === 0) {
    hasHierarchyGaps = true;
  }

  return {
    h1Count: counts.h1,
    h2Count: counts.h2,
    h3Count: counts.h3,
    h4Count: counts.h4,
    h5Count: counts.h5,
    h6Count: counts.h6,
    h1Texts,
    hasMultipleH1: counts.h1 > 1,
    hasEmptyHeadings,
    hasHierarchyGaps,
  };
}

// =====================================================
// CONTENT QUALITY ANALYSIS
// =====================================================

function analyzeContentQuality(
  $: cheerio.CheerioAPI,
  title: string
): ContentQuality {
  // Try to get content from semantic elements first
  let contentEl = $("main").length ? $("main") : $("article");
  if (!contentEl.length) contentEl = $("body");

  const bodyText = contentEl
    .text()
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;
  const paragraphCount = $("p").length;

  // Text-to-HTML ratio
  const textLength = bodyText.length;
  const htmlLength = $.html().length;
  const textToHtmlRatio =
    htmlLength > 0
      ? Math.round((textLength / htmlLength) * 100 * 10) / 10
      : 0;

  // Keyword extraction from title
  const titleWords = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(" ")
    .filter(
      (w) =>
        w.length > 3 &&
        !STOP_WORDS.has(w)
    );

  const detectedKeyword = titleWords.slice(0, 3).join(" ");
  const bodyTextLower = bodyText.toLowerCase();

  let keywordDensity = 0;
  let hasKeywordInTitle = false;
  let hasKeywordInH1 = false;

  if (detectedKeyword && wordCount > 0) {
    const keywordRegex = new RegExp(
      detectedKeyword.replace(/\s+/g, "\\s+"),
      "gi"
    );
    const matches = bodyTextLower.match(keywordRegex);
    keywordDensity = matches
      ? Math.round((matches.length / wordCount) * 100 * 100) / 100
      : 0;

    hasKeywordInTitle = title
      .toLowerCase()
      .includes(detectedKeyword);

    const h1Text = $("h1").first().text().toLowerCase();
    hasKeywordInH1 = h1Text.includes(detectedKeyword);
  }

  return {
    wordCount,
    paragraphCount,
    textToHtmlRatio,
    isThinContent: wordCount < 300,
    hasKeywordInTitle,
    hasKeywordInH1,
    keywordDensity,
    detectedKeyword,
  };
}

// Common stop words to exclude from keyword detection
const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you",
  "all", "can", "had", "her", "was", "one", "our",
  "out", "with", "from", "this", "that", "what",
  "your", "will", "have", "been", "they", "were",
  "said", "each", "which", "their", "about", "would",
  "make", "like", "just", "over", "such", "take",
  "than", "them", "very", "some", "could", "into",
  "also", "back", "after", "more", "other", "home",
  "page", "best", "free", "how",
]);

// =====================================================
// WEIGHTED SCORE CALCULATION
// =====================================================

interface ScoreInput {
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  hasDuplicateMetaDesc: boolean;
  headings: HeadingAnalysis;
  contentQuality: ContentQuality;
  technical: Awaited<ReturnType<typeof analyzeTechnicalSeo>>;
  pageSpeed: PageSpeedResult;
  imageSeo: ReturnType<typeof analyzeImageSeo>;
  linkAnalysis: Awaited<ReturnType<typeof analyzeLinks>>;
  responseTime: number;
  pageSize: number;
}

function calculateScore(input: ScoreInput): ScoreBreakdown {
  // ======================
  // ON-PAGE SEO (30 pts)
  // ======================
  let onPage = 30;

  // Title (10 pts)
  if (!input.title) {
    onPage -= 10;
  } else {
    if (input.titleLength < 30) onPage -= 4;
    else if (input.titleLength > 60) onPage -= 3;
  }

  // Meta Description (8 pts)
  if (!input.metaDescription) {
    onPage -= 8;
  } else {
    if (input.metaDescriptionLength < 120) onPage -= 3;
    else if (input.metaDescriptionLength > 160) onPage -= 2;
  }
  if (input.hasDuplicateMetaDesc) onPage -= 2;

  // H1 (7 pts)
  if (input.headings.h1Count === 0) {
    onPage -= 7;
  } else if (input.headings.hasMultipleH1) {
    onPage -= 3;
  }
  if (input.headings.hasHierarchyGaps) onPage -= 2;
  if (input.headings.hasEmptyHeadings) onPage -= 1;

  // Content Quality (5 pts)
  if (input.contentQuality.isThinContent) onPage -= 3;
  if (input.contentQuality.textToHtmlRatio < 10) onPage -= 2;

  onPage = Math.max(0, onPage);

  // ======================
  // TECHNICAL SEO (25 pts)
  // ======================
  let technical = 25;

  if (!input.technical.ssl) technical -= 5;
  if (!input.technical.robotsTxt) technical -= 4;
  if (!input.technical.sitemap) technical -= 4;
  if (!input.technical.canonical) technical -= 3;
  else if (!input.technical.canonicalMatchesPage) technical -= 1;
  if (!input.technical.viewport) technical -= 3;
  if (input.technical.language === "Not Found") technical -= 2;
  if (!input.technical.charset) technical -= 1;
  if (input.technical.isNoindex) technical -= 3; // Page won't be indexed!
  if (input.technical.hasMixedContent) technical -= 2;
  if (input.technical.deprecatedTags.length > 0) technical -= 1;

  technical = Math.max(0, technical);

  // ======================
  // PERFORMANCE (20 pts)
  // ======================
  let performance = 20;

  // PageSpeed Performance (8 pts)
  const perfScore = input.pageSpeed.mobile.performance;
  if (perfScore < 50) performance -= 8;
  else if (perfScore < 70) performance -= 5;
  else if (perfScore < 90) performance -= 2;

  // Core Web Vitals (6 pts)
  const cwv = input.pageSpeed.mobile;
  // LCP
  const lcpMs = parseMetricToMs(cwv.lcp);
  if (lcpMs > 4000) performance -= 2;
  else if (lcpMs > 2500) performance -= 1;

  // CLS
  const clsVal = parseFloat(cwv.cls) || 0;
  if (clsVal > 0.25) performance -= 2;
  else if (clsVal > 0.1) performance -= 1;

  // TBT
  const tbtMs = parseMetricToMs(cwv.tbt);
  if (tbtMs > 600) performance -= 2;
  else if (tbtMs > 200) performance -= 1;

  // Response time (3 pts)
  if (input.responseTime > 3000) performance -= 3;
  else if (input.responseTime > 2000) performance -= 2;
  else if (input.responseTime > 1000) performance -= 1;

  // Page size (3 pts)
  const pageSizeMB = input.pageSize / (1024 * 1024);
  if (pageSizeMB > 5) performance -= 3;
  else if (pageSizeMB > 3) performance -= 2;
  else if (pageSizeMB > 1) performance -= 1;

  performance = Math.max(0, performance);

  // ======================
  // IMAGE SEO (10 pts)
  // ======================
  // Scale the image analyzer's score (0-100) to 0-10
  const imageSeoPoints = Math.round(
    (input.imageSeo.imageSeoScore / 100) * 10
  );

  // ======================
  // LINKS (10 pts)
  // ======================
  let links = 10;

  // Broken links (5 pts)
  const brokenCount = input.linkAnalysis.brokenData.brokenLinks;
  if (brokenCount > 10) links -= 5;
  else if (brokenCount > 5) links -= 3;
  else if (brokenCount > 0) links -= Math.min(brokenCount, 2);

  // Internal linking (3 pts)
  if (input.linkAnalysis.internalLinks === 0) links -= 3;
  else if (input.linkAnalysis.internalLinks < 3) links -= 1;

  // External links (2 pts)
  if (input.linkAnalysis.externalLinks === 0) links -= 1;

  // Empty anchor text
  if (input.linkAnalysis.linksWithoutText > 3) links -= 1;

  links = Math.max(0, links);

  // ======================
  // SOCIAL & STRUCTURED DATA (5 pts)
  // ======================
  let social = 5;

  if (input.technical.openGraph === 0) social -= 2;
  if (input.technical.twitter === 0) social -= 1;
  if (input.technical.schema.count === 0) social -= 2;

  social = Math.max(0, social);

  return {
    onPage,
    technical,
    performance,
    imageSeo: imageSeoPoints,
    links,
    social,
  };
}

// =====================================================
// SUGGESTION GENERATOR
// =====================================================

function generateSuggestions(input: ScoreInput): string[] {
  const s: string[] = [];

  // --- Critical ---
  if (!input.title) {
    s.push("🔴 CRITICAL: Page has no title tag. Add a descriptive title (30–60 characters).");
  } else if (input.titleLength < 30) {
    s.push(`🟡 Title is too short (${input.titleLength} chars). Aim for 30–60 characters for better click-through rates.`);
  } else if (input.titleLength > 60) {
    s.push(`🟡 Title is too long (${input.titleLength} chars). Google truncates titles beyond ~60 characters.`);
  }

  if (!input.metaDescription) {
    s.push("🔴 CRITICAL: No meta description found. Add one (120–155 characters) to improve CTR in search results.");
  } else if (input.metaDescriptionLength < 120) {
    s.push(`🟡 Meta description is too short (${input.metaDescriptionLength} chars). Use 120–155 characters for optimal display.`);
  } else if (input.metaDescriptionLength > 160) {
    s.push(`🟡 Meta description is too long (${input.metaDescriptionLength} chars). Google truncates beyond ~160 characters.`);
  }

  if (input.hasDuplicateMetaDesc) {
    s.push("🔴 Multiple meta description tags found. Use only one to avoid confusion for search engines.");
  }

  if (input.headings.h1Count === 0) {
    s.push("🔴 CRITICAL: No H1 heading found. Every page needs exactly one H1 tag for the primary topic.");
  } else if (input.headings.hasMultipleH1) {
    s.push(`🟡 Multiple H1 tags found (${input.headings.h1Count}). Best practice is exactly one H1 per page.`);
  }

  if (input.headings.hasHierarchyGaps) {
    s.push("🟡 Heading hierarchy has gaps (e.g., H1 → H3 without H2). Use headings in proper order for accessibility and SEO.");
  }

  if (input.headings.hasEmptyHeadings) {
    s.push("🟡 Empty heading tags found. Headings should always contain descriptive text.");
  }

  // --- Technical ---
  if (!input.technical.ssl) {
    s.push("🔴 CRITICAL: No SSL certificate (HTTPS). Google marks non-HTTPS sites as 'Not Secure' and it's a ranking factor.");
  }

  if (!input.technical.robotsTxt) {
    s.push("🔴 Missing robots.txt file. Create one to guide search engine crawlers.");
  }

  if (!input.technical.sitemap) {
    s.push("🔴 Missing sitemap.xml. A sitemap helps search engines discover and index all your pages.");
  }

  if (!input.technical.canonical) {
    s.push("🟡 No canonical tag found. Add one to prevent duplicate content issues.");
  } else if (!input.technical.canonicalMatchesPage) {
    s.push("🟡 Canonical tag URL doesn't match the page URL. This may cause indexing issues.");
  }

  if (input.technical.isNoindex) {
    s.push("🔴 CRITICAL: Page has a 'noindex' directive! Search engines will NOT index this page. Remove it if you want the page to appear in search.");
  }

  if (!input.technical.viewport) {
    s.push("🔴 Missing viewport meta tag. This is essential for mobile responsiveness.");
  }

  if (!input.technical.charset) {
    s.push("🟡 No charset declaration found. Add <meta charset=\"UTF-8\"> for proper text rendering.");
  }

  if (input.technical.hasMixedContent) {
    s.push("🔴 Mixed content detected (HTTP resources on HTTPS page). Browsers show security warnings for this.");
  }

  if (input.technical.deprecatedTags.length > 0) {
    s.push(`🟡 Deprecated HTML tags found: ${input.technical.deprecatedTags.join(", ")}. Use modern CSS instead.`);
  }

  // --- Security ---
  if (input.technical.securityHeaders.score < 4) {
    s.push(`🟡 Only ${input.technical.securityHeaders.score}/7 security headers present. Add missing headers to improve security posture.`);
  }

  // --- Performance ---
  if (input.pageSpeed.mobile.performance < 50) {
    s.push(`🔴 Mobile performance is critically low (${input.pageSpeed.mobile.performance}/100). Focus on reducing JavaScript, optimizing images, and improving server response.`);
  } else if (input.pageSpeed.mobile.performance < 70) {
    s.push(`🟡 Mobile performance needs improvement (${input.pageSpeed.mobile.performance}/100). Optimize assets for faster loading.`);
  } else if (input.pageSpeed.mobile.performance < 90) {
    s.push(`🟢 Mobile performance is good (${input.pageSpeed.mobile.performance}/100) but could be optimized further.`);
  }

  if (input.responseTime > 2000) {
    s.push(`🟡 Server response time is slow (${input.responseTime}ms). Target under 1 second. Consider CDN or server optimization.`);
  }

  const pageSizeMB = (input.pageSize / (1024 * 1024)).toFixed(2);
  if (input.pageSize > 3 * 1024 * 1024) {
    s.push(`🟡 Page size is ${pageSizeMB} MB. Compress assets and minimize HTML to improve load time.`);
  }

  // --- Images ---
  if (input.imageSeo.missingAlt > 0) {
    s.push(`🟡 ${input.imageSeo.missingAlt} image(s) missing alt attributes. Alt text is critical for accessibility and image SEO.`);
  }

  if (input.imageSeo.withoutDimensions > 0) {
    s.push(`🟡 ${input.imageSeo.withoutDimensions} image(s) missing width/height attributes. This causes Cumulative Layout Shift (CLS).`);
  }

  if (
    input.imageSeo.legacyFormat > 0 &&
    input.imageSeo.modernFormat === 0
  ) {
    s.push("🟡 No images in modern formats (WebP/AVIF). Converting to WebP can reduce image size by 25–35%.");
  }

  if (
    input.imageSeo.imageCount > 1 &&
    input.imageSeo.lazyLoaded === 0
  ) {
    s.push('🟡 No images use lazy loading. Add loading="lazy" to below-the-fold images to improve initial page load.');
  }

  // --- Links ---
  const brokenCount = input.linkAnalysis.brokenData.brokenLinks;
  if (brokenCount > 0) {
    s.push(`🔴 ${brokenCount} broken link(s) found. Fix or remove them to improve user experience and crawl efficiency.`);
  }

  if (input.linkAnalysis.internalLinks < 3) {
    s.push("🟡 Very few internal links found. Internal linking helps distribute page authority and improves navigation.");
  }

  if (input.linkAnalysis.linksWithoutText > 3) {
    s.push(`🟡 ${input.linkAnalysis.linksWithoutText} link(s) have no anchor text. Use descriptive text for better SEO.`);
  }

  // --- Social & Schema ---
  if (input.technical.openGraph === 0) {
    s.push("🟡 No Open Graph meta tags found. Add them for better social media sharing previews.");
  }

  if (input.technical.twitter === 0) {
    s.push("🟡 No Twitter Card meta tags found. Add them for rich link previews on X/Twitter.");
  }

  if (input.technical.schema.count === 0) {
    s.push("🟡 No structured data (Schema.org) found. Add JSON-LD schema for rich results in Google (stars, FAQs, breadcrumbs).");
  }

  // --- Content ---
  if (input.contentQuality.isThinContent) {
    s.push(`🟡 Thin content detected (${input.contentQuality.wordCount} words). Pages with fewer than 300 words often rank poorly. Aim for 800+ words for informational content.`);
  }

  if (input.contentQuality.textToHtmlRatio < 10) {
    s.push(`🟡 Very low text-to-HTML ratio (${input.contentQuality.textToHtmlRatio}%). This suggests excessive code vs. visible content.`);
  }

  if (s.length === 0) {
    s.push("✅ Excellent! No major SEO issues found. Keep up the great work!");
  }

  return s;
}

// =====================================================
// HELPERS
// =====================================================

function getGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function getHealth(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 60) return "Average";
  if (score >= 40) return "Poor";
  return "Critical";
}

function parseMetricToMs(value: string): number {
  if (!value || value === "N/A") return 0;
  // Handle "2.5 s", "250 ms", "0.1", etc.
  const cleaned = value.replace(/,/g, "").trim();
  if (cleaned.includes("s") && !cleaned.includes("ms")) {
    return parseFloat(cleaned) * 1000;
  }
  return parseFloat(cleaned) || 0;
}

// =====================================================
// ERROR FALLBACK
// =====================================================

function createErrorResult(url: string): SeoData {
  const emptyMetrics = {
    performance: 0,
    accessibility: 0,
    bestPractices: 0,
    seo: 0,
    fcp: "N/A",
    lcp: "N/A",
    cls: "N/A",
    tbt: "N/A",
    speedIndex: "N/A",
    tti: "N/A",
  };

  return {
    url,
    score: 0,
    grade: "F",
    health: "Critical",
    scoreBreakdown: {
      onPage: 0,
      technical: 0,
      performance: 0,
      imageSeo: 0,
      links: 0,
      social: 0,
    },
    performance: 0,
    accessibility: 0,
    bestPractices: 0,
    keywords: 0,
    backlinks: 0,
    issues: 1,
    title: "Website Not Reachable",
    titleLength: 0,
    metaDescription: "Unable to fetch website",
    metaDescriptionLength: 0,
    hasDuplicateMetaDesc: false,
    headings: {
      h1Count: 0, h2Count: 0, h3Count: 0,
      h4Count: 0, h5Count: 0, h6Count: 0,
      h1Texts: [], hasMultipleH1: false,
      hasEmptyHeadings: false, hasHierarchyGaps: false,
    },
    h1Count: 0, h2Count: 0, h3Count: 0,
    imageCount: 0, missingAlt: 0, oversizedImages: 0,
    imageSeo: {
      imageCount: 0, missingAlt: 0, emptyAlt: 0,
      lazyLoaded: 0, withoutLazyLoad: 0,
      modernFormat: 0, legacyFormat: 0,
      withDimensions: 0, withoutDimensions: 0,
      withSrcset: 0, hasPictureElements: 0,
      imageSeoScore: 0,
    },
    internalLinks: 0, externalLinks: 0,
    linkAnalysis: {
      internalLinks: 0, externalLinks: 0,
      nofollowLinks: 0, linksWithoutText: 0,
      brokenData: {
        internalLinks: 0, externalLinks: 0,
        brokenLinks: 0, broken: [],
      },
    },
    canonical: "Not Found", robots: "Not Found",
    viewport: "Not Found", language: "Not Found",
    favicon: "Not Found", ogTitle: "Not Found",
    twitterCard: "Not Found",
    robotsTxt: false, sitemap: false, ssl: false,
    responseTime: 0, pageSize: 0, wordCount: 0,
    contentQuality: {
      wordCount: 0, paragraphCount: 0,
      textToHtmlRatio: 0, isThinContent: true,
      hasKeywordInTitle: false, hasKeywordInH1: false,
      keywordDensity: 0, detectedKeyword: "",
    },
    technical: {
      robotsTxt: false, robotsTxtContent: "",
      sitemap: false, ssl: false, viewport: false,
      canonical: false, canonicalUrl: "",
      canonicalMatchesPage: false,
      robotsMeta: false, robotsMetaContent: "",
      isNoindex: false, favicon: false,
      language: "Not Found", charset: false,
      openGraph: 0, ogTags: {}, twitter: 0, twitterTags: {},
      hasMixedContent: false, inlineStyleCount: 0,
      iframeCount: 0, deprecatedTags: [],
      securityHeaders: {
        strictTransportSecurity: false,
        contentSecurityPolicy: false,
        xContentTypeOptions: false,
        xFrameOptions: false,
        xXssProtection: false,
        referrerPolicy: false,
        permissionsPolicy: false,
        score: 0,
      },
      schema: {
        hasJsonLd: false, hasMicrodata: false,
        hasRdfa: false, types: [], count: 0,
      },
    },
    pageSpeed: { mobile: emptyMetrics, desktop: emptyMetrics },
    brokenLinks: {
      internalLinks: 0, externalLinks: 0,
      brokenLinks: 0, broken: [],
    },
    suggestions: ["🔴 Website is unreachable or blocked. Check the URL and try again."],
  };
}