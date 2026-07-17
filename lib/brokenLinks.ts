import axios from "axios";
import type { CheerioAPI } from "cheerio";
import type {
  BrokenLinksData,
  BrokenLinkDetail,
  LinkAnalysis,
} from "@/types/seo";

const BATCH_SIZE = 10; // Max concurrent link checks
const LINK_TIMEOUT = 5000;
const MAX_LINKS_TO_CHECK = 100; // Don't check more than 100 unique links

// =====================================================
// Link Analyzer
// Accepts pre-loaded cheerio $ — no duplicate fetch
// =====================================================

export async function analyzeLinks(
  $: CheerioAPI,
  url: string
): Promise<LinkAnalysis> {
  const hostname = new URL(url).hostname;
  const links = $("a");

  let internalLinks = 0;
  let externalLinks = 0;
  let nofollowLinks = 0;
  let linksWithoutText = 0;

  const uniqueUrls = new Map<
    string,
    { type: "internal" | "external" }
  >();

  links.each((_, element) => {
    const el = $(element);
    const href = el.attr("href") || "";
    const rel = (el.attr("rel") || "").toLowerCase();
    const anchorText = el.text().trim();

    // Skip non-navigable links
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:") ||
      href.startsWith("data:")
    ) {
      return;
    }

    // Check nofollow
    if (rel.includes("nofollow")) {
      nofollowLinks++;
    }

    // Check empty anchor text (bad for SEO)
    if (!anchorText && !el.find("img").length) {
      linksWithoutText++;
    }

    try {
      const absolute = new URL(href, url).href;

      if (absolute.includes(hostname)) {
        internalLinks++;
        if (!uniqueUrls.has(absolute)) {
          uniqueUrls.set(absolute, { type: "internal" });
        }
      } else if (
        absolute.startsWith("http://") ||
        absolute.startsWith("https://")
      ) {
        externalLinks++;
        if (!uniqueUrls.has(absolute)) {
          uniqueUrls.set(absolute, { type: "external" });
        }
      }
    } catch {
      // Invalid URL — skip
    }
  });

  // -------------------------------------------------
  // Check for broken links with concurrency limit
  // -------------------------------------------------
  const urlsToCheck = Array.from(uniqueUrls.entries()).slice(
    0,
    MAX_LINKS_TO_CHECK
  );
  const broken: BrokenLinkDetail[] = [];

  // Process in batches to avoid overwhelming servers
  for (let i = 0; i < urlsToCheck.length; i += BATCH_SIZE) {
    const batch = urlsToCheck.slice(i, i + BATCH_SIZE);

    const results = await Promise.allSettled(
      batch.map(async ([linkUrl, meta]) => {
        const statusCode = await checkLink(linkUrl);
        if (statusCode >= 400) {
          broken.push({
            url: linkUrl,
            statusCode,
            type: meta.type,
          });
        }
      })
    );

    // Log any unexpected rejections
    results.forEach((r) => {
      if (r.status === "rejected") {
        console.error("Link check error:", r.reason);
      }
    });
  }

  return {
    internalLinks,
    externalLinks,
    nofollowLinks,
    linksWithoutText,
    brokenData: {
      internalLinks,
      externalLinks,
      brokenLinks: broken.length,
      broken,
    },
  };
}

// =====================================================
// Check a single link — HEAD first, GET fallback
// =====================================================

async function checkLink(url: string): Promise<number> {
  try {
    // Try HEAD first (lighter)
    const headRes = await axios.head(url, {
      timeout: LINK_TIMEOUT,
      maxRedirects: 5,
      validateStatus: () => true,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AI-SEO-OS/1.0; +https://ai-seo-os.com)",
      },
    });

    // Some servers return 405 for HEAD — that's not a broken link
    if (headRes.status === 405) {
      const getRes = await axios.get(url, {
        timeout: LINK_TIMEOUT,
        maxRedirects: 5,
        validateStatus: () => true,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; AI-SEO-OS/1.0; +https://ai-seo-os.com)",
        },
      });
      return getRes.status;
    }

    return headRes.status;
  } catch {
    // Network error, timeout, DNS failure = treat as broken
    return 0;
  }
}

// =====================================================
// Legacy export for backward compatibility
// =====================================================

export async function getBrokenLinks(
  url: string
): Promise<BrokenLinksData> {
  // This is kept for any existing code that calls it directly.
  // The new flow passes $ through analyzeLinks() instead.
  const cheerio = await import("cheerio");
  const axios2 = (await import("axios")).default;

  try {
    const response = await axios2.get(url, {
      timeout: 15000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    const $ = cheerio.load(response.data);
    const result = await analyzeLinks($, url);
    return result.brokenData;
  } catch {
    return {
      internalLinks: 0,
      externalLinks: 0,
      brokenLinks: 0,
      broken: [],
    };
  }
}