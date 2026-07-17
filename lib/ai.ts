import OpenAI from "openai";
import type { SeoData } from "@/types/seo";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// AI SEO Suggestions — Structured Prompt
// =====================================================

export async function getSeoSuggestions(seoData: SeoData) {
  // Build a clean, structured summary instead of dumping raw JSON
  const summary = buildStructuredSummary(seoData);

  const systemPrompt = `You are a world-class SEO consultant with 15+ years of experience. You provide actionable, specific, and prioritized SEO recommendations.

Rules:
- Be specific — reference exact numbers, elements, and metrics from the data
- Prioritize by SEO impact (highest impact first)
- Include code examples where relevant (HTML meta tags, schema markup, etc.)
- Mention competitor strategy based on the detected niche
- Use markdown formatting with headers, bullet points, and bold text
- Be concise but thorough — every recommendation should be actionable`;

  const userPrompt = `Analyze this website's SEO data and provide expert recommendations:

${summary}

Provide your analysis in this exact format:

## 📊 Executive Summary
(2-3 sentences summarizing the overall SEO health and the single most important action to take)

## 🔴 Critical Issues (Fix Immediately)
(Ranked by SEO impact. Include specific details and code fixes)

## ⚡ Quick Wins (High ROI, Easy to Implement)
(Changes that take < 30 minutes but significantly improve SEO)

## 📝 Content Recommendations
(Based on word count, headings, keyword usage, and content structure)

## 🔧 Technical Action Items
(Specific technical fixes with code examples where applicable)

## 🎯 Optimized Title Tag
(Provide an optimized title under 60 characters, keyword-rich)

## 🎯 Optimized Meta Description
(Provide an optimized description, 120-155 characters, with a call-to-action)

## 🏆 Competitive Strategy
(Based on the detected niche, suggest what to target for ranking)`;

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.6,
      max_tokens: 3000,
    });

    return response.choices[0].message.content || "";
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("OpenRouter Error:", message);
    throw new Error(message);
  }
}

// =====================================================
// Build Structured Summary (no raw JSON dump)
// =====================================================

