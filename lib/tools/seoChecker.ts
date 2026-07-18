import axios from "axios";
import * as cheerio from "cheerio";
import type { SeoCheckerResult, SeoCheck } from "@/types/tools";

// =====================================================
// Tool #1: SEO Checker — Quick On-Page Audit
// =====================================================

export async function runSeoChecker(url: string): Promise<SeoCheckerResult> {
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

  const checks: SeoCheck[] = [];

  // ─── Title ───────────────────────────────────────
  const title = $("title").text().trim();
  const titleLength = title.length;

  if (!title) {
    checks.push({ id: "title-missing", category: "meta", label: "Title Tag", status: "fail", value: "Missing", recommendation: "Add a title tag (30–60 characters)" });
  } else if (titleLength < 30) {
    checks.push({ id: "title-short", category: "meta", label: "Title Tag", status: "warning", value: `${titleLength} characters (too short)`, recommendation: "Aim for 30–60 characters" });
  } else if (titleLength > 60) {
    checks.push({ id: "title-long", category: "meta", label: "Title Tag", status: "warning", value: `${titleLength} characters (too long)`, recommendation: "Google truncates after ~60 characters" });
  } else {
    checks.push({ id: "title-ok", category: "meta", label: "Title Tag", status: "pass", value: `${titleLength} characters` });
  }

  // ─── Meta Description ───────────────────────────
  const descEl = $('meta[name="description"]');
  const description = descEl.first().attr("content")?.trim() || "";
  const descLength = description.length;

  if (!description) {
    checks.push({ id: "desc-missing", category: "meta", label: "Meta Description", status: "fail", value: "Missing", recommendation: "Add a meta description (120–155 characters)" });
  } else if (descLength < 120) {
    checks.push({ id: "desc-short", category: "meta", label: "Meta Description", status: "warning", value: `${descLength} characters (short)`, recommendation: "Aim for 120–155 characters" });
  } else if (descLength > 160) {
    checks.push({ id: "desc-long", category: "meta", label: "Meta Description", status: "warning", value: `${descLength} characters (long)`, recommendation: "Google truncates after ~160 characters" });
  } else {
    checks.push({ id: "desc-ok", category: "meta", label: "Meta Description", status: "pass", value: `${descLength} characters` });
  }

  if (descEl.length > 1) {
    checks.push({ id: "desc-duplicate", category: "meta", label: "Duplicate Meta Descriptions", status: "fail", value: `${descEl.length} found`, recommendation: "Use only one meta description" });
  }

  // ─── Canonical ──────────────────────────────────
  const canonical = $('link[rel="canonical"]').attr("href") || "";
  if (canonical) {
    checks.push({ id: "canonical-ok", category: "technical", label: "Canonical Tag", status: "pass", value: canonical.substring(0, 80) });
  } else {
    checks.push({ id: "canonical-missing", category: "technical", label: "Canonical Tag", status: "warning", value: "Missing", recommendation: "Add a canonical tag to avoid duplicate content" });
  }

  // ─── Viewport ───────────────────────────────────
  const viewport = $('meta[name="viewport"]').attr("content") || "";
  checks.push(viewport
    ? { id: "viewport-ok", category: "technical", label: "Viewport Meta", status: "pass", value: "Set" }
    : { id: "viewport-missing", category: "technical", label: "Viewport Meta", status: "fail", value: "Missing", recommendation: "Add viewport meta for mobile responsiveness" }
  );

  // ─── Language ───────────────────────────────────
  const language = $("html").attr("lang") || "";
  checks.push(language
    ? { id: "lang-ok", category: "technical", label: "Language Attribute", status: "pass", value: language }
    : { id: "lang-missing", category: "technical", label: "Language Attribute", status: "warning", value: "Missing", recommendation: "Add lang attribute to <html>" }
  );

  // ─── Charset ────────────────────────────────────
  const charset = $('meta[charset]').length > 0 || $('meta[http-equiv="Content-Type"]').length > 0;
  checks.push(charset
    ? { id: "charset-ok", category: "technical", label: "Charset Declaration", status: "pass", value: "UTF-8" }
    : { id: "charset-missing", category: "technical", label: "Charset Declaration", status: "warning", value: "Missing", recommendation: 'Add <meta charset="UTF-8">' }
  );

  // ─── Favicon ────────────────────────────────────
  const favicon = $('link[rel="icon"]').attr("href") || $('link[rel="shortcut icon"]').attr("href") || "";
  checks.push(favicon
    ? { id: "favicon-ok", category: "technical", label: "Favicon", status: "pass", value: "Found" }
    : { id: "favicon-missing", category: "technical", label: "Favicon", status: "warning", value: "Missing", recommendation: "Add a favicon for brand recognition" }
  );

  // ─── Robots Meta ────────────────────────────────
  const robotsMeta = $('meta[name="robots"]').attr("content") || "";
  const isNoindex = robotsMeta.toLowerCase().includes("noindex");
  if (isNoindex) {
    checks.push({ id: "noindex", category: "technical", label: "Robots Meta", status: "fail", value: "noindex detected!", recommendation: "Remove noindex if you want this page indexed" });
  } else {
    checks.push({ id: "robots-ok", category: "technical", label: "Robots Meta", status: "pass", value: robotsMeta || "Default (index, follow)" });
  }

  // ─── SSL ────────────────────────────────────────
  const isSSL = url.startsWith("https://");
  checks.push(isSSL
    ? { id: "ssl-ok", category: "technical", label: "SSL/HTTPS", status: "pass", value: "Secure" }
    : { id: "ssl-missing", category: "technical", label: "SSL/HTTPS", status: "fail", value: "Not Secure", recommendation: "Use HTTPS — it's a ranking factor" }
  );

  // ─── Headings ───────────────────────────────────
  const h1Texts: string[] = [];
  $("h1").each((_, el) => h1Texts.push($(el).text().trim()));
  const h1Count = $("h1").length;
  const h2Count = $("h2").length;
  const h3Count = $("h3").length;

  if (h1Count === 0) {
    checks.push({ id: "h1-missing", category: "headings", label: "H1 Heading", status: "fail", value: "Missing", recommendation: "Add exactly one H1 tag" });
  } else if (h1Count > 1) {
    checks.push({ id: "h1-multiple", category: "headings", label: "H1 Heading", status: "warning", value: `${h1Count} H1 tags found`, recommendation: "Use exactly one H1 per page" });
  } else {
    checks.push({ id: "h1-ok", category: "headings", label: "H1 Heading", status: "pass", value: h1Texts[0]?.substring(0, 60) || "Found" });
  }

  checks.push({ id: "h2-count", category: "headings", label: "H2 Headings", status: h2Count > 0 ? "pass" : "warning", value: `${h2Count} found`, recommendation: h2Count === 0 ? "Add H2 subheadings for structure" : undefined });

  const hasHierarchyGaps = (h1Count > 0 && $("h3").length > 0 && h2Count === 0);
  if (hasHierarchyGaps) {
    checks.push({ id: "heading-gap", category: "headings", label: "Heading Hierarchy", status: "warning", value: "Gaps detected (e.g. H1 → H3)", recommendation: "Use headings in proper order" });
  }

  // ─── Open Graph ─────────────────────────────────
  const ogTitle = $('meta[property="og:title"]').attr("content") || "";
  const ogDescription = $('meta[property="og:description"]').attr("content") || "";
  const ogImage = $('meta[property="og:image"]').attr("content") || "";
  const ogTagCount = $('meta[property^="og:"]').length;

  checks.push(ogTagCount > 0
    ? { id: "og-ok", category: "social", label: "Open Graph Tags", status: "pass", value: `${ogTagCount} tags found` }
    : { id: "og-missing", category: "social", label: "Open Graph Tags", status: "warning", value: "Missing", recommendation: "Add OG tags for social sharing" }
  );

  // ─── Twitter Cards ──────────────────────────────
  const twitterCard = $('meta[name="twitter:card"]').attr("content") || "";
  const twitterTagCount = $('meta[name^="twitter:"]').length;

  checks.push(twitterTagCount > 0
    ? { id: "twitter-ok", category: "social", label: "Twitter Card Tags", status: "pass", value: `${twitterTagCount} tags found` }
    : { id: "twitter-missing", category: "social", label: "Twitter Card Tags", status: "warning", value: "Missing", recommendation: "Add Twitter Card tags" }
  );

  // ─── Schema / Structured Data ───────────────────
  const jsonLdScripts = $('script[type="application/ld+json"]');
  const schemaTypes: string[] = [];
  jsonLdScripts.each((_, el) => {
    try {
      const json = JSON.parse($(el).html() || "{}");
      if (json["@type"]) schemaTypes.push(json["@type"]);
    } catch { /* ignore */ }
  });

  checks.push(jsonLdScripts.length > 0
    ? { id: "schema-ok", category: "schema", label: "Structured Data", status: "pass", value: `${jsonLdScripts.length} block(s): ${schemaTypes.join(", ") || "Found"}` }
    : { id: "schema-missing", category: "schema", label: "Structured Data", status: "warning", value: "Missing", recommendation: "Add JSON-LD schema for rich results" }
  );

  // ─── Content ────────────────────────────────────
  const bodyText = ($("main").length ? $("main") : $("body")).text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;
  const htmlLength = $.html().length;
  const textToHtmlRatio = htmlLength > 0 ? Math.round((bodyText.length / htmlLength) * 100 * 10) / 10 : 0;

  checks.push(wordCount >= 300
    ? { id: "content-ok", category: "content", label: "Word Count", status: "pass", value: `${wordCount} words` }
    : { id: "content-thin", category: "content", label: "Word Count", status: "warning", value: `${wordCount} words (thin)`, recommendation: "Aim for 800+ words for informational content" }
  );

  checks.push(textToHtmlRatio >= 10
    ? { id: "ratio-ok", category: "content", label: "Text-to-HTML Ratio", status: "pass", value: `${textToHtmlRatio}%` }
    : { id: "ratio-low", category: "content", label: "Text-to-HTML Ratio", status: "warning", value: `${textToHtmlRatio}% (low)`, recommendation: "Reduce code bloat; increase visible content" }
  );

  // ─── Images ─────────────────────────────────────
  const imgCount = $("img").length;
  let missingAlt = 0;
  $("img").each((_, el) => {
    if (!$(el).attr("alt") && $(el).attr("alt") !== "") missingAlt++;
  });

  if (imgCount > 0 && missingAlt > 0) {
    checks.push({ id: "img-alt", category: "content", label: "Image Alt Text", status: "warning", value: `${missingAlt}/${imgCount} images missing alt`, recommendation: "Add descriptive alt text for accessibility" });
  } else if (imgCount > 0) {
    checks.push({ id: "img-alt-ok", category: "content", label: "Image Alt Text", status: "pass", value: `All ${imgCount} images have alt text` });
  }

  // ─── Calculate Score ────────────────────────────
  const passed = checks.filter((c) => c.status === "pass").length;
  const warnings = checks.filter((c) => c.status === "warning").length;
  const failed = checks.filter((c) => c.status === "fail").length;
  const total = checks.length;
  const score = Math.round((passed / total) * 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";

  return {
    url,
    score,
    grade,
    checks,
    summary: { passed, warnings, failed },
    meta: {
      title,
      titleLength,
      description,
      descriptionLength: descLength,
      canonical,
      robots: robotsMeta || "index, follow",
      viewport: viewport || "Not Found",
      language: language || "Not Found",
      charset,
      favicon: !!favicon,
    },
    headings: {
      h1Count,
      h2Count,
      h3Count,
      h1Texts,
      hasMultipleH1: h1Count > 1,
      hasHierarchyGaps,
    },
    social: {
      ogTitle,
      ogDescription,
      ogImage,
      twitterCard,
      ogTagCount,
      twitterTagCount,
    },
    schema: {
      hasJsonLd: jsonLdScripts.length > 0,
      types: schemaTypes,
      count: jsonLdScripts.length,
    },
    content: {
      wordCount,
      textToHtmlRatio,
      isThinContent: wordCount < 300,
    },
  };
}
