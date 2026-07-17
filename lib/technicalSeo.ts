import axios from "axios";
import type { CheerioAPI } from "cheerio";
import type {
  TechnicalSeoData,
  SecurityHeaders,
  SchemaMarkup,
} from "@/types/seo";

// =====================================================
// Technical SEO Analyzer
// Accepts pre-loaded cheerio $ — no duplicate fetch
// =====================================================

export async function analyzeTechnicalSeo(
  $: CheerioAPI,
  url: string,
  responseHeaders: Record<string, string>
): Promise<TechnicalSeoData> {
  const hostname = new URL(url).origin;

  // -------------------------------------------------
  // 1. Remote file checks (robots.txt + sitemap.xml)
  // -------------------------------------------------
  const [robotsResult, sitemapResult] = await Promise.allSettled([
    fetchTextFile(`${hostname}/robots.txt`),
    checkExists(`${hostname}/sitemap.xml`),
  ]);

  const robotsTxtContent =
    robotsResult.status === "fulfilled" ? robotsResult.value : "";
  const hasRobotsTxt = robotsTxtContent.length > 0;
  const hasSitemap =
    sitemapResult.status === "fulfilled" ? sitemapResult.value : false;

  // -------------------------------------------------
  // 2. Meta tags from HTML
  // -------------------------------------------------
  const canonicalHref = $('link[rel="canonical"]').attr("href") || "";
  const hasCanonical = canonicalHref.length > 0;

  // Check if canonical matches the actual page URL
  let canonicalMatchesPage = false;
  if (hasCanonical) {
    try {
      const canonicalNormalized = new URL(canonicalHref, url).href.replace(
        /\/$/,
        ""
      );
      const pageNormalized = url.replace(/\/$/, "");
      canonicalMatchesPage = canonicalNormalized === pageNormalized;
    } catch {
      canonicalMatchesPage = false;
    }
  }

  const robotsMetaContent =
    $('meta[name="robots"]').attr("content") || "";
  const hasRobotsMeta = robotsMetaContent.length > 0;
  const isNoindex = robotsMetaContent.toLowerCase().includes("noindex");

  const hasViewport = $('meta[name="viewport"]').length > 0;
  const hasFavicon =
    $('link[rel="icon"]').length > 0 ||
    $('link[rel="shortcut icon"]').length > 0 ||
    $('link[rel="apple-touch-icon"]').length > 0;
  const language = $("html").attr("lang") || "Not Found";
  const hasCharset =
    $("meta[charset]").length > 0 ||
    $('meta[http-equiv="Content-Type"]').length > 0;

  // -------------------------------------------------
  // 3. Open Graph tags
  // -------------------------------------------------
  const ogTags: Record<string, string> = {};
  $('meta[property^="og:"]').each((_, el) => {
    const prop = $(el).attr("property") || "";
    const content = $(el).attr("content") || "";
    if (prop) ogTags[prop] = content;
  });

  // -------------------------------------------------
  // 4. Twitter Card tags
  // -------------------------------------------------
  const twitterTags: Record<string, string> = {};
  $('meta[name^="twitter:"]').each((_, el) => {
    const name = $(el).attr("name") || "";
    const content = $(el).attr("content") || "";
    if (name) twitterTags[name] = content;
  });

  // -------------------------------------------------
  // 5. Mixed content detection (http:// resources on https:// page)
  // -------------------------------------------------
  let hasMixedContent = false;
  if (url.startsWith("https")) {
    const resourceSelectors = [
      'script[src^="http://"]',
      'link[href^="http://"]',
      'img[src^="http://"]',
      'iframe[src^="http://"]',
    ];
    hasMixedContent = resourceSelectors.some(
      (sel) => $(sel).length > 0
    );
  }

  // -------------------------------------------------
  // 6. Code quality checks
  // -------------------------------------------------
  const inlineStyleCount = $("[style]").length;
  const iframeCount = $("iframe").length;

  const deprecatedTagList = [
    "font",
    "center",
    "marquee",
    "blink",
    "strike",
    "big",
    "tt",
  ];
  const deprecatedTags: string[] = [];
  for (const tag of deprecatedTagList) {
    if ($(tag).length > 0) {
      deprecatedTags.push(`<${tag}> (${$(tag).length})`);
    }
  }

  // -------------------------------------------------
  // 7. Security Headers
  // -------------------------------------------------
  const securityHeaders = analyzeSecurityHeaders(responseHeaders);

  // -------------------------------------------------
  // 8. Schema / Structured Data
  // -------------------------------------------------
  const schema = analyzeSchema($);

  return {
    robotsTxt: hasRobotsTxt,
    robotsTxtContent,
    sitemap: hasSitemap,
    ssl: url.startsWith("https"),
    viewport: hasViewport,
    canonical: hasCanonical,
    canonicalUrl: canonicalHref,
    canonicalMatchesPage,
    robotsMeta: hasRobotsMeta,
    robotsMetaContent,
    isNoindex,
    favicon: hasFavicon,
    language,
    charset: hasCharset,
    openGraph: Object.keys(ogTags).length,
    ogTags,
    twitter: Object.keys(twitterTags).length,
    twitterTags,
    hasMixedContent,
    inlineStyleCount,
    iframeCount,
    deprecatedTags,
    securityHeaders,
    schema,
  };
}