function buildStructuredSummary(data: SeoData): string {
  const sections: string[] = [];

  // --- Overview ---
  sections.push(`## Website: ${data.url || "Unknown"}
- **SEO Score:** ${data.score}/100 (Grade: ${data.grade}, Health: ${data.health})
- **Score Breakdown:** On-Page: ${data.scoreBreakdown.onPage}/30 | Technical: ${data.scoreBreakdown.technical}/25 | Performance: ${data.scoreBreakdown.performance}/20 | Images: ${data.scoreBreakdown.imageSeo}/10 | Links: ${data.scoreBreakdown.links}/10 | Social: ${data.scoreBreakdown.social}/5`);

  // --- On-Page ---
  sections.push(`## On-Page SEO
- **Title:** "${data.title}" (${data.titleLength} chars)
- **Meta Description:** "${truncate(data.metaDescription, 100)}" (${data.metaDescriptionLength} chars)
- **Duplicate Meta Descriptions:** ${data.hasDuplicateMetaDesc ? "YES ⚠️" : "No"}
- **H1 Tags:** ${data.headings.h1Count} ${data.headings.hasMultipleH1 ? "(⚠️ multiple H1s)" : ""}${data.headings.h1Texts.length ? ` — "${truncate(data.headings.h1Texts[0], 60)}"` : ""}
- **H2 Tags:** ${data.headings.h2Count} | H3: ${data.headings.h3Count}
- **Heading Hierarchy Gaps:** ${data.headings.hasHierarchyGaps ? "YES ⚠️" : "No"}
- **Empty Headings:** ${data.headings.hasEmptyHeadings ? "YES ⚠️" : "No"}`);

  // --- Content ---
  sections.push(`## Content Quality
- **Word Count:** ${data.contentQuality.wordCount} ${data.contentQuality.isThinContent ? "(⚠️ thin content)" : ""}
- **Paragraphs:** ${data.contentQuality.paragraphCount}
- **Text-to-HTML Ratio:** ${data.contentQuality.textToHtmlRatio}%
- **Detected Keyword:** "${data.contentQuality.detectedKeyword}"
- **Keyword in Title:** ${data.contentQuality.hasKeywordInTitle ? "Yes ✅" : "No ❌"}
- **Keyword in H1:** ${data.contentQuality.hasKeywordInH1 ? "Yes ✅" : "No ❌"}
- **Keyword Density:** ${data.contentQuality.keywordDensity}%`);

  // --- Technical ---
  sections.push(`## Technical SEO
- **SSL:** ${data.technical.ssl ? "Yes ✅" : "No ❌"}
- **robots.txt:** ${data.technical.robotsTxt ? "Found ✅" : "Missing ❌"}
- **sitemap.xml:** ${data.technical.sitemap ? "Found ✅" : "Missing ❌"}
- **Canonical:** ${data.technical.canonical ? `Found ✅ (matches page: ${data.technical.canonicalMatchesPage ? "Yes" : "No ⚠️"})` : "Missing ❌"}
- **Noindex:** ${data.technical.isNoindex ? "YES ⚠️ PAGE WILL NOT BE INDEXED" : "No (good)"}
- **Viewport:** ${data.technical.viewport ? "Set ✅" : "Missing ❌"}
- **Charset:** ${data.technical.charset ? "Set ✅" : "Missing ❌"}
- **Language:** ${data.technical.language}
- **Mixed Content:** ${data.technical.hasMixedContent ? "YES ⚠️" : "No ✅"}
- **Deprecated Tags:** ${data.technical.deprecatedTags.length > 0 ? data.technical.deprecatedTags.join(", ") : "None ✅"}
- **Inline Styles:** ${data.technical.inlineStyleCount}
- **iFrames:** ${data.technical.iframeCount}`);

  // --- Security ---
  sections.push(`## Security Headers (${data.technical.securityHeaders.score}/7)
- HSTS: ${data.technical.securityHeaders.strictTransportSecurity ? "✅" : "❌"}
- CSP: ${data.technical.securityHeaders.contentSecurityPolicy ? "✅" : "❌"}
- X-Content-Type: ${data.technical.securityHeaders.xContentTypeOptions ? "✅" : "❌"}
- X-Frame-Options: ${data.technical.securityHeaders.xFrameOptions ? "✅" : "❌"}
- Referrer-Policy: ${data.technical.securityHeaders.referrerPolicy ? "✅" : "❌"}
- Permissions-Policy: ${data.technical.securityHeaders.permissionsPolicy ? "✅" : "❌"}`);

  // --- Schema ---
  sections.push(`## Structured Data
- **JSON-LD:** ${data.technical.schema.hasJsonLd ? "Yes ✅" : "No ❌"}
- **Microdata:** ${data.technical.schema.hasMicrodata ? "Yes" : "No"}
- **Schema Types Found:** ${data.technical.schema.types.length > 0 ? data.technical.schema.types.join(", ") : "None"}
- **Total Schema Blocks:** ${data.technical.schema.count}`);

  // --- Performance ---
  sections.push(`## Performance
- **Mobile Performance:** ${data.pageSpeed.mobile.performance}/100
- **Desktop Performance:** ${data.pageSpeed.desktop.performance}/100
- **Mobile Accessibility:** ${data.pageSpeed.mobile.accessibility}/100
- **Core Web Vitals:** LCP: ${data.pageSpeed.mobile.lcp} | CLS: ${data.pageSpeed.mobile.cls} | TBT: ${data.pageSpeed.mobile.tbt}
- **FCP:** ${data.pageSpeed.mobile.fcp} | Speed Index: ${data.pageSpeed.mobile.speedIndex}
- **Server Response:** ${data.responseTime}ms
- **Page Size:** ${formatBytes(data.pageSize || 0)}`);

  // --- Images ---
  sections.push(`## Image SEO (Score: ${data.imageSeo.imageSeoScore}/100)
- **Total Images:** ${data.imageSeo.imageCount}
- **Missing Alt:** ${data.imageSeo.missingAlt} | Empty Alt: ${data.imageSeo.emptyAlt}
- **Lazy Loaded:** ${data.imageSeo.lazyLoaded}/${data.imageSeo.imageCount}
- **Modern Format (WebP/AVIF):** ${data.imageSeo.modernFormat} | Legacy: ${data.imageSeo.legacyFormat}
- **With Dimensions:** ${data.imageSeo.withDimensions}/${data.imageSeo.imageCount}
- **With srcset:** ${data.imageSeo.withSrcset}
- **<picture> Elements:** ${data.imageSeo.hasPictureElements}`);

  // --- Links ---
  sections.push(`## Links
- **Internal Links:** ${data.linkAnalysis.internalLinks}
- **External Links:** ${data.linkAnalysis.externalLinks}
- **Nofollow Links:** ${data.linkAnalysis.nofollowLinks}
- **Links Without Anchor Text:** ${data.linkAnalysis.linksWithoutText}
- **Broken Links:** ${data.linkAnalysis.brokenData.brokenLinks}${
    data.linkAnalysis.brokenData.broken.length > 0
      ? "\n" +
        data.linkAnalysis.brokenData.broken
          .slice(0, 10) // Limit to 10 in prompt
          .map((b) => `  - ${b.url} (${b.statusCode || "timeout"})`)
          .join("\n")
      : ""
  }`);

  // --- Open Graph ---
  if (data.technical.openGraph > 0) {
    const ogEntries = Object.entries(data.technical.ogTags)
      .slice(0, 5)
      .map(([k, v]) => `  - ${k}: "${truncate(v, 60)}"`)
      .join("\n");
    sections.push(`## Open Graph Tags (${data.technical.openGraph} found)\n${ogEntries}`);
  } else {
    sections.push("## Open Graph Tags\nNone found ❌");
  }

  // --- Rule-based Suggestions Already Identified ---
  if (data.suggestions.length > 0) {
    sections.push(
      `## Auto-Detected Issues (${data.suggestions.length})\n${data.suggestions.map((s) => `- ${s}`).join("\n")}`
    );
  }

  return sections.join("\n\n");
}

// =====================================================
// Helpers
// =====================================================

function truncate(str: string, max: number): string {
  if (!str) return "";
  return str.length > max ? str.slice(0, max) + "…" : str;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}