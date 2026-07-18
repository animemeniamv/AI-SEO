import OpenAI from "openai";
import axios from "axios";
import * as cheerio from "cheerio";
import type { RankingCheckerResult } from "@/types/tools";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// Tool #2: Ranking Checker — AI-Powered Position Estimate
// =====================================================

export async function runRankingChecker(
  url: string,
  keyword: string
): Promise<RankingCheckerResult> {
  // Fetch the page content for analysis
  let pageContent = "";
  let pageTitle = "";
  let metaDescription = "";

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
      },
      timeout: 15000,
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);
    pageTitle = $("title").text().trim();
    metaDescription = $('meta[name="description"]').first().attr("content")?.trim() || "";
    const bodyText = ($("main").length ? $("main") : $("body"))
      .text()
      .replace(/\s+/g, " ")
      .trim();
    pageContent = bodyText.substring(0, 3000);
  } catch {
    pageContent = "Unable to fetch page content";
  }

  const prompt = `You are an expert SEO analyst. Analyze the following page for the target keyword and estimate its Google ranking position.

**Target URL:** ${url}
**Target Keyword:** "${keyword}"
**Page Title:** "${pageTitle}"
**Meta Description:** "${metaDescription}"
**Page Content (first 3000 chars):** "${pageContent.substring(0, 2000)}"

Respond ONLY in this exact JSON format (no markdown, no explanation):
{
  "estimatedPosition": <number 1-100 or null if unlikely to rank>,
  "analysis": {
    "contentRelevance": <0-100>,
    "keywordOptimization": <0-100>,
    "technicalReadiness": <0-100>,
    "overallScore": <0-100>
  },
  "competitors": [
    { "position": 1, "title": "<likely #1 result title>", "url": "<example url>", "description": "<brief desc>" },
    { "position": 2, "title": "<likely #2 result>", "url": "<example url>", "description": "<brief desc>" },
    { "position": 3, "title": "<likely #3 result>", "url": "<example url>", "description": "<brief desc>" },
    { "position": 4, "title": "<likely #4 result>", "url": "<example url>", "description": "<brief desc>" },
    { "position": 5, "title": "<likely #5 result>", "url": "<example url>", "description": "<brief desc>" }
  ],
  "suggestions": [
    "<actionable suggestion 1>",
    "<actionable suggestion 2>",
    "<actionable suggestion 3>",
    "<actionable suggestion 4>",
    "<actionable suggestion 5>"
  ]
}`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      { role: "system", content: "You are an SEO ranking expert. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 1500,
  });

  const raw = response.choices[0].message.content || "{}";
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      url,
      keyword,
      estimatedPosition: parsed.estimatedPosition ?? null,
      analysis: parsed.analysis ?? { contentRelevance: 0, keywordOptimization: 0, technicalReadiness: 0, overallScore: 0 },
      competitors: parsed.competitors ?? [],
      suggestions: parsed.suggestions ?? [],
    };
  } catch {
    return {
      url,
      keyword,
      estimatedPosition: null,
      analysis: { contentRelevance: 0, keywordOptimization: 0, technicalReadiness: 0, overallScore: 0 },
      competitors: [],
      suggestions: ["Unable to analyze ranking. Please try again."],
    };
  }
}
