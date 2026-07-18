import OpenAI from "openai";
import type { KeywordResearchResult } from "@/types/tools";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// Tool #4: Keyword Research — AI-Powered Suggestions
// =====================================================

export async function runKeywordResearch(
  keyword: string
): Promise<KeywordResearchResult> {
  const prompt = `You are a world-class SEO keyword researcher. Generate comprehensive keyword research data for the seed keyword.

**Seed Keyword:** "${keyword}"

Respond ONLY in this exact JSON format (no markdown):
{
  "keywords": [
    {
      "keyword": "<keyword phrase>",
      "volume": <monthly search volume estimate>,
      "difficulty": <0-100>,
      "cpc": <estimated CPC in USD>,
      "intent": "<informational|navigational|commercial|transactional>",
      "trend": "<up|stable|down>"
    }
  ],
  "relatedTopics": ["<topic1>", "<topic2>", "<topic3>", "<topic4>", "<topic5>"]
}

Generate exactly 20 keyword suggestions including:
- 5 high-volume head terms
- 5 medium-volume body terms
- 5 long-tail low-competition keywords
- 5 question-based keywords (how, what, why, best, etc.)

Make search volumes, CPCs, and difficulties realistic. Include the seed keyword itself as the first entry.`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      { role: "system", content: "You are an SEO keyword research expert. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.5,
    max_tokens: 2500,
  });

  const raw = response.choices[0].message.content || "{}";
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      seedKeyword: keyword,
      keywords: parsed.keywords ?? [],
      relatedTopics: parsed.relatedTopics ?? [],
    };
  } catch {
    return {
      seedKeyword: keyword,
      keywords: [],
      relatedTopics: [],
    };
  }
}
