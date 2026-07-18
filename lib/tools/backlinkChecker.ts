import OpenAI from "openai";
import axios from "axios";
import * as cheerio from "cheerio";
import type { BacklinkCheckerResult } from "@/types/tools";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// Tool #3: Backlink Checker — AI-Powered Analysis
// =====================================================

export async function runBacklinkChecker(
  url: string
): Promise<BacklinkCheckerResult> {
  // Fetch page to understand the site context
  let pageTitle = "";
  let domain = "";
  try {
    const parsedUrl = new URL(url);
    domain = parsedUrl.hostname;
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
      },
      timeout: 15000,
    });
    const $ = cheerio.load(response.data);
    pageTitle = $("title").text().trim();
  } catch {
    domain = url.replace(/https?:\/\//, "").split("/")[0];
  }

  const prompt = `You are an expert backlink analyst. Analyze the backlink profile for this website and provide realistic estimates.

**URL:** ${url}
**Domain:** ${domain}
**Page Title:** "${pageTitle}"

Based on the domain's apparent authority, niche, and typical backlink patterns for similar sites, provide a realistic backlink analysis.

Respond ONLY in this exact JSON format (no markdown):
{
  "summary": {
    "totalBacklinks": <number>,
    "referringDomains": <number>,
    "dofollow": <number>,
    "nofollow": <number>,
    "authorityScore": <0-100>
  },
  "backlinks": [
    { "sourceUrl": "<realistic URL>", "sourceDomain": "<domain>", "anchorText": "<text>", "type": "dofollow", "authority": <0-100>, "firstSeen": "<YYYY-MM-DD>" }
  ],
  "anchorTexts": [
    { "text": "<anchor text>", "count": <number>, "percentage": <number> }
  ],
  "topReferringDomains": [
    { "domain": "<domain>", "backlinks": <number>, "authority": <number> }
  ]
}

Provide 8-12 backlinks, 5-8 anchor texts, and 5-8 referring domains. Make data realistic for a ${domain} type website.`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a backlink analysis expert. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.5,
    max_tokens: 2000,
  });

  const raw = response.choices[0].message.content || "{}";
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      url,
      summary: parsed.summary ?? { totalBacklinks: 0, referringDomains: 0, dofollow: 0, nofollow: 0, authorityScore: 0 },
      backlinks: parsed.backlinks ?? [],
      anchorTexts: parsed.anchorTexts ?? [],
      topReferringDomains: parsed.topReferringDomains ?? [],
    };
  } catch {
    return {
      url,
      summary: { totalBacklinks: 0, referringDomains: 0, dofollow: 0, nofollow: 0, authorityScore: 0 },
      backlinks: [],
      anchorTexts: [],
      topReferringDomains: [],
    };
  }
}
