import type { CloudFrontHeaders, DetectResult } from "./types";
import { crawlers } from "./crawlers";

export function buildUrl(
  headers: CloudFrontHeaders,
  uri: string,
  querystring: string,
): string {
  const host = headers["host"]?.[0]?.value ?? "unknown";
  const qs = querystring ? `?${querystring}` : "";
  return `https://${host}${uri}${qs}`;
}

export function detect(
  url: string,
  userAgent: string,
  headers: CloudFrontHeaders,
): DetectResult | null {
  const uaLower = userAgent.toLowerCase().trim();

  // Build lowercase header blob for token matching
  const headerValues: string[] = [];
  for (const name of Object.keys(headers)) {
    for (const entry of headers[name]) {
      headerValues.push(entry.value.toLowerCase());
    }
  }
  const headerBlob = headerValues.join("\n");

  // Parse utm_source from URL
  let utmSource: string | null = null;
  try {
    const parsed = new URL(url);
    const utm = parsed.searchParams.get("utm_source");
    if (utm) {
      utmSource = utm.toLowerCase().trim();
    }
  } catch {
    // Invalid URL — skip UTM detection
  }

  for (const crawler of crawlers) {
    // 1. User-Agent exact match
    for (const sig of crawler.userAgents) {
      if (sig.toLowerCase().trim() === uaLower) {
        return { slug: crawler.slug, type: "ua" };
      }
    }

    // 2. Token substring match in UA, then headers
    for (const token of crawler.tokens) {
      const needle = token.toLowerCase();
      if (uaLower.includes(needle) || headerBlob.includes(needle)) {
        return { slug: crawler.slug, type: "ua" };
      }
    }

    // 3. UTM parameter match
    if (
      utmSource &&
      crawler.utm &&
      crawler.utm.toLowerCase().trim() === utmSource
    ) {
      return { slug: crawler.slug, type: "utm" };
    }
  }

  return null;
}
