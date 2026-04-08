import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { CloudFrontEvent, CloudFrontRequest } from "../src/types";
import { makeEvent } from "./fixtures";

describe("Lambda@Edge handler", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let handler: (event: CloudFrontEvent) => Promise<CloudFrontRequest>;

  beforeEach(async () => {
    fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    process.env.POST_URL = "https://api.example.com/ua/log";
    process.env.API_TOKEN = "test-token-not-real";

    vi.resetModules();
    const mod = await import("../src/index");
    handler = mod.handler;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.POST_URL;
    delete process.env.API_TOKEN;
  });

  it("returns request object unchanged for normal traffic", async () => {
    const event = makeEvent({
      uri: "/page",
      querystring: "foo=bar",
      userAgent: "Mozilla/5.0 (regular browser)",
    });

    const result = await handler(event);

    expect(result).toBe(event.Records[0].cf.request);
    expect(result.uri).toBe("/page");
    expect(result.querystring).toBe("foo=bar");
  });

  it("does not call fetch for normal traffic", async () => {
    const event = makeEvent({
      userAgent: "Mozilla/5.0 (regular browser)",
    });

    await handler(event);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("calls report for bot traffic", async () => {
    const event = makeEvent({
      uri: "/page",
      userAgent:
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
    });

    await handler(event);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [reqUrl, reqInit] = fetchMock.mock.calls[0];
    expect(reqUrl).toBe("https://api.example.com/ua/log");
    expect(reqInit.method).toBe("POST");

    const body = JSON.parse(reqInit.body);
    expect(body.data.logs[0].slug).toBe("openai");
    expect(body.data.logs[0].type).toBe("ua");
  });

  it("returns request unchanged even for bot traffic", async () => {
    const event = makeEvent({
      uri: "/blog/post",
      userAgent:
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
    });

    const result = await handler(event);

    expect(result).toBe(event.Records[0].cf.request);
    expect(result.uri).toBe("/blog/post");
  });

  it("handles missing user-agent header gracefully", async () => {
    const event = makeEvent({});
    // Remove user-agent header
    delete event.Records[0].cf.request.headers["user-agent"];

    const result = await handler(event);

    expect(result).toBe(event.Records[0].cf.request);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles report failure without throwing", async () => {
    fetchMock.mockRejectedValue(new Error("network failure"));

    const event = makeEvent({
      userAgent:
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot)",
    });

    // Should not throw
    const result = await handler(event);
    expect(result).toBe(event.Records[0].cf.request);
  });
});
