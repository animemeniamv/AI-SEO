import { NextResponse } from "next/server";
import { analyzeWebsite } from "@/lib/seo";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    const result = await analyzeWebsite(url);

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}   