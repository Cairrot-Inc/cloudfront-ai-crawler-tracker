import { describe, it, expect } from "vitest";
import { crawlers } from "../src/crawlers";

describe("crawlers data", () => {
  it("has at least one crawler defined", () => {
    expect(crawlers.length).toBeGreaterThan(0);
  });

  it("has no duplicate slugs", () => {
    const slugs = crawlers.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every crawler has a non-empty slug", () => {
    for (const c of crawlers) {
      expect(c.slug).toBeTruthy();
      expect(typeof c.slug).toBe("string");
    }
  });

  it("every crawler has non-empty userAgents array of strings", () => {
    for (const c of crawlers) {
      expect(Array.isArray(c.userAgents)).toBe(true);
      expect(c.userAgents.length).toBeGreaterThan(0);
      for (const ua of c.userAgents) {
        expect(typeof ua).toBe("string");
        expect(ua.length).toBeGreaterThan(0);
      }
    }
  });

  it("every crawler has non-empty tokens array of strings", () => {
    for (const c of crawlers) {
      expect(Array.isArray(c.tokens)).toBe(true);
      expect(c.tokens.length).toBeGreaterThan(0);
      for (const tok of c.tokens) {
        expect(typeof tok).toBe("string");
        expect(tok.length).toBeGreaterThan(0);
      }
    }
  });

  it("utm is a non-empty string when present", () => {
    for (const c of crawlers) {
      if (c.utm !== undefined) {
        expect(typeof c.utm).toBe("string");
        expect(c.utm.length).toBeGreaterThan(0);
      }
    }
  });
});
