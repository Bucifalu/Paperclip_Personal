import { describe, expect, it } from "vitest";
import { applyCompanyPrefix, extractCompanyPrefixFromPath } from "./company-routes";

describe("company route helpers", () => {
  it("does not treat V3 board routes as company prefixes", () => {
    expect(extractCompanyPrefixFromPath("/home")).toBeNull();
    expect(extractCompanyPrefixFromPath("/chat")).toBeNull();
    expect(extractCompanyPrefixFromPath("/settings")).toBeNull();
    expect(extractCompanyPrefixFromPath("/tests/ux/runs")).toBeNull();
  });

  it("prefixes unscoped board routes for the active workspace", () => {
    expect(applyCompanyPrefix("/home", "PC")).toBe("/PC/home");
    expect(applyCompanyPrefix("/chat", "PC")).toBe("/PC/chat");
  });
});