// =====================================================
// Security Headers Analyzer
// =====================================================

function analyzeSecurityHeaders(
  headers: Record<string, string>
): SecurityHeaders {
  // Normalize header keys to lowercase for reliable lookup
  const h: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    h[key.toLowerCase()] = value;
  }

  const checks = {
    strictTransportSecurity: "strict-transport-security" in h,
    contentSecurityPolicy: "content-security-policy" in h,
    xContentTypeOptions: "x-content-type-options" in h,
    xFrameOptions: "x-frame-options" in h,
    xXssProtection: "x-xss-protection" in h,
    referrerPolicy: "referrer-policy" in h,
    permissionsPolicy:
      "permissions-policy" in h || "feature-policy" in h,
  };

  const score = Object.values(checks).filter(Boolean).length;

  return { ...checks, score };
}

// =====================================================
// Schema / Structured Data Analyzer
// =====================================================

function analyzeSchema($: CheerioAPI): SchemaMarkup {
  const types: string[] = [];

  // 1. JSON-LD
  let hasJsonLd = false;
  $('script[type="application/ld+json"]').each((_, el) => {
    hasJsonLd = true;
    try {
      const content = $(el).html();
      if (content) {
        const parsed = JSON.parse(content);
        extractSchemaTypes(parsed, types);
      }
    } catch {
      // Invalid JSON-LD — still counts as present
    }
  });

  // 2. Microdata
  const hasMicrodata = $("[itemscope]").length > 0;
  if (hasMicrodata) {
    $("[itemtype]").each((_, el) => {
      const itemType = $(el).attr("itemtype") || "";
      const typeName = itemType.split("/").pop();
      if (typeName && !types.includes(typeName)) {
        types.push(typeName);
      }
    });
  }

  // 3. RDFa
  const hasRdfa = $("[typeof]").length > 0;
  if (hasRdfa) {
    $("[typeof]").each((_, el) => {
      const rdfa = $(el).attr("typeof") || "";
      if (rdfa && !types.includes(rdfa)) {
        types.push(rdfa);
      }
    });
  }

  return {
    hasJsonLd,
    hasMicrodata,
    hasRdfa,
    types: [...new Set(types)],
    count:
      $('script[type="application/ld+json"]').length +
      $("[itemscope]").length +
      $("[typeof]").length,
  };
}

function extractSchemaTypes(
  obj: unknown,
  types: string[]
): void {
  if (Array.isArray(obj)) {
    obj.forEach((item) => extractSchemaTypes(item, types));
  } else if (obj && typeof obj === "object") {
    const record = obj as Record<string, unknown>;
    if (typeof record["@type"] === "string") {
      if (!types.includes(record["@type"])) {
        types.push(record["@type"]);
      }
    } else if (Array.isArray(record["@type"])) {
      for (const t of record["@type"]) {
        if (typeof t === "string" && !types.includes(t)) {
          types.push(t);
        }
      }
    }
    // Recurse into nested objects (e.g. @graph)
    for (const value of Object.values(record)) {
      if (typeof value === "object" && value !== null) {
        extractSchemaTypes(value, types);
      }
    }
  }
}

// =====================================================
// Helpers
// =====================================================

async function fetchTextFile(url: string): Promise<string> {
  try {
    const res = await axios.get(url, {
      timeout: 5000,
      responseType: "text",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AI-SEO-OS/1.0; +https://ai-seo-os.com)",
      },
    });
    if (res.status === 200 && typeof res.data === "string") {
      return res.data;
    }
    return "";
  } catch {
    return "";
  }
}

async function checkExists(url: string): Promise<boolean> {
  try {
    const res = await axios.head(url, { timeout: 5000 });
    return res.status === 200;
  } catch {
    // Some servers block HEAD, try GET
    try {
      const res = await axios.get(url, {
        timeout: 5000,
        maxRedirects: 3,
      });
      return res.status === 200;
    } catch {
      return false;
    }
  }
}