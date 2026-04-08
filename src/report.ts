import type { DetectResult, LogPayload } from "./types";

const POST_URL =
  process.env.POST_URL || "https://api.cairrot.com/api/v1/ua/log";
const API_TOKEN = process.env.API_TOKEN || "";

export async function report(
  match: DetectResult,
  requestUrl: string,
): Promise<void> {
  try {
    const payload: LogPayload = {
      status: "success",
      data: {
        logs: [
          {
            url: requestUrl,
            timestamp: Math.floor(Date.now() / 1000),
            slug: match.slug,
            type: match.type,
          },
        ],
      },
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (API_TOKEN) {
      headers["Authorization"] = `Bearer ${API_TOKEN}`;
    }

    await fetch(POST_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    // Fire-and-forget: silently swallow all errors
  }
}
