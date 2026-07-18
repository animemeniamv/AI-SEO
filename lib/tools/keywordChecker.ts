import axios from "axios";
import * as cheerio from "cheerio";
import type { KeywordCheckerResult, KeywordPlacement, KeywordOccurrence } from "@/types/tools";

// =====================================================
// Tool #9: Keyword Checker — Density & Placement
// =====================================================

export async function runKeywordChecker(
  url: string,
  keyword: string
): Promise<KeywordCheckerResult> {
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
  const kwLower = keyword.toLowerCase();
  const kwRegex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");

  // ─── Title ──────────────────────────────────────
  const title = $("title").text().trim();
  const titleMatches = (title.toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;

  // ─── Meta Description ──────────────────────────
  const metaDesc = $('meta[name="description"]').first().attr("content")?.trim() || "";
  const metaMatches = (metaDesc.toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;

  // ─── URL ────────────────────────────────────────
  const urlMatches = (url.toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;

  // ─── Headings ───────────────────────────────────
  let h1Matches = 0;
  $("h1").each((_, el) => {
    h1Matches += ($(el).text().toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  });

  let h2Matches = 0;
  $("h2").each((_, el) => {
    h2Matches += ($(el).text().toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  });

  let h3Matches = 0;
  $("h3").each((_, el) => {
    h3Matches += ($(el).text().toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  });

  // ─── Body ───────────────────────────────────────
  const bodyText = ($("main").length ? $("main") : $("body"))
    .text()
    .replace(/\s+/g, " ")
    .trim();
  const words = bodyText.split(" ").filter((w) => w.length > 0);
  const wordCount = words.length;
  const bodyMatches = (bodyText.match(kwRegex) || []).length;

  // ─── First Paragraph ───────────────────────────
  const firstParagraph = $("p").first().text().trim();
  const firstParaMatches = (firstParagraph.toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;

  // ─── Alt Tags ───────────────────────────────────
  let altMatches = 0;
  $("img").each((_, el) => {
    const alt = $(el).attr("alt") || "";
    altMatches += (alt.toLowerCase().match(new RegExp(kwLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  });

  // ─── Calculate Density ──────────────────────────
  const keywordWords = keyword.split(" ").length;
  const totalOccurrences = bodyMatches;
  const density = wordCount > 0
    ? Math.round((totalOccurrences * keywordWords / wordCount) * 100 * 100) / 100
    : 0;

  // ─── Density Rating ─────────────────────────────
  let densityRating: KeywordCheckerResult["densityRating"] = "optimal";
  if (density < 0.5) densityRating = "low";
  else if (density > 3) densityRating = "stuffing";
  else if (density > 2.5) densityRating = "high";

  // ─── Placements ─────────────────────────────────
  const placements: KeywordPlacement[] = [
    { zone: "title", found: titleMatches > 0, count: titleMatches, label: "Title Tag" },
    { zone: "h1", found: h1Matches > 0, count: h1Matches, label: "H1 Heading" },
    { zone: "h2", found: h2Matches > 0, count: h2Matches, label: "H2 Headings" },
    { zone: "h3", found: h3Matches > 0, count: h3Matches, label: "H3 Headings" },
    { zone: "meta-description", found: metaMatches > 0, count: metaMatches, label: "Meta Description" },
    { zone: "url", found: urlMatches > 0, count: urlMatches, label: "URL" },
    { zone: "first-paragraph", found: firstParaMatches > 0, count: firstParaMatches, label: "First Paragraph" },
    { zone: "body", found: bodyMatches > 0, count: bodyMatches, label: "Body Content" },
    { zone: "alt-tags", found: altMatches > 0, count: altMatches, label: "Image Alt Tags" },
  ];

  // ─── Occurrences (context snippets) ─────────────
  const occurrences: KeywordOccurrence[] = [];
  let matchResult;
  const bodyRegex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  let matchCount = 0;
  while ((matchResult = bodyRegex.exec(bodyText)) !== null && matchCount < 10) {
    const pos = matchResult.index;
    const start = Math.max(0, pos - 60);
    const end = Math.min(bodyText.length, pos + keyword.length + 60);
    occurrences.push({
      context: (start > 0 ? "..." : "") + bodyText.substring(start, end) + (end < bodyText.length ? "..." : ""),
      zone: "body",
      position: pos,
    });
    matchCount++;
  }

  // ─── Prominence Score ───────────────────────────
  let prominenceScore = 0;
  if (titleMatches > 0) prominenceScore += 25;
  if (h1Matches > 0) prominenceScore += 20;
  if (metaMatches > 0) prominenceScore += 15;
  if (urlMatches > 0) prominenceScore += 10;
  if (firstParaMatches > 0) prominenceScore += 10;
  if (h2Matches > 0) prominenceScore += 8;
  if (altMatches > 0) prominenceScore += 7;
  if (bodyMatches > 0) prominenceScore += 5;

  // ─── Suggestions ────────────────────────────────
  const suggestions: string[] = [];
  if (titleMatches === 0) suggestions.push(`Add "${keyword}" to your title tag for better relevance signals.`);
  if (h1Matches === 0) suggestions.push(`Include "${keyword}" in your H1 heading.`);
  if (metaMatches === 0) suggestions.push(`Use "${keyword}" in your meta description to improve CTR.`);
  if (urlMatches === 0) suggestions.push(`Consider including the keyword in your URL slug.`);
  if (firstParaMatches === 0) suggestions.push(`Mention "${keyword}" in the first paragraph for prominence.`);
  if (densityRating === "low") suggestions.push(`Keyword density (${density}%) is low. Aim for 1-2% for optimal SEO.`);
  if (densityRating === "high" || densityRating === "stuffing") suggestions.push(`Keyword density (${density}%) is too high. Reduce usage to avoid over-optimization penalties.`);
  if (altMatches === 0 && $("img").length > 0) suggestions.push(`Add "${keyword}" to relevant image alt attributes.`);
  if (suggestions.length === 0) suggestions.push("Great job! Your keyword placement is well-optimized.");

  return {
    url,
    keyword,
    density,
    totalOccurrences,
    wordCount,
    prominenceScore,
    placements,
    occurrences,
    densityRating,
    suggestions,
  };
}
