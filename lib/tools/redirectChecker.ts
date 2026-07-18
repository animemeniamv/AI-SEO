import axios from "axios";
import type { RedirectCheckerResult, RedirectHop } from "@/types/tools";

// =====================================================
// Tool #7: Redirect Checker — Full Chain Tracer
// =====================================================

export async function runRedirectChecker(
  url: string
): Promise<RedirectCheckerResult> {
  const chain: RedirectHop[] = [];
  let currentUrl = url;
  const maxHops = 20;
  const visited = new Set<string>();
  const issues: string[] = [];

  for (let step = 1; step <= maxHops; step++) {
    if (visited.has(currentUrl)) {
      issues.push("Redirect loop detected!");
      break;
    }
    visited.add(currentUrl);

    const hopStart = Date.now();

    try {
      const response = await axios.get(currentUrl, {
        maxRedirects: 0,
        validateStatus: (status) => status >= 200 && status < 400,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138.0 Safari/537.36",
        },
        timeout: 10000,
      });

      const timeMs = Date.now() - hopStart;
      const statusCode = response.status;

      if (statusCode >= 300 && statusCode < 400) {
        // Redirect
        const location = response.headers["location"] || "";
        const resolvedLocation = resolveUrl(currentUrl, location);

        const redirectType = String(statusCode) as RedirectHop["type"];

        chain.push({
          step,
          url: currentUrl,
          statusCode,
          statusText: getStatusText(statusCode),
          type: redirectType,
          timeMs,
          headers: extractRelevantHeaders(response.headers),
        });

        // Check for redirect issues
        if (statusCode === 302) {
          issues.push(`Step ${step}: 302 temporary redirect detected. Consider using 301 for permanent redirects.`);
        }

        currentUrl = resolvedLocation;
      } else {
        // Final destination
        chain.push({
          step,
          url: currentUrl,
          statusCode,
          statusText: getStatusText(statusCode),
          type: "final",
          timeMs,
          headers: extractRelevantHeaders(response.headers),
        });
        break;
      }
    } catch (error: unknown) {
      const timeMs = Date.now() - hopStart;

      if (axios.isAxiosError(error) && error.response) {
        const statusCode = error.response.status;

        if (statusCode >= 300 && statusCode < 400) {
          const location = error.response.headers["location"] || "";
          const resolvedLocation = resolveUrl(currentUrl, location);

          chain.push({
            step,
            url: currentUrl,
            statusCode,
            statusText: getStatusText(statusCode),
            type: String(statusCode) as RedirectHop["type"],
            timeMs,
            headers: extractRelevantHeaders(error.response.headers),
          });

          currentUrl = resolvedLocation;
          continue;
        }

        chain.push({
          step,
          url: currentUrl,
          statusCode,
          statusText: getStatusText(statusCode),
          type: "final",
          timeMs,
        });

        if (statusCode >= 400) {
          issues.push(`Final URL returned ${statusCode} error.`);
        }
      } else {
        chain.push({
          step,
          url: currentUrl,
          statusCode: 0,
          statusText: "Connection Error",
          type: "final",
          timeMs,
        });
        issues.push("Connection error: Unable to reach the URL.");
      }
      break;
    }
  }

  if (chain.length >= maxHops) {
    issues.push("Too many redirects (20+). This indicates a problem.");
  }

  const totalHops = chain.filter((h) => h.type !== "final").length;
  const totalTimeMs = chain.reduce((sum, h) => sum + h.timeMs, 0);
  const finalUrl = chain.length > 0 ? chain[chain.length - 1].url : url;

  if (totalHops > 2) {
    issues.push(`${totalHops} redirect hops detected. Consider reducing to 1 redirect.`);
  }

  // Check HTTP → HTTPS redirect
  if (url.startsWith("http://") && finalUrl.startsWith("https://")) {
    // This is expected and good
  } else if (url.startsWith("https://") && finalUrl.startsWith("http://")) {
    issues.push("HTTPS to HTTP redirect detected! This downgrades security.");
  }

  return {
    inputUrl: url,
    finalUrl,
    totalHops,
    totalTimeMs,
    isRedirected: totalHops > 0,
    chain,
    issues,
  };
}

function resolveUrl(base: string, relative: string): string {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
}

function extractRelevantHeaders(
  headers: Record<string, unknown>
): Record<string, string> {
  const relevant: Record<string, string> = {};
  const keys = ["location", "server", "content-type", "x-redirect-by", "cache-control"];
  for (const key of keys) {
    if (headers[key]) {
      relevant[key] = String(headers[key]);
    }
  }
  return relevant;
}

function getStatusText(code: number): string {
  const map: Record<number, string> = {
    200: "OK",
    301: "Moved Permanently",
    302: "Found (Temporary)",
    303: "See Other",
    307: "Temporary Redirect",
    308: "Permanent Redirect",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };
  return map[code] || `Status ${code}`;
}
