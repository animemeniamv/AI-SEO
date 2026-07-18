import axios from "axios";
import * as cheerio from "cheerio";
import type { SeoCompareResult, SeoCompareEntry, CompareCategory, CompareMetric } from "@/types/tools";

// =====================================================
// Tool #8: SEO Compare — Side-by-Side Analysis
// =====================================================

export async function runSeoCompare(
  url1: string,
  url2: string
): Promise<SeoCompareResult> {
  const [entry1, entry2] = await Promise.all([
    analyzeForCompare(url1),
    analyzeForCompare(url2),
  ]);

  const categories = buildComparison(entry1, entry2);

  // Determine winner
  const entry1Wins = categories.reduce(
    (sum, cat) => sum + cat.metrics.filter((m) => m.winner === 1).length,
    0
  );
  const entry2Wins = categories.reduce(
    (sum, cat) => sum + cat.metrics.filter((m) => m.winner === 2).length,
    0
  );

  return {
    url1: entry1,
    url2: entry2,
    winner: entry1Wins > entry2Wins ? url1 : entry2Wins > entry1Wins ? url2 : "Tie",
    categories,
  };
}

async function analyzeForCompare(url: string): Promise<SeoCompareEntry> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
      },
      timeout: 20000,
      maxRedirects: 5,
    });

    const html: string = response.data;
    const $ = cheerio.load(html);

    const title = $("title").text().trim();
    const description = $('meta[name="description"]').first().attr("content")?.trim() || "";
    const bodyText = ($("main").length ? $("main") : $("body")).text().replace(/\s+/g, " ").trim();
    const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;
    const htmlLength = $.html().length;
    const textToHtmlRatio = htmlLength > 0 ? Math.round((bodyText.length / htmlLength) * 100 * 10) / 10 : 0;

    const hasCanonical = $('link[rel="canonical"]').length > 0;
    const hasViewport = $('meta[name="viewport"]').length > 0;
    const hasSsl = url.startsWith("https://");
    const ogTagCount = $('meta[property^="og:"]').length;
    const schemaCount = $('script[type="application/ld+json"]').length;

    // Check robots.txt and sitemap
    const parsedUrl = new URL(url);
    const origin = parsedUrl.origin;
    let hasRobotsTxt = false;
    let hasSitemap = false;

    try {
      const robotsResp = await axios.get(`${origin}/robots.txt`, { timeout: 5000, validateStatus: (s) => s < 400 });
      hasRobotsTxt = robotsResp.status === 200;
      hasSitemap = robotsResp.data?.includes("Sitemap:") ?? false;
    } catch { /* skip */ }

    if (!hasSitemap) {
      try {
        await axios.get(`${origin}/sitemap.xml`, { timeout: 5000, validateStatus: (s) => s < 400 });
        hasSitemap = true;
      } catch { /* skip */ }
    }

    const internalLinks = $("a[href]").filter((_, el) => {
      const href = $(el).attr("href") || "";
      return href.startsWith("/") || href.startsWith(origin);
    }).length;

    const externalLinks = $("a[href]").filter((_, el) => {
      const href = $(el).attr("href") || "";
      return href.startsWith("http") && !href.startsWith(origin);
    }).length;

    const imageCount = $("img").length;
    let missingAltImages = 0;
    $("img").each((_, el) => {
      if (!$(el).attr("alt") && $(el).attr("alt") !== "") missingAltImages++;
    });

    // Calculate score
    let score = 50;
    if (title.length >= 30 && title.length <= 60) score += 8;
    else if (title) score += 3;
    if (description.length >= 120 && description.length <= 155) score += 8;
    else if (description) score += 3;
    if ($("h1").length === 1) score += 5;
    if (hasCanonical) score += 4;
    if (hasViewport) score += 4;
    if (hasSsl) score += 5;
    if (hasRobotsTxt) score += 3;
    if (hasSitemap) score += 3;
    if (ogTagCount > 0) score += 3;
    if (schemaCount > 0) score += 3;
    if (wordCount >= 300) score += 4;
    score = Math.min(100, score);

    return {
      url,
      title,
      titleLength: title.length,
      description,
      descriptionLength: description.length,
      h1Count: $("h1").length,
      h2Count: $("h2").length,
      wordCount,
      textToHtmlRatio,
      hasCanonical,
      hasRobotsTxt,
      hasSitemap,
      hasSsl,
      hasViewport,
      ogTagCount,
      schemaCount,
      internalLinks,
      externalLinks,
      imageCount,
      missingAltImages,
      score,
    };
  } catch {
    return {
      url,
      title: "Error fetching",
      titleLength: 0,
      description: "",
      descriptionLength: 0,
      h1Count: 0,
      h2Count: 0,
      wordCount: 0,
      textToHtmlRatio: 0,
      hasCanonical: false,
      hasRobotsTxt: false,
      hasSitemap: false,
      hasSsl: false,
      hasViewport: false,
      ogTagCount: 0,
      schemaCount: 0,
      internalLinks: 0,
      externalLinks: 0,
      imageCount: 0,
      missingAltImages: 0,
      score: 0,
    };
  }
}

