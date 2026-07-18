import { NextResponse } from "next/server";
import { runKeywordResearch } from "@/lib/tools/keywordResearch";

export async function POST(req: Request) {
  try {
    const { keyword } = await req.json();
    if (!keyword) return NextResponse.json({ error: "Keyword is required" }, { status: 400 });
    const result = await runKeywordResearch(keyword);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
