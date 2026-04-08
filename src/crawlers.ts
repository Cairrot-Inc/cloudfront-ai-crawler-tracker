import type { Crawler } from "./types";

export const crawlers: Crawler[] = [
  {
    slug: "openai",
    userAgents: [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/2.0; +https://openai.com/bot)",
    ],
    tokens: ["GPTBot", "OAI-SearchBot", "ChatGPT-User"],
    utm: "chatgpt.com",
  },
  {
    slug: "anthropic",
    userAgents: [
      "Mozilla/5.0 (compatible; anthropic-ai/1.0; +http://www.anthropic.com/bot.html)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
      "Mozilla/5.0 (compatible; claude-web/1.0; +http://www.anthropic.com/bot.html)",
    ],
    tokens: ["anthropic-ai", "ClaudeBot", "claude-web"],
  },
  {
    slug: "perplexity",
    userAgents: [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://www.perplexity.ai/useragent)",
    ],
    tokens: ["PerplexityBot", "Perplexity-User"],
  },
  {
    slug: "google-extended",
    userAgents: [
      "Mozilla/5.0 (compatible; Google-Extended/1.0; +http://www.google.com/bot.html)",
    ],
    tokens: ["Google-Extended"],
  },
  {
    slug: "microsoft-bing",
    userAgents: [
      "Mozilla/5.0 (compatible; BingBot/1.0; +http://www.bing.com/bot.html)",
    ],
    tokens: ["BingBot"],
  },
  {
    slug: "amazonbot",
    userAgents: [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_10_1) AppleWebKit/600.2.5 (KHTML, like Gecko) Version/8.0.2 Safari/600.2.5 (Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
    ],
    tokens: ["Amazonbot"],
  },
  {
    slug: "meta",
    userAgents: [
      "Mozilla/5.0 (compatible; FacebookBot/1.0; +http://www.facebook.com/bot.html)",
      "Mozilla/5.0 (compatible; meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler))",
    ],
    tokens: ["FacebookBot", "meta-externalagent"],
  },
  {
    slug: "applebot",
    userAgents: [
      "Mozilla/5.0 (compatible; Applebot/1.0; +http://www.apple.com/bot.html)",
      "Mozilla/5.0 (compatible; Applebot-Extended/1.0; +http://www.apple.com/bot.html)",
    ],
    tokens: ["Applebot", "Applebot-Extended"],
  },
  {
    slug: "mistral",
    userAgents: [
      "Mozilla/5.0 (compatible; MistralAI-User/1.0; +https://mistral.ai/bot)",
    ],
    tokens: ["MistralAI-User"],
  },
  {
    slug: "commoncrawl",
    userAgents: [
      "Mozilla/5.0 (compatible; CCBot/1.0; +http://www.commoncrawl.org/bot.html)",
    ],
    tokens: ["CCBot"],
  },
  {
    slug: "duckduckgo",
    userAgents: [
      "Mozilla/5.0 (compatible; DuckAssistBot/1.0; +http://www.duckduckgo.com/bot.html)",
    ],
    tokens: ["DuckAssistBot"],
  },
];
