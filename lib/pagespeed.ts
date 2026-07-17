const API_KEY = process.env.PAGESPEED_API_KEY!;

export interface PageSpeedMetrics {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  speedIndex: string;
  tti: string;
}

export interface PageSpeedResult {
  mobile: PageSpeedMetrics;
  desktop: PageSpeedMetrics;
}

const EMPTY_METRICS: PageSpeedMetrics = {
  performance: 0,
  accessibility: 0,
  bestPractices: 0,
  seo: 0,
  fcp: "N/A",
  lcp: "N/A",
  cls: "N/A",
  tbt: "N/A",
  speedIndex: "N/A",
  tti: "N/A",
};

export async function getPageSpeed(
  url: string
): Promise<PageSpeedResult> {
  try {
    const mobileUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
      url
    )}&strategy=mobile&key=${API_KEY}`;

    const desktopUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
      url
    )}&strategy=desktop&key=${API_KEY}`;

    const [mobileRes, desktopRes] = await Promise.all([
      fetch(mobileUrl),
      fetch(desktopUrl),
    ]);

    const mobile = await mobileRes.json();
    const desktop = await desktopRes.json();

    return {
      mobile: {
        performance: Math.round(
          (mobile?.lighthouseResult?.categories?.performance?.score ?? 0) * 100
        ),

        accessibility: Math.round(
          (mobile?.lighthouseResult?.categories?.accessibility?.score ?? 0) *
            100
        ),

        bestPractices: Math.round(
          (mobile?.lighthouseResult?.categories?.["best-practices"]?.score ??
            0) * 100
        ),

        seo: Math.round(
          (mobile?.lighthouseResult?.categories?.seo?.score ?? 0) * 100
        ),

        fcp:
          mobile?.lighthouseResult?.audits?.[
            "first-contentful-paint"
          ]?.displayValue ?? "N/A",

        lcp:
          mobile?.lighthouseResult?.audits?.[
            "largest-contentful-paint"
          ]?.displayValue ?? "N/A",

        cls:
          mobile?.lighthouseResult?.audits?.[
            "cumulative-layout-shift"
          ]?.displayValue ?? "N/A",

        tbt:
          mobile?.lighthouseResult?.audits?.[
            "total-blocking-time"
          ]?.displayValue ?? "N/A",

        speedIndex:
          mobile?.lighthouseResult?.audits?.[
            "speed-index"
          ]?.displayValue ?? "N/A",

        tti:
          mobile?.lighthouseResult?.audits?.[
            "interactive"
          ]?.displayValue ?? "N/A",
      },

      desktop: {
        performance: Math.round(
          (desktop?.lighthouseResult?.categories?.performance?.score ?? 0) * 100
        ),

        accessibility: Math.round(
          (desktop?.lighthouseResult?.categories?.accessibility?.score ?? 0) *
            100
        ),

        bestPractices: Math.round(
          (desktop?.lighthouseResult?.categories?.["best-practices"]?.score ??
            0) * 100
        ),

        seo: Math.round(
          (desktop?.lighthouseResult?.categories?.seo?.score ?? 0) * 100
        ),

        fcp:
          desktop?.lighthouseResult?.audits?.[
            "first-contentful-paint"
          ]?.displayValue ?? "N/A",

        lcp:
          desktop?.lighthouseResult?.audits?.[
            "largest-contentful-paint"
          ]?.displayValue ?? "N/A",

        cls:
          desktop?.lighthouseResult?.audits?.[
            "cumulative-layout-shift"
          ]?.displayValue ?? "N/A",

        tbt:
          desktop?.lighthouseResult?.audits?.[
            "total-blocking-time"
          ]?.displayValue ?? "N/A",

        speedIndex:
          desktop?.lighthouseResult?.audits?.[
            "speed-index"
          ]?.displayValue ?? "N/A",

        tti:
          desktop?.lighthouseResult?.audits?.[
            "interactive"
          ]?.displayValue ?? "N/A",
      },
    };
  } catch (error) {
    console.error("PageSpeed Error:", error);

    return {
      mobile: EMPTY_METRICS,
      desktop: EMPTY_METRICS,
    };
  }
}