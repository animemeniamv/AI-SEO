import { NextResponse } from "next/server";
import { getSeoSuggestions } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { seoData } = body;

    const aiSuggestions = await getSeoSuggestions(seoData);

    return NextResponse.json({
      success: true,
      aiSuggestions,
    });
  } catch (error: any) {
    console.error("AI API Error:", error?.message);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Unknown Error",
      },
      {
        status: 500,
      }
    );
  }
}