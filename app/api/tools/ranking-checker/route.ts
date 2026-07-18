import { NextResponse } from "next/server";
import { runRankingChecker } from "@/lib/tools/rankingChecker";

export async function POST(req: Request) {
  try {
    const { url, keyword } = await req.json();
    if (!url || !keyword) return NextResponse.json({ error: "URL and keyword are required" }, { status: 400 });
    const result = await runRankingChecker(url, keyword);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
