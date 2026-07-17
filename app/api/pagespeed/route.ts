import { NextRequest, NextResponse } from "next/server";

async function getPageSpeed(
  url: string,
  strategy: "mobile" | "desktop"
) {
  const apiKey = process.env.PAGESPEED_API_KEY;

  if (!apiKey) {
    throw new Error("PAGESPEED_API_KEY is missing.");
  }

  const endpoint =
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed` +
    `?url=${encodeURIComponent(url)}` +
    `&strategy=${strategy}` +
    `&category=performance` +
    `&category=accessibility` +
    `&category=best-practices` +
    `&category=seo` +
    `&key=${apiKey}`;

  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error("Unable to fetch Google PageSpeed");
  }

  const json = await response.json();

  const categories = json?.lighthouseResult?.categories ?? {};
  const audits = json?.lighthouseResult?.audits ?? {};

  return {
    performance: Math.round(
      (categories.performance?.score ?? 0) * 100
    ),

    accessibility: Math.round(
      (categories.accessibility?.score ?? 0) * 100
    ),

    bestPractices: Math.round(
      (categories["best-practices"]?.score ?? 0) * 100
    ),

    seo: Math.round(
      (categories.seo?.score ?? 0) * 100
    ),

    fcp:
      audits["first-contentful-paint"]?.displayValue ?? "-",

    lcp:
      audits["largest-contentful-paint"]?.displayValue ?? "-",

    cls:
      audits["cumulative-layout-shift"]?.displayValue ?? "-",

    tbt:
      audits["total-blocking-time"]?.displayValue ?? "-",

    speedIndex:
      audits["speed-index"]?.displayValue ?? "-",
  };
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json(
        {
          success: false,
          message: "URL is required",
        },
        {
          status: 400,
        }
      );
    }

    const [mobile, desktop] = await Promise.all([
      getPageSpeed(url, "mobile"),
      getPageSpeed(url, "desktop"),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        mobile,
        desktop,
      },
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: 500,
      }
    );
  }
}