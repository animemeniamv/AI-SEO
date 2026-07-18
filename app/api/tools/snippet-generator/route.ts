import { NextResponse } from "next/server";
import { runSnippetGenerator } from "@/lib/tools/snippetGenerator";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await runSnippetGenerator(body);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
