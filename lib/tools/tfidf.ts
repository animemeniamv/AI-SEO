import OpenAI from "openai";
import axios from "axios";
import * as cheerio from "cheerio";
import type { TfidfResult } from "@/types/tools";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// Tool #6: TF*IDF — Content Optimization Analysis
// =====================================================

export async function runTfidf(
  url: string,
  keyword: string
): Promise<TfidfResult> {
  // Fetch page content
  let bodyText = "";
  let wordCount = 0;

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
      },
      timeout: 15000,
    });
    const $ = cheerio.load(response.data);
    bodyText = ($("main").length ? $("main") : $("body"))
      .text()
      .replace(/\s+/g, " ")
      .trim();
    wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;
  } catch {
    bodyText = "";
  }

  // Calculate actual TF for top terms
  const words = bodyText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const freq: Record<string, number> = {};
  words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));

  const topTerms = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([term, count]) => `${term}: ${count}`)
    .join(", ");

  const prompt = `You are a TF*IDF content optimization expert. Analyze the content of this page for the target keyword and provide optimization recommendations.

**URL:** ${url}
**Target Keyword:** "${keyword}"
**Word Count:** ${wordCount}
**Top 30 terms by frequency:** ${topTerms}
**Content excerpt (first 2000 chars):** "${bodyText.substring(0, 2000)}"

Analyze the term frequencies and compare against what top-ranking pages typically include for this keyword.

Respond ONLY in this exact JSON format:
{
  "overallScore": <0-100>,
  "terms": [
    {
      "term": "<term>",
      "yourTf": <actual frequency as number>,
      "recommendedTf": <recommended frequency>,
      "gap": <positive means underused, negative means overused>,
      "status": "<optimal|underused|overused|missing>",
      "importance": <0-100 how important this term is>
    }
  ],
  "suggestions": [
    "<specific content optimization suggestion>"
  ]
}

Provide 15-20 terms including:
- The target keyword and its variations
- LSI (semantically related) terms that top-ranking pages typically use
- Important terms from the page's actual content

Provide 5 actionable suggestions.`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a TF*IDF analysis expert. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 2000,
  });

  const raw = response.choices[0].message.content || "{}";
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      url,
      keyword,
      overallScore: parsed.overallScore ?? 0,
      contentWordCount: wordCount,
      terms: parsed.terms ?? [],
      suggestions: parsed.suggestions ?? [],
    };
  } catch {
    return {
      url,
      keyword,
      overallScore: 0,
      contentWordCount: wordCount,
      terms: [],
      suggestions: ["Unable to analyze. Please try again."],
    };
  }
}

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
  "her", "was", "one", "our", "out", "with", "from", "this", "that", "what",
  "your", "will", "have", "been", "they", "were", "said", "each", "which",
  "their", "about", "would", "make", "like", "just", "over", "such", "take",
  "than", "them", "very", "some", "could", "into", "also", "back", "after",
  "more", "other", "has", "its", "these", "those", "then", "when", "come",
  "may", "did", "get", "let", "say", "she", "too", "use",
]);
