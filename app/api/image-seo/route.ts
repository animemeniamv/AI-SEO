import { NextResponse } from "next/server";
import { analyzeImageSeo } from "@/lib/imageSeo";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json(
        {
          success: false,
          message: "URL is required",
        },
        { status: 400 }
      );
    }

    const result = await analyzeImageSeo(url);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to analyze image SEO",
      },
      { status: 500 }
    );
  }
}