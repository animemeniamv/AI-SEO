"use client";

import { useRouter } from "next/navigation";
import { useSeo } from "@/app/context/SeoContext";

import { analyzeWebsite } from "@/services/analyze";
import { getAiSuggestions } from "@/services/ai";

export function useAnalyze() {
  const router = useRouter();

  const {
    seoData,
    setSeoData,
    aiSuggestions,
    setAiSuggestions,
  } = useSeo();

  async function analyze(url: string) {
    if (!url.trim()) {
      throw new Error("Please enter website URL");
    }

    try {
      // Backend already returns:
      // ✅ SEO Data
      // ✅ PageSpeed
      // ✅ Broken Links
      const seo = await analyzeWebsite(url);

      // AI Suggestions
      const ai = await getAiSuggestions(seo);

      // Save Complete Data
      setSeoData(seo);

      // Save AI Suggestions
      setAiSuggestions(ai);

      // Redirect
      router.push("/dashboard");
    } catch (error) {
      console.error("Analyze Error:", error);
      throw error;
    }
  }

  return {
    analyze,
    seoData,
    aiSuggestions,
  };
}