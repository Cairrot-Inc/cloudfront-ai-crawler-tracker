import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { DetectResult, LogPayload } from "../src/types";

describe("report", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let report: typeof import("../src/report").report;

  beforeEach(async () => {
    fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    // Set env vars that report.ts reads at module level
    process.env.POST_URL = "https://api.example.com/ua/log";
    process.env.API_TOKEN = "test-token-not-real";

    // Re-import to pick up env vars
    vi.resetModules();
    const mod = await import("../src/report");
    report = mod.report;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.POST_URL;
    delete process.env.API_TOKEN;
  });

  const match: DetectResult = { slug: "openai", type: "ua" };
  const url = "https://example.com/page";

  it("sends correct payload shape", async () => {
    await report(match, url);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [reqUrl, reqInit] = fetchMock.mock.calls[0];
    expect(reqUrl).toBe("https://api.example.com/ua/log");

    const body: LogPayload = JSON.parse(reqInit.body as string);
    expect(body.status).toBe("success");
    expect(body.data.logs).toHaveLength(1);
    expect(body.data.logs[0].url).toBe("https://example.com/page");
    expect(body.data.logs[0].slug).toBe("openai");
    expect(body.data.logs[0].type).toBe("ua");
    expect(typeof body.data.logs[0].timestamp).toBe("number");
  });

  it("timestamp is unix seconds (not milliseconds)", async () => {
    const before = Math.floor(Date.now() / 1000);
    await report(match, url);
    const after = Math.floor(Date.now() / 1000);

    const body: LogPayload = JSON.parse(
      (fetchMock.mock.calls[0][1] as RequestInit).body as string,
    );
    const ts = body.data.logs[0].timestamp;
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after);
  });

  it("includes Bearer token when API_TOKEN is set", async () => {
    await report(match, url);

    const headers = (fetchMock.mock.calls[0][1] as RequestInit)
      .headers as Record<string, string>;
    expect(headers["Authorization"]).toBe("Bearer test-token-not-real");
    expect(headers["Content-Type"]).toBe("application/json");
  });

  it("omits Authorization header when API_TOKEN is empty", async () => {
    process.env.API_TOKEN = "";
    vi.resetModules();
    const mod = await import("../src/report");
    report = mod.report;

    await report(match, url);

    const headers = (fetchMock.mock.calls[0][1] as RequestInit)
      .headers as Record<string, string>;
    expect(headers["Authorization"]).toBeUndefined();
    expect(headers["Content-Type"]).toBe("application/json");
  });

  it("swallows fetch errors silently", async () => {
    fetchMock.mockRejectedValue(new Error("network failure"));
    await expect(report(match, url)).resolves.toBeUndefined();
  });

  it("swallows non-ok response silently", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    await expect(report(match, url)).resolves.toBeUndefined();
  });
});
