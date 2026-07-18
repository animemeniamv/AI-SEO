import { NextResponse } from "next/server";
import { runSeoCompare } from "@/lib/tools/seoCompare";

export async function POST(req: Request) {
  try {
    const { url1, url2 } = await req.json();
    if (!url1 || !url2) return NextResponse.json({ error: "Both URLs are required" }, { status: 400 });
    const result = await runSeoCompare(url1, url2);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
