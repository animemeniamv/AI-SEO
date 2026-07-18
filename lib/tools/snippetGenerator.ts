import OpenAI from "openai";
import axios from "axios";
import * as cheerio from "cheerio";
import type { SnippetGeneratorResult } from "@/types/tools";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

// =====================================================
// Tool #5: Snippet Generator — SERP Preview + AI
// =====================================================

export async function runSnippetGenerator(input: {
  url?: string;
  title?: string;
  description?: string;
  keyword?: string;
}): Promise<SnippetGeneratorResult> {
  let currentTitle = input.title || "";
  let currentDescription = input.description || "";
  let keyword = input.keyword || "";
  let pageUrl = input.url || "";

  // If URL provided, fetch current meta
  if (input.url) {
    try {
      const response = await axios.get(input.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
        },
        timeout: 15000,
      });
      const $ = cheerio.load(response.data);
      currentTitle = currentTitle || $("title").text().trim();
      currentDescription = currentDescription || $('meta[name="description"]').first().attr("content")?.trim() || "";
      pageUrl = input.url;

      // Try to detect keyword from title
      if (!keyword) {
        const words = currentTitle
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(" ")
          .filter((w) => w.length > 3);
        keyword = words.slice(0, 3).join(" ");
      }
    } catch { /* use provided values */ }
  }

  const prompt = `You are an expert SERP copywriter. Generate optimized Google search snippets.

**Current Title:** "${currentTitle}"
**Current Description:** "${currentDescription}"
**URL:** ${pageUrl}
**Target Keyword:** "${keyword}"

Generate 4 different optimized snippet variations. Each should be distinctly different in approach.

Respond ONLY in this exact JSON format:
{
  "snippets": [
    {
      "id": "ctr-optimized",
      "label": "CTR-Optimized",
      "title": "<optimized title, max 60 chars>",
      "description": "<optimized description, 120-155 chars, with call-to-action>"
    },
    {
      "id": "keyword-focused",
      "label": "Keyword-Focused",
      "title": "<keyword-rich title, max 60 chars>",
      "description": "<keyword-rich description, 120-155 chars>"
    },
    {
      "id": "emotional",
      "label": "Emotional/Power Words",
      "title": "<emotional title with power words, max 60 chars>",
      "description": "<emotionally compelling description, 120-155 chars>"
    },
    {
      "id": "brand-focused",
      "label": "Brand-Focused",
      "title": "<brand-focused title, max 60 chars>",
      "description": "<brand-authority description, 120-155 chars>"
    }
  ]
}

Rules:
- Titles MUST be under 60 characters
- Descriptions MUST be 120-155 characters
- Include the target keyword naturally
- Each variation should be genuinely different`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a SERP copywriting expert. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  });

  const raw = response.choices[0].message.content || "{}";
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    const snippets = (parsed.snippets ?? []).map((s: Record<string, string>) => ({
      ...s,
      titleLength: (s.title || "").length,
      descriptionLength: (s.description || "").length,
      titleScore: scoreTitleLength((s.title || "").length),
      descriptionScore: scoreDescLength((s.description || "").length),
    }));

    return { url: pageUrl, currentTitle, currentDescription, snippets };
  } catch {
    return { url: pageUrl, currentTitle, currentDescription, snippets: [] };
  }
}

function scoreTitleLength(len: number): number {
  if (len >= 30 && len <= 60) return 100;
  if (len >= 20 && len <= 70) return 70;
  return 40;
}

function scoreDescLength(len: number): number {
  if (len >= 120 && len <= 155) return 100;
  if (len >= 100 && len <= 165) return 70;
  return 40;
}