function buildComparison(e1: SeoCompareEntry, e2: SeoCompareEntry): CompareCategory[] {
  function metric(label: string, v1: string | number, v2: string | number, higherBetter = true): CompareMetric {
    const n1 = typeof v1 === "number" ? v1 : 0;
    const n2 = typeof v2 === "number" ? v2 : 0;
    let winner: 0 | 1 | 2 = 0;
    if (typeof v1 === "number" && typeof v2 === "number") {
      if (higherBetter) winner = n1 > n2 ? 1 : n2 > n1 ? 2 : 0;
      else winner = n1 < n2 ? 1 : n2 < n1 ? 2 : 0;
    }
    return { label, value1: v1, value2: v2, winner };
  }

  function boolMetric(label: string, v1: boolean, v2: boolean): CompareMetric {
    return {
      label,
      value1: v1 ? "Yes ✅" : "No ❌",
      value2: v2 ? "Yes ✅" : "No ❌",
      winner: v1 && !v2 ? 1 : !v1 && v2 ? 2 : 0,
    };
  }

  return [
    {
      name: "Overall",
      metrics: [
        metric("SEO Score", e1.score, e2.score),
      ],
    },
    {
      name: "On-Page SEO",
      metrics: [
        metric("Title Length", e1.titleLength, e2.titleLength, false),
        metric("Description Length", e1.descriptionLength, e2.descriptionLength),
        metric("H1 Tags", e1.h1Count, e2.h1Count),
        metric("H2 Tags", e1.h2Count, e2.h2Count),
        metric("Word Count", e1.wordCount, e2.wordCount),
        metric("Text-to-HTML Ratio", e1.textToHtmlRatio, e2.textToHtmlRatio),
      ],
    },
    {
      name: "Technical",
      metrics: [
        boolMetric("SSL/HTTPS", e1.hasSsl, e2.hasSsl),
        boolMetric("Canonical Tag", e1.hasCanonical, e2.hasCanonical),
        boolMetric("Viewport Meta", e1.hasViewport, e2.hasViewport),
        boolMetric("robots.txt", e1.hasRobotsTxt, e2.hasRobotsTxt),
        boolMetric("Sitemap", e1.hasSitemap, e2.hasSitemap),
      ],
    },
    {
      name: "Content & Media",
      metrics: [
        metric("Images", e1.imageCount, e2.imageCount),
        metric("Missing Alt Text", e1.missingAltImages, e2.missingAltImages, false),
        metric("Internal Links", e1.internalLinks, e2.internalLinks),
        metric("External Links", e1.externalLinks, e2.externalLinks),
      ],
    },
    {
      name: "Social & Schema",
      metrics: [
        metric("Open Graph Tags", e1.ogTagCount, e2.ogTagCount),
        metric("Schema Blocks", e1.schemaCount, e2.schemaCount),
      ],
    },
  ];
}
