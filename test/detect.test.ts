import { describe, it, expect } from "vitest";
import { detect, buildUrl } from "../src/detect";
import type { CloudFrontHeaders } from "../src/types";

describe("buildUrl", () => {
  it("builds URL from host, uri, and querystring", () => {
    const headers: CloudFrontHeaders = {
      host: [{ key: "Host", value: "example.com" }],
    };
    expect(buildUrl(headers, "/page", "")).toBe("https://example.com/page");
  });

  it("includes querystring when present", () => {
    const headers: CloudFrontHeaders = {
      host: [{ key: "Host", value: "example.com" }],
    };
    expect(buildUrl(headers, "/page", "foo=bar&baz=1")).toBe(
      "https://example.com/page?foo=bar&baz=1",
    );
  });

  it("falls back to unknown host when host header missing", () => {
    const headers: CloudFrontHeaders = {};
    expect(buildUrl(headers, "/page", "")).toBe("https://unknown/page");
  });
});

describe("detect", () => {
  describe("user-agent exact match", () => {
    it("matches exact GPTBot user agent", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("matches exact user agent case-insensitively", () => {
      const result = detect(
        "https://example.com/page",
        "mozilla/5.0 applewebkit/537.36 (khtml, like gecko); compatible; gptbot/1.1; +https://openai.com/gptbot)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("matches with leading/trailing whitespace", () => {
      const result = detect(
        "https://example.com/page",
        "  Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)  ",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("matches Anthropic ClaudeBot exact UA", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
        {},
      );
      expect(result).toEqual({ slug: "anthropic", type: "ua" });
    });

    it("matches PerplexityBot exact UA", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
        {},
      );
      expect(result).toEqual({ slug: "perplexity", type: "ua" });
    });

    it("matches MistralAI-User exact UA", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 (compatible; MistralAI-User/1.0; +https://mistral.ai/bot)",
        {},
      );
      expect(result).toEqual({ slug: "mistral", type: "ua" });
    });
  });

  describe("token substring match", () => {
    it("matches GPTBot token in user agent", () => {
      const result = detect(
        "https://example.com/page",
        "SomeCustomAgent/1.0 (compatible; GPTBot-variant)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("matches token case-insensitively in user agent", () => {
      const result = detect(
        "https://example.com/page",
        "SomeAgent with gptbot inside",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("matches ClaudeBot token found in other headers", () => {
      const cfHeaders: CloudFrontHeaders = {
        "x-custom-header": [
          { key: "X-Custom-Header", value: "sent-by-claudebot-system" },
        ],
      };
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 (regular browser)",
        cfHeaders,
      );
      expect(result).toEqual({ slug: "anthropic", type: "ua" });
    });

    it("matches FacebookBot token", () => {
      const result = detect(
        "https://example.com/page",
        "Some crawler with FacebookBot inside",
        {},
      );
      expect(result).toEqual({ slug: "meta", type: "ua" });
    });

    it("matches DuckAssistBot token", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 DuckAssistBot/1.1",
        {},
      );
      expect(result).toEqual({ slug: "duckduckgo", type: "ua" });
    });
  });

  describe("utm parameter match", () => {
    it("matches utm_source for openai (chatgpt.com)", () => {
      const result = detect(
        "https://example.com/page?utm_source=chatgpt.com&utm_medium=referral",
        "Mozilla/5.0 (regular browser)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "utm" });
    });

    it("matches utm_source case-insensitively", () => {
      const result = detect(
        "https://example.com/page?utm_source=ChatGPT.com",
        "Mozilla/5.0 (regular browser)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "utm" });
    });

    it("does not match utm for crawlers without utm field", () => {
      const result = detect(
        "https://example.com/page?utm_source=anthropic",
        "Mozilla/5.0 (regular browser)",
        {},
      );
      expect(result).toBeNull();
    });
  });

  describe("detection priority", () => {
    it("returns first match and stops", () => {
      const result = detect(
        "https://example.com/page?utm_source=chatgpt.com",
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
        {},
      );
      expect(result).toEqual({ slug: "openai", type: "ua" });
    });

    it("prefers UA exact match over token match", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
        {},
      );
      expect(result).toEqual({ slug: "anthropic", type: "ua" });
    });
  });

  describe("no match", () => {
    it("returns null for regular browser user agent", () => {
      const result = detect(
        "https://example.com/page",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        {},
      );
      expect(result).toBeNull();
    });

    it("returns null for empty user agent", () => {
      const result = detect("https://example.com/page", "", {});
      expect(result).toBeNull();
    });

    it("returns null for url with no utm_source", () => {
      const result = detect(
        "https://example.com/page?ref=something",
        "Mozilla/5.0 (regular browser)",
        {},
      );
      expect(result).toBeNull();
    });

    it("returns null for unknown utm_source", () => {
      const result = detect(
        "https://example.com/page?utm_source=newsletter",
        "Mozilla/5.0 (regular browser)",
        {},
      );
      expect(result).toBeNull();
    });
  });
});
