import { NextResponse } from "next/server";
import { runKeywordChecker } from "@/lib/tools/keywordChecker";

export async function POST(req: Request) {
  try {
    const { url, keyword } = await req.json();
    if (!url || !keyword) return NextResponse.json({ error: "URL and keyword are required" }, { status: 400 });
    const result = await runKeywordChecker(url, keyword);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
